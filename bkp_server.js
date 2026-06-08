require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'pmhub-secret',
  resave: false,
  saveUninitialized: false
}));

// Serve login page
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/login.html'));
});

// Handle login form submit
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.AUTH_USER && password === process.env.AUTH_PASSWORD) {
    req.session.authenticated = true;
    res.redirect('/');
  } else {
    res.redirect('/login?error=1');
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

// 🔒 Protect all routes below this
app.use((req, res, next) => {
  if (req.session.authenticated) return next();
  res.redirect('/login');
});

// Your existing routes and static files go here
app.use(express.static(path.join(__dirname, 'public')));

const http = require("http");
const fs = require("fs");
const { URL } = require("url");
const { isAiConfigured, generateMom, generateStandup } = require("./lib/ai");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const PERSIST_DIR = process.env.PERSIST_DIR || ROOT;
const DATA_DIR = path.join(PERSIST_DIR, "data");
const MEETING_DIR = path.join(PERSIST_DIR, "meetings");
const DATA_FILE = path.join(DATA_DIR, "state.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(MEETING_DIR)) fs.mkdirSync(MEETING_DIR, { recursive: true });

const defaultState = {
  projects: [
    {
      id: "project-1",
      name: "Sample Project",
      owner: "TPM",
      startDate: "",
      endDate: "",
      status: "Active",
      notes: "",
      colorKey: "blue"
    }
  ],
  tasks: [],
  checklists: [],
  reminders: [],
  risks: [],
  dependencies: [],
  escalations: [],
  meetings: []
};

function ensureStateFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultState, null, 2), "utf8");
  }
}

function readState() {
  ensureStateFile();
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      projects: parsed.projects || defaultState.projects,
      tasks: parsed.tasks || [],
      checklists: parsed.checklists || [],
      reminders: parsed.reminders || [],
      risks: parsed.risks || [],
      dependencies: parsed.dependencies || [],
      escalations: parsed.escalations || [],
      meetings: parsed.meetings || []
    };
  } catch (error) {
    return defaultState;
  }
}

function writeState(nextState) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(nextState, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function sanitizeFileName(value) {
  return value.replace(/[^a-zA-Z0-9-_]/g, "-").replace(/-+/g, "-").toLowerCase();
}

function toMarkdown(meeting) {
  const lines = [
    `# Meeting Minutes - ${meeting.title}`,
    "",
    `- Project: ${meeting.projectName}`,
    `- Date: ${meeting.date}`,
    `- Participants: ${meeting.participants}`,
    "",
    "## Agenda",
    meeting.agenda || "_No agenda provided._",
    "",
    "## Discussion Notes",
    meeting.notes || "_No notes provided._",
    "",
    "## Action Items",
    meeting.actionItems || "_No action items provided._",
    ""
  ];

  return lines.join("\n");
}

function serveStaticFile(reqPath, res) {
  const cleanedPath = reqPath === "/" ? "/index.html" : reqPath;
  const absolutePath = path.join(PUBLIC_DIR, cleanedPath);
  const safePath = path.normalize(absolutePath);

  if (!safePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { message: "Forbidden path." });
    return;
  }

  fs.readFile(safePath, (error, fileBuffer) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("File not found.");
      return;
    }

    const extension = path.extname(safePath).toLowerCase();
    const contentTypes = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "application/javascript",
      ".json": "application/json"
    };

    res.writeHead(200, { "Content-Type": contentTypes[extension] || "text/plain" });
    res.end(fileBuffer);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/state") {
    sendJson(res, 200, readState());
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/state") {
    try {
      const payload = await readRequestBody(req);
      writeState(payload);
      sendJson(res, 200, { message: "State saved." });
    } catch (error) {
      sendJson(res, 400, { message: "Invalid JSON payload." });
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/ai/status") {
    sendJson(res, 200, {
      configured: isAiConfigured(),
      provider: "anthropic",
      model: process.env.AI_MODEL || "claude-sonnet-4-20250514"
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/ai/mom") {
    try {
      const body = await readRequestBody(req);
      if (!body.rawNotes?.trim()) {
        sendJson(res, 400, { message: "Raw meeting notes are required." });
        return;
      }
      const result = await generateMom(body);
      sendJson(res, 200, result);
    } catch (error) {
      const status = error.code === "AI_NOT_CONFIGURED" ? 503 : 500;
      sendJson(res, status, { message: error.message || "MOM generation failed." });
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/ai/standup") {
    try {
      const snapshot = readState();
      const result = await generateStandup(snapshot);
      sendJson(res, 200, result);
    } catch (error) {
      const status = error.code === "AI_NOT_CONFIGURED" ? 503 : 500;
      sendJson(res, status, { message: error.message || "Standup generation failed." });
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/meetings") {
    try {
      const body = await readRequestBody(req);
      const nowStamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeProject = sanitizeFileName(body.projectName || "project");
      const safeTitle = sanitizeFileName(body.title || "meeting");
      const fileName = body.filePath
        ? path.basename(body.filePath)
        : `${nowStamp}_${safeProject}_${safeTitle}.md`;
      const filePath = path.join(MEETING_DIR, fileName);
      const markdown = toMarkdown(body);
      fs.writeFileSync(filePath, markdown, "utf8");

      sendJson(res, 201, {
        message: "Meeting minutes saved to repo.",
        filePath: `meetings/${fileName}`
      });
    } catch (error) {
      sendJson(res, 400, { message: "Unable to save meeting minutes." });
    }
    return;
  }

  if (req.method === "GET") {
    serveStaticFile(url.pathname, res);
    return;
  }

  sendJson(res, 405, { message: "Method not allowed." });
});

server.listen(PORT, HOST, () => {
  console.log(`PM dashboard running on http://${HOST}:${PORT}`);
});
