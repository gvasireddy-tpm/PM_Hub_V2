const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function isAiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.trim());
}

function projectNameById(state, projectId) {
  return state.projects.find((p) => p.id === projectId)?.name || "Unknown Project";
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "—";
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  const day = String(dt.getDate()).padStart(2, "0");
  return `${day}-${MONTHS[dt.getMonth()]}-${dt.getFullYear()}`;
}

function daysUntil(dateText) {
  if (!dateText) return null;
  const due = new Date(`${dateText}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due.getTime() - today.getTime()) / (86400000));
}

async function callAnthropic({ system, user, maxTokens = 1400 }) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    const error = new Error(
      "AI is not configured. Add ANTHROPIC_API_KEY in Render → Environment (or locally in .env)."
    );
    error.code = "AI_NOT_CONFIGURED";
    throw error;
  }

  const model = process.env.AI_MODEL || "claude-sonnet-4-20250514";
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: user }]
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI request failed (${response.status}): ${detail.slice(0, 240)}`);
  }

  const data = await response.json();
  const textBlock = data.content?.find((block) => block.type === "text");
  return textBlock?.text?.trim() || "";
}

function parseJsonFromModel(text) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch (error) {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw error;
  }
}

async function generateMom(payload) {
  const system = `You are a professional TPM assistant writing meeting minutes (MOM).
Output ONLY valid JSON (no markdown fences) with exactly these string keys:
agenda, discussionNotes, actionItems
Use plain text inside values. actionItems should list Owner — Task — Due date per line when possible.`;

  const user = `Convert these raw meeting notes into professional minutes.

Meeting title: ${payload.title || "Untitled"}
Project: ${payload.projectName || "—"}
Date: ${payload.date || "—"}
Participants: ${payload.participants || "—"}
Facilitator: ${payload.facilitator || "—"}

Raw notes:
${payload.rawNotes || "(empty)"}`;

  const raw = await callAnthropic({ system, user, maxTokens: 1600 });
  const parsed = parseJsonFromModel(raw);
  return {
    agenda: String(parsed.agenda || "").trim(),
    discussionNotes: String(parsed.discussionNotes || "").trim(),
    actionItems: String(parsed.actionItems || "").trim()
  };
}

function buildStandupContext(state) {
  const lines = [];
  const today = new Date().toISOString().slice(0, 10);

  lines.push(`Report date: ${today}`);
  lines.push(`Active projects: ${state.projects.filter((p) => p.status === "Active").length}`);

  state.projects.forEach((project) => {
    lines.push(`\n## Project: ${project.name} (${project.status})`);
    const tasks = state.tasks.filter((t) => t.projectId === project.id);
    const open = tasks.filter((t) => t.status !== "closed");
    const overdue = open.filter((t) => {
      const d = daysUntil(t.dueDate);
      return d !== null && d < 0;
    });
    const dueToday = open.filter((t) => daysUntil(t.dueDate) === 0);

    if (overdue.length) {
      lines.push("Overdue tasks:");
      overdue.forEach((t) =>
        lines.push(`- ${t.title} | ${t.assignee || "Unassigned"} | due ${formatDisplayDate(t.dueDate)}`)
      );
    }
    if (dueToday.length) {
      lines.push("Due today:");
      dueToday.forEach((t) =>
        lines.push(`- ${t.title} | ${t.assignee || "Unassigned"} | ${t.status}`)
      );
    }
    if (open.length && !overdue.length && !dueToday.length) {
      lines.push(`Open tasks: ${open.length}`);
      open.slice(0, 8).forEach((t) =>
        lines.push(`- ${t.title} | ${t.assignee || "Unassigned"} | ${t.status}`)
      );
    }

    const reminders = state.reminders.filter(
      (r) => r.projectId === project.id && r.status !== "closed"
    );
    const dueReminders = reminders.filter((r) => {
      const d = daysUntil(r.dueDate);
      return d === null || d <= 1;
    });
    if (dueReminders.length) {
      lines.push("Reminders due soon:");
      dueReminders.forEach((r) =>
        lines.push(`- ${r.title} | ${r.owner || "—"} | ${formatDisplayDate(r.dueDate)}`)
      );
    }

    ["risks", "dependencies", "escalations"].forEach((bucket) => {
      const entries = state[bucket].filter(
        (e) => e.projectId === project.id && ["High", "Critical"].includes(e.severity)
      );
      if (entries.length) {
        lines.push(`${bucket} (High/Critical):`);
        entries.forEach((e) => lines.push(`- ${e.title} | ${e.owner || "—"}`));
      }
    });
  });

  return lines.join("\n");
}

async function generateStandup(state) {
  const context = buildStandupContext(state);
  const system = `You are a TPM writing a concise daily standup / EOD digest for the user.
Use plain text with clear section headings. Sections to include when data exists:
SUMMARY (2-3 sentences)
YESTERDAY / COMPLETED (infer from closed tasks if any mentioned in data)
TODAY / IN FOCUS
BLOCKERS & RISKS
REMINDERS
SUGGESTED TALKING POINTS (bullet list)
Keep it practical and under 400 words unless critical items need more detail. No markdown code fences.`;

  const user = `Create today's standup digest from this PM Hub data:\n\n${context}`;
  const text = await callAnthropic({ system, user, maxTokens: 1200 });
  return { digest: text, generatedAt: new Date().toISOString() };
}

module.exports = {
  isAiConfigured,
  generateMom,
  generateStandup,
  projectNameById
};
