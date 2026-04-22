const state = {
  projects: [],
  tasks: [],
  checklists: [],
  reminders: [],
  risks: [],
  dependencies: [],
  escalations: []
};

const selectedProjectEl = document.getElementById("selectedProject");
const taskProjectEl = document.getElementById("taskProject");
const checklistProjectEl = document.getElementById("checklistProject");
const reminderProjectEl = document.getElementById("reminderProject");
const meetingProjectEl = document.getElementById("meetingProject");
const kanbanProjectFilterEl = document.getElementById("kanbanProjectFilter");
const kanbanOpenEl = document.getElementById("kanban-open");
const kanbanInProgressEl = document.getElementById("kanban-in-progress");
const kanbanBlockedEl = document.getElementById("kanban-blocked");
const kanbanClosedEl = document.getElementById("kanban-closed");

const projectListEl = document.getElementById("projectList");
const taskListEl = document.getElementById("taskList");
const checklistListEl = document.getElementById("checklistList");
const reminderEntityListEl = document.getElementById("reminderEntityList");
const riskListEl = document.getElementById("riskList");
const dependencyListEl = document.getElementById("dependencyList");
const escalationListEl = document.getElementById("escalationList");
const meetingSaveResultEl = document.getElementById("meetingSaveResult");
const todayLabelEl = document.getElementById("todayLabel");
const attentionListEl = document.getElementById("attentionList");
const reminderListEl = document.getElementById("reminderList");
const upcomingListEl = document.getElementById("upcomingList");
const viewTitleEl = document.getElementById("viewTitle");
const kpiOpenEl = document.getElementById("kpiOpen");
const kpiDueTodayEl = document.getElementById("kpiDueToday");
const kpiOverdueEl = document.getElementById("kpiOverdue");
const kpiCompletedEl = document.getElementById("kpiCompleted");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");

const projectSearchEl = document.getElementById("projectSearch");
const projectStatusFilterEl = document.getElementById("projectStatusFilter");
const taskSearchEl = document.getElementById("taskSearch");
const taskStatusFilterEl = document.getElementById("taskStatusFilter");
const checklistSearchEl = document.getElementById("checklistSearch");
const checklistStatusFilterEl = document.getElementById("checklistStatusFilter");
const reminderSearchEl = document.getElementById("reminderSearch");
const reminderStatusFilterEl = document.getElementById("reminderStatusFilter");
const ownerFilterEl = document.getElementById("ownerFilter");
const riskSearchEl = document.getElementById("riskSearch");
const riskSeverityFilterEl = document.getElementById("riskSeverityFilter");
const taskSubmitBtn = document.getElementById("taskSubmitBtn");
const taskCancelEditBtn = document.getElementById("taskCancelEditBtn");
const checklistSubmitBtn = document.getElementById("checklistSubmitBtn");
const checklistCancelEditBtn = document.getElementById("checklistCancelEditBtn");
const reminderSubmitBtn = document.getElementById("reminderSubmitBtn");
const reminderCancelEditBtn = document.getElementById("reminderCancelEditBtn");

const projectForm = document.getElementById("projectForm");
const taskForm = document.getElementById("taskForm");
const checklistForm = document.getElementById("checklistForm");
const reminderForm = document.getElementById("reminderForm");
const matrixForm = document.getElementById("matrixForm");
const meetingForm = document.getElementById("meetingForm");

const saveStateBtn = document.getElementById("saveStateBtn");
const refreshBtn = document.getElementById("refreshBtn");
const menuItems = document.querySelectorAll(".menu-item");
const viewSections = document.querySelectorAll(".view-section");
let lastSavedSnapshot = "";
let autosaveIntervalId = null;
let autosaveInFlight = false;
let editingTaskId = "";
let editingChecklistId = "";
let editingReminderId = "";

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function matchesSearch(item, query, keys) {
  const q = normalizeText(query);
  if (!q) return true;
  return keys.some((key) => normalizeText(item[key]).includes(q));
}

