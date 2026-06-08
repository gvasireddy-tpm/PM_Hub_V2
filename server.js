require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const http = require("http");
const fs = require("fs");
const { URL } = require("url");
const { isAiConfigured, generateMom, generateStandup } = require("./lib/ai");

const app = express();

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
    req.on("data", (chunk) => { body += chunk.toString(); });
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (error) { reject(error); }
    });
    req.on("error", reject);
  });
}

function sanitizeFileName(value) {
  return value.replace(/[^a-zA-Z0-9-_]/g, "-").replace(/-+/g, "-").toLowerCase();
}

function toMarkdown(meeting) {
  const lines = [
    `# Meeting Minutes - ${meeting.title}`, "",
    `- Project: ${meeting.projectName}`,
    `- Date: ${meeting.date}`,
    `- Participants: ${meeting.participants}`, "",
    "## Agenda", meeting.agenda || "_No agenda provided._", "",
    "## Discussion Notes", meeting.notes || "_No notes provided._", "",
    "## Action Items", meeting.actionItems || "_No action items provided._", ""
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

// ── Express middleware ──────────────────────────────────────────
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'pmhub-secret',
  resave: false,
  saveUninitialized: false
}));

// Public routes (no auth needed)
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/login.html'));
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.AUTH_USER && password === process.env.AUTH_PASSWORD) {
    req.session.authenticated = true;
    res.redirect('/');
  } else {
    res.redirect('/login?error=1');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

// 🔒 Auth check middleware — protects everything below
app.use((req, res, next) => {
  if (req.session && req.session.authenticated) return next();
  res.redirect('/login');
});

// ── All app routes (protected) ──────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/state", (req, res) => {
  res.json(readState());
});

app.post("/api/state", async (req, res) => {
  try {
    const payload = await readRequestBody(req);
    writeState(payload);
    res.json({ message: "State saved." });
  } catch {
    res.status(400).json({ message: "Invalid JSON payload." });
  }
});

app.get("/api/ai/status", (req, res) => {
  res.json({
    configured: isAiConfigured(),
    provider: "anthropic",
    model: process.env.AI_MODEL || "claude-sonnet-4-20250514"
  });
});

app.post("/api/ai/mom", async (req, res) => {
  try {
    const body = await readRequestBody(req);
    if (!body.rawNotes?.trim()) {
      return res.status(400).json({ message: "Raw meeting notes are required." });
    }
    const result = await generateMom(body);
    res.json(result);
  } catch (error) {
    const status = error.code === "AI_NOT_CONFIGURED" ? 503 : 500;
    res.status(status).json({ message: error.message || "MOM generation failed." });
  }
});

app.post("/api/ai/standup", async (req, res) => {
  try {
    const snapshot = readState();
    const result = await generateStandup(snapshot);
    res.json(result);
  } catch (error) {
    const status = error.code === "AI_NOT_CONFIGURED" ? 503 : 500;
    res.status(status).json({ message: error.message || "Standup generation failed." });
  }
});

app.post("/api/meetings", async (req, res) => {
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
    res.status(201).json({ message: "Meeting minutes saved to repo.", filePath: `meetings/${fileName}` });
  } catch {
    res.status(400).json({ message: "Unable to save meeting minutes." });
  }
});

// Serve static files (protected)
app.use(express.static(PUBLIC_DIR));

// Start server
app.listen(PORT, HOST, () => {
  console.log(`PM dashboard running on http://${HOST}:${PORT}`);
});