function formatDate(dateText) {
  if (!dateText) return "-";
  const dt = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateText;
  return dt.toLocaleDateString();
}

function daysUntil(dateText) {
  if (!dateText) return null;
  const due = new Date(`${dateText}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = due.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

function projectNameById(projectId) {
  return state.projects.find((project) => project.id === projectId)?.name || "Unknown Project";
}

function projectColor(projectId) {
  const palette = [
    "#60a5fa",
    "#f472b6",
    "#34d399",
    "#f59e0b",
    "#a78bfa",
    "#22d3ee",
    "#fb7185",
    "#84cc16"
  ];
  const key = String(projectId || "");
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return palette[hash % palette.length];
}

function applyProjectColor(card, projectId) {
  const color = projectColor(projectId);
  card.style.borderLeft = `4px solid ${color}`;
}

function projectBadgeHtml(projectId) {
  const color = projectColor(projectId);
  return `<span class="project-pill" style="background:${color}33;border:1px solid ${color}66;">${projectNameById(projectId)}</span>`;
}

function addDays(dateText, days) {
  const base = dateText ? new Date(`${dateText}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return "";
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function frequencyToDays(frequency) {
  switch (frequency) {
    case "daily":
      return 1;
    case "weekly":
      return 7;
    case "biweekly":
      return 14;
    case "monthly":
      return 30;
    case "quarterly":
      return 90;
    default:
      return 0;
  }
}

function normalizedTaskStatus(status) {
  if (status === "reopened") return "open";
  return status;
}

function button(label, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderSimpleList(element, rows, emptyText) {
  element.innerHTML = "";
  if (rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = emptyText;
    element.appendChild(empty);
    return;
  }
  rows.forEach((row) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `<h4>${row.title}</h4><div class="small">${row.meta}</div>`;
    element.appendChild(card);
  });
}

function setSelectOptions(selectEl, currentValue) {
  selectEl.innerHTML = "";
  state.projects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    selectEl.appendChild(option);
  });
  if (state.projects.length > 0) {
    selectEl.value = currentValue || state.projects[0].id;
  }
}

function setKanbanFilterOptions(currentValue) {
  kanbanProjectFilterEl.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Projects";
  kanbanProjectFilterEl.appendChild(allOption);
  state.projects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    kanbanProjectFilterEl.appendChild(option);
  });
  kanbanProjectFilterEl.value = currentValue || "all";
}

function renderProjectOptions() {
  const selected = selectedProjectEl.value;
  const taskProject = taskProjectEl.value;
  const checklistProject = checklistProjectEl.value;
  const reminderProject = reminderProjectEl.value;
  const meetingProject = meetingProjectEl.value;
  const kanbanProject = kanbanProjectFilterEl.value;
  setSelectOptions(selectedProjectEl, selected);
  setSelectOptions(taskProjectEl, taskProject || selectedProjectEl.value);
  setSelectOptions(checklistProjectEl, checklistProject || selectedProjectEl.value);
  setSelectOptions(reminderProjectEl, reminderProject || selectedProjectEl.value);
  setSelectOptions(meetingProjectEl, meetingProject || selectedProjectEl.value);
  setKanbanFilterOptions(kanbanProject || "all");
}

function renderDashboard() {
  const activeProjectId = selectedProjectEl.value;
  const tasks = state.tasks.filter((item) => item.projectId === activeProjectId);
  const reminders = state.reminders.filter((item) => item.projectId === activeProjectId);
  const open = tasks.filter((item) => ["open", "in_progress", "reopened", "blocked"].includes(item.status));
  const completed = tasks.filter((item) => item.status === "closed");
  const dueToday = tasks.filter((item) => daysUntil(item.dueDate) === 0);
  const overdue = tasks.filter((item) => {
    const delta = daysUntil(item.dueDate);
    return delta !== null && delta < 0 && item.status !== "closed";
  });

  kpiOpenEl.textContent = String(open.length);
  kpiDueTodayEl.textContent = String(dueToday.length);
  kpiOverdueEl.textContent = String(overdue.length);
  kpiCompletedEl.textContent = String(completed.length);

  renderSimpleList(
    attentionListEl,
    overdue.slice(0, 5).map((item) => ({
      title: item.title,
      meta: `${item.assignee || "Unassigned"} • overdue by ${Math.abs(daysUntil(item.dueDate))} day(s)`
    })),
    "Nothing urgent."
  );

  renderSimpleList(
    reminderListEl,
    reminders
      .filter((item) => {
        const delta = daysUntil(item.dueDate);
        return item.status !== "closed" && (delta === null || delta <= 0);
      })
      .slice(0, 5)
      .map((item) => ({
        title: item.title,
        meta: `Recurring: ${item.frequency} • ${item.owner || "Unassigned"} • due ${formatDate(item.dueDate)}`
      })),
    "No reminders due."
  );

  renderSimpleList(
    upcomingListEl,
    tasks
      .filter((item) => {
        const delta = daysUntil(item.dueDate);
        return delta !== null && delta > 0 && delta <= 7 && item.status !== "closed";
      })
      .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""))
      .slice(0, 5)
      .map((item) => ({
        title: item.title,
        meta: `Due in ${daysUntil(item.dueDate)} day(s) • ${item.dueDate}`
      })),
    "No upcoming tasks."
  );
}

function renderProjects() {
  projectListEl.innerHTML = "";
  const filteredProjects = state.projects.filter((project) => {
    const statusFilter = projectStatusFilterEl.value || "all";
    const statusOk = statusFilter === "all" || project.status === statusFilter;
    const searchOk = matchesSearch(project, projectSearchEl.value, ["name", "owner", "notes", "status"]);
    return statusOk && searchOk;
  });

  filteredProjects.forEach((project) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(project.id)}
      <h4>${project.name}</h4>
      <div class="small">Owner: ${project.owner || "-"}</div>
      <div class="small">Duration: ${project.startDate || "-"} to ${project.endDate || "-"}</div>
      <div class="small">Status: ${project.status}</div>
      <div class="small">Notes: ${project.notes || "-"}</div>
    `;
    applyProjectColor(card, project.id);
    card.appendChild(
      button("Delete", () => {
        state.projects = state.projects.filter((entry) => entry.id !== project.id);
        state.tasks = state.tasks.filter((entry) => entry.projectId !== project.id);
        state.checklists = state.checklists.filter((entry) => entry.projectId !== project.id);
        state.reminders = state.reminders.filter((entry) => entry.projectId !== project.id);
        state.risks = state.risks.filter((entry) => entry.projectId !== project.id);
        state.dependencies = state.dependencies.filter((entry) => entry.projectId !== project.id);
        state.escalations = state.escalations.filter((entry) => entry.projectId !== project.id);
        renderAll();
      })
    );
    projectListEl.appendChild(card);
  });
}

function renderTasksList(list) {
  taskListEl.innerHTML = "";
  list.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(item.projectId)}
      <h4>${item.title}</h4>
      <div class="small">Assignee: ${item.assignee || "-"}</div>
      <div class="small">Due: ${formatDate(item.dueDate)}</div>
      <div class="small">Status: ${item.status}</div>
    `;
    applyProjectColor(card, item.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        editingTaskId = item.id;
        document.getElementById("taskTitle").value = item.title || "";
        document.getElementById("taskAssignee").value = item.assignee || "";
        document.getElementById("taskDueDate").value = item.dueDate || "";
        document.getElementById("taskStatus").value = item.status || "open";
        taskProjectEl.value = item.projectId;
        taskSubmitBtn.textContent = "Update Task";
      })
    );
    controls.appendChild(
      button("Close", () => {
        item.status = "closed";
        renderAll();
      })
    );
    controls.appendChild(
      button("Reopen", () => {
        item.status = "reopened";
        renderAll();
      })
    );
    controls.appendChild(
      button("Delete", () => {
        state.tasks = state.tasks.filter((entry) => entry.id !== item.id);
        renderAll();
      })
    );
    card.appendChild(controls);
    taskListEl.appendChild(card);
  });
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No tasks found.";
    taskListEl.appendChild(empty);
  }
}

function renderChecklistList(list) {
  checklistListEl.innerHTML = "";
  list.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(item.projectId)}
      <h4>${item.title}</h4>
      <div class="small">Owner: ${item.owner || "-"}</div>
      <div class="small">Due: ${formatDate(item.dueDate)}</div>
      <div class="small">Status: ${item.status}</div>
    `;
    applyProjectColor(card, item.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        editingChecklistId = item.id;
        document.getElementById("checklistTitle").value = item.title || "";
        document.getElementById("checklistOwner").value = item.owner || "";
        document.getElementById("checklistDueDate").value = item.dueDate || "";
        document.getElementById("checklistStatus").value = item.status || "open";
        checklistProjectEl.value = item.projectId;
        checklistSubmitBtn.textContent = "Update Checklist Item";
      })
    );
    controls.appendChild(
      button("Close", () => {
        item.status = "closed";
        renderAll();
      })
    );
    controls.appendChild(
      button("Reopen", () => {
        item.status = "reopened";
        renderAll();
      })
    );
    controls.appendChild(
      button("Delete", () => {
        state.checklists = state.checklists.filter((entry) => entry.id !== item.id);
        renderAll();
      })
    );
    card.appendChild(controls);
    checklistListEl.appendChild(card);
  });
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No checklist items found.";
    checklistListEl.appendChild(empty);
  }
}

function completeReminderAndScheduleNext(item) {
  const step = frequencyToDays(item.frequency);
  if (step === 0) {
    item.status = "closed";
    return;
  }
  const baseDate = item.dueDate || new Date().toISOString().slice(0, 10);
  item.lastCompletedOn = new Date().toISOString().slice(0, 10);
  item.dueDate = addDays(baseDate, step);
  item.status = "open";
}

function renderReminderListEntity(list) {
  reminderEntityListEl.innerHTML = "";
  list.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(item.projectId)}
      <h4>${item.title}</h4>
      <div class="small">Owner: ${item.owner || "-"}</div>
      <div class="small">Frequency: ${item.frequency}</div>
      <div class="small">Next Due: ${formatDate(item.dueDate)}</div>
      <div class="small">Status: ${item.status}</div>
    `;
    applyProjectColor(card, item.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        editingReminderId = item.id;
        document.getElementById("reminderTitle").value = item.title || "";
        document.getElementById("reminderOwner").value = item.owner || "";
        document.getElementById("reminderDueDate").value = item.dueDate || "";
        document.getElementById("reminderFrequency").value = item.frequency || "none";
        document.getElementById("reminderStatus").value = item.status || "open";
        reminderProjectEl.value = item.projectId;
        reminderSubmitBtn.textContent = "Update Reminder";
      })
    );
    controls.appendChild(
      button("Complete + Next", () => {
        completeReminderAndScheduleNext(item);
        renderAll();
      })
    );
    controls.appendChild(
      button("Snooze +1 day", () => {
        item.dueDate = addDays(item.dueDate || new Date().toISOString().slice(0, 10), 1);
        item.status = "open";
        renderAll();
      })
    );
    controls.appendChild(
      button("Delete", () => {
        state.reminders = state.reminders.filter((entry) => entry.id !== item.id);
        renderAll();
      })
    );
    card.appendChild(controls);
    reminderEntityListEl.appendChild(card);
  });
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No reminders found.";
    reminderEntityListEl.appendChild(empty);
  }
}

function kanbanElementByStatus(status) {
  switch (status) {
    case "in_progress":
      return kanbanInProgressEl;
    case "blocked":
      return kanbanBlockedEl;
    case "closed":
      return kanbanClosedEl;
    default:
      return kanbanOpenEl;
  }
}

function renderKanbanBoard() {
  [kanbanOpenEl, kanbanInProgressEl, kanbanBlockedEl, kanbanClosedEl].forEach((zone) => {
    zone.innerHTML = "";
  });

  const filterProjectId = kanbanProjectFilterEl.value || "all";
  state.tasks
    .filter((task) => filterProjectId === "all" || task.projectId === filterProjectId)
    .forEach((task) => {
      const status = normalizedTaskStatus(task.status);
      const card = document.createElement("article");
      card.className = "kanban-card";
      card.draggable = true;
      card.dataset.taskId = task.id;
      card.innerHTML = `
        ${projectBadgeHtml(task.projectId)}
        <strong>${task.title}</strong>
        <div class="small">${task.assignee || "Unassigned"}</div>
        <div class="small">Due: ${formatDate(task.dueDate)}</div>
      `;
      applyProjectColor(card, task.projectId);
      card.addEventListener("dragstart", () => {
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
      });
      kanbanElementByStatus(status).appendChild(card);
    });
}

function renderTasksSegment() {
  const taskProjectId = taskProjectEl.value;
  const checklistProjectId = checklistProjectEl.value;
  const reminderProjectId = reminderProjectEl.value;
  const ownerQuery = normalizeText(ownerFilterEl.value);
  const filteredTasks = state.tasks.filter((item) => {
    const statusFilter = taskStatusFilterEl.value || "all";
    const statusOk = statusFilter === "all" || item.status === statusFilter;
    const searchOk = matchesSearch(item, taskSearchEl.value, ["title", "assignee", "status"]);
    const ownerOk = !ownerQuery || normalizeText(item.assignee).includes(ownerQuery);
    return item.projectId === taskProjectId && statusOk && searchOk && ownerOk;
  });
  const filteredChecklists = state.checklists.filter((item) => {
    const statusFilter = checklistStatusFilterEl.value || "all";
    const statusOk = statusFilter === "all" || item.status === statusFilter;
    const searchOk = matchesSearch(item, checklistSearchEl.value, ["title", "owner", "status"]);
    const ownerOk = !ownerQuery || normalizeText(item.owner).includes(ownerQuery);
    return item.projectId === checklistProjectId && statusOk && searchOk && ownerOk;
  });
  const filteredReminders = state.reminders.filter((item) => {
    const statusFilter = reminderStatusFilterEl.value || "all";
    const statusOk = statusFilter === "all" || item.status === statusFilter;
    const searchOk = matchesSearch(item, reminderSearchEl.value, [
      "title",
      "owner",
      "status",
      "frequency"
    ]);
    const ownerOk = !ownerQuery || normalizeText(item.owner).includes(ownerQuery);
    return item.projectId === reminderProjectId && statusOk && searchOk && ownerOk;
  });
  renderTasksList(filteredTasks);
  renderChecklistList(filteredChecklists);
  renderReminderListEntity(filteredReminders);
  renderKanbanBoard();
}

function renderMatrixList(list, element) {
  element.innerHTML = "";
  const filtered = list.filter((entry) => {
    const severityFilter = riskSeverityFilterEl.value || "all";
    const severityOk = severityFilter === "all" || entry.severity === severityFilter;
    const searchOk = matchesSearch(entry, riskSearchEl.value, [
      "title",
      "severity",
      "owner",
      "mitigation"
    ]);
    return entry.projectId === selectedProjectEl.value && severityOk && searchOk;
  });
  filtered.forEach((entry) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(entry.projectId)}
      <h4>${entry.title}</h4>
      <div class="small">Severity: ${entry.severity}</div>
      <div class="small">Owner: ${entry.owner || "-"}</div>
      <div class="small">Target: ${entry.targetDate || "-"}</div>
      <div class="small">Action: ${entry.mitigation || "-"}</div>
    `;
    applyProjectColor(card, entry.projectId);
    card.appendChild(
      button("Delete", () => {
        const bucket = state[entry.type];
        state[entry.type] = bucket.filter((item) => item.id !== entry.id);
        renderAll();
      })
    );
    element.appendChild(card);
  });
}

function renderAll() {
  renderProjectOptions();
  renderProjects();
  renderTasksSegment();
  renderMatrixList(state.risks, riskListEl);
  renderMatrixList(state.dependencies, dependencyListEl);
  renderMatrixList(state.escalations, escalationListEl);
  renderDashboard();
  taskCancelEditBtn.style.display = editingTaskId ? "inline-block" : "none";
  checklistCancelEditBtn.style.display = editingChecklistId ? "inline-block" : "none";
  reminderCancelEditBtn.style.display = editingReminderId ? "inline-block" : "none";
}

async function loadState() {
  const response = await fetch("/api/state");
  const serverState = await response.json();
  Object.assign(state, serverState);
  state.tasks = state.tasks || [];
  state.checklists = state.checklists || [];
  state.reminders = state.reminders || [];
  state.risks = state.risks || [];
  state.dependencies = state.dependencies || [];
  state.escalations = state.escalations || [];
  renderAll();
  lastSavedSnapshot = JSON.stringify(state);
  if (!autosaveIntervalId) {
    autosaveIntervalId = window.setInterval(autoSaveIfChanged, 5000);
  }
}

async function saveState() {
  await fetch("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state)
  });
  lastSavedSnapshot = JSON.stringify(state);
}

async function autoSaveIfChanged() {
  const snapshot = JSON.stringify(state);
  if (snapshot === lastSavedSnapshot || autosaveInFlight) return;

  autosaveInFlight = true;
  try {
    await saveState();
    saveStateBtn.textContent = "Auto-saved";
    window.setTimeout(() => {
      saveStateBtn.textContent = "Save All Data";
    }, 1200);
  } finally {
    autosaveInFlight = false;
  }
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function exportAsJson() {
  const fileName = `pm-hub-export-${new Date().toISOString().slice(0, 10)}.json`;
  triggerDownload(fileName, JSON.stringify(state, null, 2), "application/json");
}

function csvEscape(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function rowsToCsv(rows) {
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

function exportAsCsv() {
  const rows = [
    ["Entity", "Project", "Title", "Owner", "Status", "DueDate", "Frequency", "Severity", "Notes"]
  ];

  state.tasks.forEach((item) => {
    rows.push([
      "Task",
      projectNameById(item.projectId),
      item.title,
      item.assignee || "",
      item.status,
      item.dueDate || "",
      "",
      "",
      ""
    ]);
  });
  state.checklists.forEach((item) => {
    rows.push([
      "Checklist",
      projectNameById(item.projectId),
      item.title,
      item.owner || "",
      item.status,
      item.dueDate || "",
      "",
      "",
      ""
    ]);
  });
  state.reminders.forEach((item) => {
    rows.push([
      "Reminder",
      projectNameById(item.projectId),
      item.title,
      item.owner || "",
      item.status,
      item.dueDate || "",
      item.frequency || "",
      "",
      ""
    ]);
  });
  ["risks", "dependencies", "escalations"].forEach((bucket) => {
    state[bucket].forEach((item) => {
      rows.push([
        bucket.slice(0, -1),
        projectNameById(item.projectId),
        item.title,
        item.owner || "",
        "",
        item.targetDate || "",
        "",
        item.severity || "",
        item.mitigation || ""
      ]);
    });
  });

  const fileName = `pm-hub-export-${new Date().toISOString().slice(0, 10)}.csv`;
  triggerDownload(fileName, rowsToCsv(rows), "text/csv;charset=utf-8;");
}

projectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("projectName").value.trim();
  if (!name) return;
  const found = state.projects.find((project) => project.name.toLowerCase() === name.toLowerCase());
  const payload = {
    id: found?.id || uid("project"),
    name,
    owner: document.getElementById("projectOwner").value.trim(),
    startDate: document.getElementById("projectStart").value,
    endDate: document.getElementById("projectEnd").value,
    status: document.getElementById("projectStatus").value,
    notes: document.getElementById("projectNotes").value.trim()
  };
  if (found) {
    Object.assign(found, payload);
  } else {
    state.projects.push(payload);
  }
  projectForm.reset();
  renderAll();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const projectId = taskProjectEl.value;
  if (!projectId) return;
  const payload = {
    id: editingTaskId || uid("task"),
    projectId,
    title: document.getElementById("taskTitle").value.trim(),
    assignee: document.getElementById("taskAssignee").value.trim(),
    dueDate: document.getElementById("taskDueDate").value,
    status: document.getElementById("taskStatus").value
  };
  if (editingTaskId) {
    const current = state.tasks.find((item) => item.id === editingTaskId);
    if (current) Object.assign(current, payload);
  } else {
    state.tasks.push(payload);
  }
  editingTaskId = "";
  taskSubmitBtn.textContent = "Add Task";
  taskForm.reset();
  taskProjectEl.value = projectId;
  renderAll();
});

checklistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const projectId = checklistProjectEl.value;
  if (!projectId) return;
  const payload = {
    id: editingChecklistId || uid("checklist"),
    projectId,
    title: document.getElementById("checklistTitle").value.trim(),
    owner: document.getElementById("checklistOwner").value.trim(),
    dueDate: document.getElementById("checklistDueDate").value,
    status: document.getElementById("checklistStatus").value
  };
  if (editingChecklistId) {
    const current = state.checklists.find((item) => item.id === editingChecklistId);
    if (current) Object.assign(current, payload);
  } else {
    state.checklists.push(payload);
  }
  editingChecklistId = "";
  checklistSubmitBtn.textContent = "Add Checklist Item";
  checklistForm.reset();
  checklistProjectEl.value = projectId;
  renderAll();
});

reminderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const projectId = reminderProjectEl.value;
  if (!projectId) return;
  const payload = {
    id: editingReminderId || uid("reminder"),
    projectId,
    title: document.getElementById("reminderTitle").value.trim(),
    owner: document.getElementById("reminderOwner").value.trim(),
    dueDate: document.getElementById("reminderDueDate").value,
    frequency: document.getElementById("reminderFrequency").value,
    status: document.getElementById("reminderStatus").value,
    lastCompletedOn: ""
  };
  if (editingReminderId) {
    const current = state.reminders.find((item) => item.id === editingReminderId);
    if (current) {
      payload.lastCompletedOn = current.lastCompletedOn || "";
      Object.assign(current, payload);
    }
  } else {
    state.reminders.push(payload);
  }
  editingReminderId = "";
  reminderSubmitBtn.textContent = "Add Reminder";
  reminderForm.reset();
  reminderProjectEl.value = projectId;
  renderAll();
});

matrixForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!selectedProjectEl.value) return;
  const type = document.getElementById("matrixType").value;
  state[type].push({
    id: uid("matrix"),
    projectId: selectedProjectEl.value,
    type,
    title: document.getElementById("matrixTitle").value.trim(),
    severity: document.getElementById("matrixSeverity").value,
    owner: document.getElementById("matrixOwner").value.trim(),
    targetDate: document.getElementById("matrixTargetDate").value,
    mitigation: document.getElementById("matrixMitigation").value.trim()
  });
  matrixForm.reset();
  renderAll();
});

meetingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const projectId = meetingProjectEl.value;
  if (!projectId) return;
  const payload = {
    title: document.getElementById("meetingTitle").value.trim(),
    date: document.getElementById("meetingDate").value,
    participants: document.getElementById("meetingParticipants").value.trim(),
    agenda: document.getElementById("meetingAgenda").value.trim(),
    notes: document.getElementById("meetingNotes").value.trim(),
    actionItems: document.getElementById("meetingActions").value.trim(),
    projectName: projectNameById(projectId)
  };
  const response = await fetch("/api/meetings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  meetingSaveResultEl.textContent = result.filePath
    ? `Saved successfully: ${result.filePath}`
    : "Unable to save minutes.";
  meetingForm.reset();
  meetingProjectEl.value = projectId;
});

selectedProjectEl.addEventListener("change", renderAll);
taskProjectEl.addEventListener("change", renderTasksSegment);
checklistProjectEl.addEventListener("change", renderTasksSegment);
reminderProjectEl.addEventListener("change", renderTasksSegment);
kanbanProjectFilterEl.addEventListener("change", renderTasksSegment);
taskCancelEditBtn.addEventListener("click", () => {
  editingTaskId = "";
  taskForm.reset();
  taskSubmitBtn.textContent = "Add Task";
  renderAll();
});
checklistCancelEditBtn.addEventListener("click", () => {
  editingChecklistId = "";
  checklistForm.reset();
  checklistSubmitBtn.textContent = "Add Checklist Item";
  renderAll();
});
reminderCancelEditBtn.addEventListener("click", () => {
  editingReminderId = "";
  reminderForm.reset();
  reminderSubmitBtn.textContent = "Add Reminder";
  renderAll();
});

[...document.querySelectorAll(".kanban-column")].forEach((column) => {
  const status = column.dataset.status;
  column.addEventListener("dragover", (event) => {
    event.preventDefault();
    column.classList.add("over");
  });
  column.addEventListener("dragleave", () => {
    column.classList.remove("over");
  });
  column.addEventListener("drop", (event) => {
    event.preventDefault();
    column.classList.remove("over");
    const draggingCard = document.querySelector(".kanban-card.dragging");
    if (!draggingCard) return;
    const taskId = draggingCard.dataset.taskId;
    const task = state.tasks.find((entry) => entry.id === taskId);
    if (!task || !status) return;
    task.status = status;
    renderAll();
  });
});

menuItems.forEach((item) => {
  item.addEventListener("click", () => {
    const targetId = item.dataset.target;
    menuItems.forEach((entry) => entry.classList.remove("active"));
    item.classList.add("active");
    viewSections.forEach((section) => {
      section.classList.toggle("hidden", section.id !== targetId);
    });
    viewTitleEl.textContent = item.textContent || "Dashboard";
  });
});

saveStateBtn.addEventListener("click", async () => {
  await saveState();
  saveStateBtn.textContent = "Saved";
  setTimeout(() => {
    saveStateBtn.textContent = "Save All Data";
  }, 1200);
});

refreshBtn.addEventListener("click", loadState);
exportJsonBtn.addEventListener("click", exportAsJson);
exportCsvBtn.addEventListener("click", exportAsCsv);

[projectSearchEl, projectStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderProjects);
  el.addEventListener("change", renderProjects);
});
[taskSearchEl, taskStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderTasksSegment);
  el.addEventListener("change", renderTasksSegment);
});
[checklistSearchEl, checklistStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderTasksSegment);
  el.addEventListener("change", renderTasksSegment);
});
[reminderSearchEl, reminderStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderTasksSegment);
  el.addEventListener("change", renderTasksSegment);
});
ownerFilterEl.addEventListener("input", renderTasksSegment);
[riskSearchEl, riskSeverityFilterEl].forEach((el) => {
  el.addEventListener("input", () => {
    renderMatrixList(state.risks, riskListEl);
    renderMatrixList(state.dependencies, dependencyListEl);
    renderMatrixList(state.escalations, escalationListEl);
  });
  el.addEventListener("change", () => {
    renderMatrixList(state.risks, riskListEl);
    renderMatrixList(state.dependencies, dependencyListEl);
    renderMatrixList(state.escalations, escalationListEl);
  });
});

todayLabelEl.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "short",
  year: "numeric",
  month: "short",
  day: "numeric"
});

loadState();
