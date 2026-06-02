const PROJECT_COLORS = [
  { key: "blue", label: "Blue", hex: "#2563EB", pill: "#DBEAFE" },
  { key: "green", label: "Green", hex: "#16A34A", pill: "#DCFCE7" },
  { key: "orange", label: "Orange", hex: "#EA580C", pill: "#FFEDD5" },
  { key: "purple", label: "Purple", hex: "#7C3AED", pill: "#EDE9FE" },
  { key: "teal", label: "Teal Blue", hex: "#0D9488", pill: "#CCFBF1" },
  { key: "seagreen", label: "Sea Green", hex: "#2E8B57", pill: "#D1FAE5" }
];

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const state = {
  projects: [],
  tasks: [],
  checklists: [],
  reminders: [],
  risks: [],
  dependencies: [],
  escalations: [],
  meetings: []
};

const taskProjectEl = document.getElementById("taskProject");
const checklistProjectEl = document.getElementById("checklistProject");
const reminderProjectEl = document.getElementById("reminderProject");
const meetingProjectEl = document.getElementById("meetingProject");
const matrixProjectEl = document.getElementById("matrixProject");
const kanbanProjectFilterEl = document.getElementById("kanbanProjectFilter");
const kanbanOpenEl = document.getElementById("kanban-open");
const kanbanInProgressEl = document.getElementById("kanban-in-progress");
const kanbanBlockedEl = document.getElementById("kanban-blocked");
const kanbanClosedEl = document.getElementById("kanban-closed");

const projectListEl = document.getElementById("projectList");
const projectFormPanel = document.getElementById("projectFormPanel");
const projectFormTitle = document.getElementById("projectFormTitle");
const showAddProjectBtn = document.getElementById("showAddProjectBtn");
const projectAddBtn = document.getElementById("projectAddBtn");
const projectUpdateBtn = document.getElementById("projectUpdateBtn");
const projectCancelBtn = document.getElementById("projectCancelBtn");
const matrixFormPanel = document.getElementById("matrixFormPanel");
const matrixFormTitle = document.getElementById("matrixFormTitle");
const showAddMatrixBtn = document.getElementById("showAddMatrixBtn");
const matrixAddBtn = document.getElementById("matrixAddBtn");
const matrixUpdateBtn = document.getElementById("matrixUpdateBtn");
const matrixCancelBtn = document.getElementById("matrixCancelBtn");
const meetingFormPanel = document.getElementById("meetingFormPanel");
const meetingFormTitle = document.getElementById("meetingFormTitle");
const showAddMeetingBtn = document.getElementById("showAddMeetingBtn");
const meetingSaveBtn = document.getElementById("meetingSaveBtn");
const meetingCancelBtn = document.getElementById("meetingCancelBtn");
const meetingListEl = document.getElementById("meetingList");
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
const viewSubtitleEl = document.getElementById("viewSubtitle");
const autosaveStatusEl = document.getElementById("autosaveStatus");
const kpiOpenEl = document.getElementById("kpiOpen");
const kpiDueTodayEl = document.getElementById("kpiDueToday");
const kpiOverdueEl = document.getElementById("kpiOverdue");
const kpiCompletedEl = document.getElementById("kpiCompleted");
const importJsonBtn = document.getElementById("importJsonBtn");
const importJsonFile = document.getElementById("importJsonFile");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const generateStandupBtn = document.getElementById("generateStandupBtn");
const standupResultEl = document.getElementById("standupResult");
const standupAiHintEl = document.getElementById("standupAiHint");
const generateMomBtn = document.getElementById("generateMomBtn");
const momAiResultEl = document.getElementById("momAiResult");
const momAiHintEl = document.getElementById("momAiHint");

const projectSearchEl = document.getElementById("projectSearch");
const projectStatusFilterEl = document.getElementById("projectStatusFilter");
const taskSearchEl = document.getElementById("taskSearch");
const taskStatusFilterEl = document.getElementById("taskStatusFilter");
const checklistSearchEl = document.getElementById("checklistSearch");
const checklistStatusFilterEl = document.getElementById("checklistStatusFilter");
const reminderSearchEl = document.getElementById("reminderSearch");
const reminderStatusFilterEl = document.getElementById("reminderStatusFilter");
const reminderProjectFilterEl = document.getElementById("reminderProjectFilter");
const reminderPriorityFilterEl = document.getElementById("reminderPriorityFilter");
const ownerFilterEl = document.getElementById("ownerFilter");
const taskDateFilterEl = document.getElementById("taskDateFilter");
const taskProjectQuickFilterEl = document.getElementById("taskProjectQuickFilter");
const taskStatusQuickFilterEl = document.getElementById("taskStatusQuickFilter");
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

const refreshBtn = document.getElementById("refreshBtn");
const menuItems = document.querySelectorAll(".menu-item");
const viewSections = document.querySelectorAll(".view-section");

let lastSavedSnapshot = "";
let autosaveIntervalId = null;
let autosaveInFlight = false;
let editingTaskId = "";
let editingChecklistId = "";
let editingReminderId = "";
let editingProjectId = "";
let editingMatrixId = "";
let editingMatrixBucket = "";
let editingMeetingId = "";
let projectFormDirty = false;
let matrixFormDirty = false;
let meetingFormDirty = false;
let aiConfigured = false;

const VIEW_SUBTITLES = {
  "dashboard-view": "Your day at a glance",
  "projects-view": "Add, edit, and manage project parameters",
  "tasks-view": "Tasks, checklists, and reminders",
  "kanban-view": "Drag tasks between columns to update status",
  "risk-view": "Risks, dependencies, and escalations",
  "meetings-view": "View and manage meeting minutes"
};

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function confirmCancel(message) {
  return window.confirm(message || "Discard unsaved changes?");
}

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
  const display = formatDisplayDate(dateText);
  return display || dateText;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return "";
  const day = String(dt.getDate()).padStart(2, "0");
  const mon = MONTHS[dt.getMonth()];
  const year = dt.getFullYear();
  return `${day}-${mon}-${year}`;
}

function parseDisplayDate(value) {
  const text = String(value || "").trim().toUpperCase();
  if (!text) return "";
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return text;

  const match = text.match(/^(\d{1,2})-([A-Z]{3})-(\d{4})$/);
  if (!match) return "";
  const day = Number(match[1]);
  const monIndex = MONTHS.indexOf(match[2]);
  const year = Number(match[3]);
  if (monIndex < 0 || day < 1 || day > 31) return "";
  const dt = new Date(year, monIndex, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== monIndex || dt.getDate() !== day) return "";
  return `${year}-${String(monIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function bindDateField(displayId, pickId) {
  const displayEl = document.getElementById(displayId);
  const pickEl = document.getElementById(pickId);
  if (!displayEl || !pickEl) return;

  displayEl.addEventListener("blur", () => {
    const iso = parseDisplayDate(displayEl.value);
    if (displayEl.value && !iso) {
      alert("Use date format DD-MON-YYYY (e.g. 15-MAR-2026).");
      return;
    }
    pickEl.value = iso || "";
    if (iso) displayEl.value = formatDisplayDate(iso);
  });

  pickEl.addEventListener("change", () => {
    displayEl.value = pickEl.value ? formatDisplayDate(pickEl.value) : "";
  });
}

function setDateField(displayId, pickId, isoDate) {
  const displayEl = document.getElementById(displayId);
  const pickEl = document.getElementById(pickId);
  if (!displayEl || !pickEl) return;
  pickEl.value = isoDate || "";
  displayEl.value = isoDate ? formatDisplayDate(isoDate) : "";
}

function readDateField(displayId, pickId) {
  const displayEl = document.getElementById(displayId);
  const pickEl = document.getElementById(pickId);
  const fromDisplay = parseDisplayDate(displayEl?.value);
  if (fromDisplay) return fromDisplay;
  return pickEl?.value || "";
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

function colorEntryForKey(colorKey) {
  return PROJECT_COLORS.find((entry) => entry.key === colorKey) || PROJECT_COLORS[0];
}

function pickNextProjectColor() {
  const used = new Set(state.projects.map((project) => project.colorKey).filter(Boolean));
  const available = PROJECT_COLORS.find((entry) => !used.has(entry.key));
  return available ? available.key : PROJECT_COLORS[0].key;
}

function ensureProjectColors() {
  const used = new Map();
  state.projects.forEach((project) => {
    if (project.colorKey && PROJECT_COLORS.some((entry) => entry.key === project.colorKey)) {
      if (!used.has(project.colorKey)) {
        used.set(project.colorKey, 1);
      } else {
        project.colorKey = "";
      }
    } else {
      project.colorKey = "";
    }
  });
  state.projects.forEach((project) => {
    if (!project.colorKey) {
      const next = PROJECT_COLORS.find((entry) => !used.has(entry.key));
      const key = next ? next.key : pickNextProjectColor();
      project.colorKey = key;
      used.set(key, 1);
    }
  });
}

function projectColor(projectId) {
  const project = state.projects.find((entry) => entry.id === projectId);
  if (project?.colorKey) return colorEntryForKey(project.colorKey).hex;
  return PROJECT_COLORS[0].hex;
}

function projectPillBackground(projectId) {
  const project = state.projects.find((entry) => entry.id === projectId);
  if (project?.colorKey) return colorEntryForKey(project.colorKey).pill;
  return PROJECT_COLORS[0].pill;
}

function applyProjectColor(card, projectId) {
  const color = projectColor(projectId);
  card.style.borderLeft = `4px solid ${color}`;
}

function projectBadgeHtml(projectId) {
  const color = projectColor(projectId);
  const bg = projectPillBackground(projectId);
  return `<span class="project-pill" style="background:${bg};border:1px solid ${color}33;color:#0f172a">${projectNameById(projectId)}</span>`;
}

function reminderUrgencyClass(item) {
  if (item.status === "closed") return "";
  const delta = daysUntil(item.dueDate);
  if (delta !== null && delta < 0) return "reminder-due-today";
  if (delta === 0) return "reminder-due-today";
  if (delta === 1) return "reminder-due-tomorrow";
  return "";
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
    card.innerHTML = `<h4>${row.title}</h4><p class="small">${row.meta}</p>`;
    element.appendChild(card);
  });
}

function setSelectOptions(selectEl, currentValue) {
  selectEl.innerHTML = "";
  if (state.projects.length === 0) {
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "No projects — add one first";
    selectEl.appendChild(empty);
    return;
  }
  state.projects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    selectEl.appendChild(option);
  });
  if (currentValue && state.projects.some((project) => project.id === currentValue)) {
    selectEl.value = currentValue;
  } else if (state.projects.length > 0) {
    selectEl.value = state.projects[0].id;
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

function showProjectForm(mode, project) {
  projectFormPanel.classList.remove("hidden");
  projectFormDirty = false;
  if (mode === "edit" && project) {
    editingProjectId = project.id;
    projectFormTitle.textContent = "Edit Project";
    projectAddBtn.classList.add("hidden");
    projectUpdateBtn.classList.remove("hidden");
    document.getElementById("projectName").value = project.name || "";
    document.getElementById("projectOwner").value = project.owner || "";
    setDateField("projectStartDisplay", "projectStartPick", project.startDate || "");
    setDateField("projectEndDisplay", "projectEndPick", project.endDate || "");
    document.getElementById("projectStatus").value = project.status || "Active";
    document.getElementById("projectNotes").value = project.notes || "";
  } else {
    editingProjectId = "";
    projectFormTitle.textContent = "Add a Project";
    projectAddBtn.classList.remove("hidden");
    projectUpdateBtn.classList.add("hidden");
    document.getElementById("projectName").value = "";
    document.getElementById("projectOwner").value = "";
    setDateField("projectStartDisplay", "projectStartPick", "");
    setDateField("projectEndDisplay", "projectEndPick", "");
    document.getElementById("projectStatus").value = "Active";
    document.getElementById("projectNotes").value = "";
  }
  projectFormPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideProjectForm(force) {
  if (!force && !confirmCancel("Cancel adding/editing this project? Any unsaved changes will be lost.")) {
    return;
  }
  projectFormPanel.classList.add("hidden");
  editingProjectId = "";
  projectFormDirty = false;
}

function saveProjectFromForm(isUpdate) {
  const name = document.getElementById("projectName").value.trim();
  if (!name) {
    alert("Project name is required.");
    return;
  }

  const startDate = readDateField("projectStartDisplay", "projectStartPick");
  const endDate = readDateField("projectEndDisplay", "projectEndPick");
  if (document.getElementById("projectStartDisplay").value && !startDate) return;
  if (document.getElementById("projectEndDisplay").value && !endDate) return;

  const existingById = isUpdate
    ? state.projects.find((project) => project.id === editingProjectId)
    : null;
  const duplicateName = state.projects.find(
    (project) =>
      project.name.toLowerCase() === name.toLowerCase() &&
      project.id !== (existingById?.id || "")
  );
  if (duplicateName) {
    alert("Another project already uses this name.");
    return;
  }

  const payload = {
    id: existingById?.id || uid("project"),
    name,
    owner: document.getElementById("projectOwner").value.trim(),
    startDate,
    endDate,
    status: document.getElementById("projectStatus").value,
    notes: document.getElementById("projectNotes").value.trim(),
    colorKey: existingById?.colorKey || pickNextProjectColor()
  };

  if (existingById) {
    Object.assign(existingById, payload);
  } else {
    state.projects.push(payload);
  }

  projectFormDirty = false;
  hideProjectForm(true);
  renderAll();
}

function renderProjectOptions() {
  const taskProject = taskProjectEl.value;
  const checklistProject = checklistProjectEl.value;
  const reminderProject = reminderProjectEl.value;
  const reminderProjectFilter = reminderProjectFilterEl.value;
  const taskProjectQuickFilter = taskProjectQuickFilterEl.value;
  const meetingProject = meetingProjectEl.value;
  const matrixProject = matrixProjectEl.value;
  const kanbanProject = kanbanProjectFilterEl.value;

  setSelectOptions(taskProjectEl, taskProject);
  setSelectOptions(checklistProjectEl, checklistProject);
  setSelectOptions(reminderProjectEl, reminderProject);
  setSelectOptions(meetingProjectEl, meetingProject);
  setSelectOptions(matrixProjectEl, matrixProject);
  setKanbanFilterOptions(kanbanProject || "all");

  if (reminderProjectFilterEl) {
    reminderProjectFilterEl.innerHTML = "";
    const allProjects = document.createElement("option");
    allProjects.value = "all";
    allProjects.textContent = "All projects";
    reminderProjectFilterEl.appendChild(allProjects);
    state.projects.forEach((project) => {
      const opt = document.createElement("option");
      opt.value = project.id;
      opt.textContent = project.name;
      reminderProjectFilterEl.appendChild(opt);
    });
    reminderProjectFilterEl.value =
      reminderProjectFilter && state.projects.some((p) => p.id === reminderProjectFilter)
        ? reminderProjectFilter
        : "all";
  }

  if (taskProjectQuickFilterEl) {
    taskProjectQuickFilterEl.innerHTML = "";
    const allProjects = document.createElement("option");
    allProjects.value = "all";
    allProjects.textContent = "All projects";
    taskProjectQuickFilterEl.appendChild(allProjects);
    state.projects.forEach((project) => {
      const opt = document.createElement("option");
      opt.value = project.id;
      opt.textContent = project.name;
      taskProjectQuickFilterEl.appendChild(opt);
    });
    taskProjectQuickFilterEl.value =
      taskProjectQuickFilter && state.projects.some((p) => p.id === taskProjectQuickFilter)
        ? taskProjectQuickFilter
        : "all";
  }
}

function renderDashboard() {
  const tasks = state.tasks;
  const reminders = state.reminders;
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
      meta: `${item.owner || item.assignee || "Unassigned"} • ${projectNameById(item.projectId)} • overdue by ${Math.abs(daysUntil(item.dueDate))} day(s)`
    })),
    "Nothing urgent."
  );

  reminderListEl.innerHTML = "";
  const dueReminders = reminders
    .filter((item) => {
      const delta = daysUntil(item.dueDate);
      return item.status !== "closed" && (delta === null || delta <= 1);
    })
    .slice(0, 5);
  if (dueReminders.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No reminders due.";
    reminderListEl.appendChild(empty);
  } else {
    dueReminders.forEach((item) => {
      const card = document.createElement("div");
      card.className = `item ${reminderUrgencyClass(item)}`;
      const delta = daysUntil(item.dueDate);
      const urgency =
        delta === 0 ? " • Due today" : delta === 1 ? " • Due tomorrow" : "";
      card.innerHTML = `<h4>${item.title}</h4><p class="small">${projectNameById(item.projectId)} • ${item.frequency} • ${item.owner || "Unassigned"} • due ${formatDate(item.dueDate)}${urgency}</p>`;
      reminderListEl.appendChild(card);
    });
  }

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
        meta: `${projectNameById(item.projectId)} • due in ${daysUntil(item.dueDate)} day(s) • ${item.dueDate}`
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

  if (filteredProjects.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML =
      state.projects.length === 0
        ? "<p>No projects yet. Click <strong>+ Add Project</strong> to create one.</p>"
        : "<p>No projects match your search or filter.</p>";
    projectListEl.appendChild(empty);
    return;
  }

  filteredProjects.forEach((project) => {
    const card = document.createElement("div");
    card.className = "item project-tile";
    const colorLabel = colorEntryForKey(project.colorKey).label;
    card.innerHTML = `
      ${projectBadgeHtml(project.id)}
      <h4>${escapeHtml(project.name)}</h4>
      <p class="small">Owner: ${escapeHtml(project.owner || "-")}</p>
      <p class="small">Duration: ${formatDate(project.startDate)} to ${formatDate(project.endDate)}</p>
      <p class="small">Status: ${escapeHtml(project.status)} • Color: ${colorLabel}</p>
      <p class="small">Notes: ${escapeHtml(project.notes || "-")}</p>
    `;
    applyProjectColor(card, project.id);

    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        showProjectForm("edit", project);
      })
    );
    controls.appendChild(
      button("Delete", () => {
        if (!confirm(`Delete project "${project.name}" and all related items?`)) return;
        state.projects = state.projects.filter((entry) => entry.id !== project.id);
        state.tasks = state.tasks.filter((entry) => entry.projectId !== project.id);
        state.checklists = state.checklists.filter((entry) => entry.projectId !== project.id);
        state.reminders = state.reminders.filter((entry) => entry.projectId !== project.id);
        state.risks = state.risks.filter((entry) => entry.projectId !== project.id);
        state.dependencies = state.dependencies.filter((entry) => entry.projectId !== project.id);
        state.escalations = state.escalations.filter((entry) => entry.projectId !== project.id);
        state.meetings = state.meetings.filter((entry) => entry.projectId !== project.id);
        hideProjectForm(true);
        renderAll();
      })
    );
    card.appendChild(controls);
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
    `;
    applyProjectColor(card, item.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        editingTaskId = item.id;
        document.getElementById("taskTitle").value = item.title || "";
        document.getElementById("taskOwner").value = item.owner || item.assignee || "";
        document.getElementById("taskDescription").value = item.description || "";
        document.getElementById("taskDueDate").value = item.dueDate || "";
        document.getElementById("taskStatus").value = item.status || "open";
        taskProjectEl.value = item.projectId;
        taskSubmitBtn.textContent = "Update Task";
        renderAll();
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
      <p class="small">Owner: ${item.owner || "-"}</p>
      <p class="small">Due: ${formatDate(item.dueDate)}</p>
      <p class="small">Status: ${item.status}</p>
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
        renderAll();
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
    card.className = `item ${reminderUrgencyClass(item)}`;
    const delta = daysUntil(item.dueDate);
    let urgencyNote = "";
    if (item.status !== "closed" && delta === 0) urgencyNote = " • Due today";
    else if (item.status !== "closed" && delta !== null && delta < 0) urgencyNote = " • Overdue";
    else if (item.status !== "closed" && delta === 1) urgencyNote = " • Due tomorrow";
    card.innerHTML = `
      ${projectBadgeHtml(item.projectId)}
      <h4>${item.title}</h4>
      <p class="small">Owner: ${item.owner || "-"}</p>
      <p class="small">Priority: ${item.priority || "Medium"}</p>
      <p class="small">Frequency: ${item.frequency}</p>
      <p class="small">Next Due: ${formatDate(item.dueDate)}${urgencyNote}</p>
      <p class="small">Status: ${item.status}</p>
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
        document.getElementById("reminderPriority").value = item.priority || "Medium";
        reminderProjectEl.value = item.projectId;
        reminderSubmitBtn.textContent = "Update Reminder";
        renderAll();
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
  const ownerQuery = normalizeText(ownerFilterEl.value);
  const dueDateFilter = taskDateFilterEl.value;
  const taskProjectQuickFilter = taskProjectQuickFilterEl.value || "all";
  const taskStatusQuickFilter = taskStatusQuickFilterEl.value || "all";
  const filteredTasks = state.tasks.filter((item) => {
    const statusFilter = taskStatusFilterEl.value || "all";
    const statusOk =
      (statusFilter === "all" || item.status === statusFilter) &&
      (taskStatusQuickFilter === "all" || item.status === taskStatusQuickFilter);
    const searchOk = matchesSearch(item, taskSearchEl.value, ["title", "owner", "assignee", "description", "status"]);
    const ownerOk = !ownerQuery || normalizeText(item.owner || item.assignee).includes(ownerQuery);
    const dateOk = !dueDateFilter || item.dueDate === dueDateFilter;
    const projectOk =
      item.projectId === taskProjectId &&
      (taskProjectQuickFilter === "all" || item.projectId === taskProjectQuickFilter);
    return projectOk && statusOk && searchOk && ownerOk && dateOk;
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
    const projectFilter = reminderProjectFilterEl.value || "all";
    const projectOk = projectFilter === "all" || item.projectId === projectFilter;
    const priorityFilter = reminderPriorityFilterEl.value || "all";
    const priorityOk = priorityFilter === "all" || (item.priority || "Medium") === priorityFilter;
    const searchOk = matchesSearch(item, reminderSearchEl.value, [
      "title",
      "owner",
      "status",
      "frequency",
      "priority"
    ]);
    const ownerOk = !ownerQuery || normalizeText(item.owner).includes(ownerQuery);
    return statusOk && projectOk && priorityOk && searchOk && ownerOk;
  });
  renderTasksList(filteredTasks);
  renderChecklistList(filteredChecklists);
  renderReminderListEntity(filteredReminders);
}

function matrixTypeLabel(bucket) {
  if (bucket === "dependencies") return "Dependency";
  if (bucket === "escalations") return "Escalation";
  return "Risk";
}

function showMatrixForm(mode, entry, bucket) {
  matrixFormPanel.classList.remove("hidden");
  matrixFormDirty = false;
  if (mode === "edit" && entry) {
    editingMatrixId = entry.id;
    editingMatrixBucket = bucket;
    matrixFormTitle.textContent = "Edit Entry";
    matrixAddBtn.classList.add("hidden");
    matrixUpdateBtn.classList.remove("hidden");
    matrixProjectEl.value = entry.projectId;
    document.getElementById("matrixType").value = bucket;
    document.getElementById("matrixTitle").value = entry.title || "";
    document.getElementById("matrixSeverity").value = entry.severity || "Low";
    document.getElementById("matrixOwner").value = entry.owner || "";
    document.getElementById("matrixTargetDate").value = entry.targetDate || "";
    document.getElementById("matrixMitigation").value = entry.mitigation || "";
  } else {
    editingMatrixId = "";
    editingMatrixBucket = "";
    matrixFormTitle.textContent = "Add Entry";
    matrixAddBtn.classList.remove("hidden");
    matrixUpdateBtn.classList.add("hidden");
    const prevProject = matrixProjectEl.value;
    matrixForm.reset();
    if (state.projects.length > 0) {
      matrixProjectEl.value =
        prevProject && state.projects.some((p) => p.id === prevProject)
          ? prevProject
          : state.projects[0].id;
    }
  }
  matrixFormPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideMatrixForm(force) {
  if (!force && !confirmCancel("Cancel this matrix entry? Any unsaved changes will be lost.")) {
    return;
  }
  matrixFormPanel.classList.add("hidden");
  editingMatrixId = "";
  editingMatrixBucket = "";
  matrixFormDirty = false;
}

function saveMatrixFromForm(isUpdate) {
  const projectId = matrixProjectEl.value;
  if (!projectId) {
    alert("Select a project first.");
    return;
  }
  const title = document.getElementById("matrixTitle").value.trim();
  if (!title) {
    alert("Title is required.");
    return;
  }

  const newBucket = document.getElementById("matrixType").value;
  const payload = {
    id: editingMatrixId || uid("matrix"),
    projectId,
    type: newBucket,
    title,
    severity: document.getElementById("matrixSeverity").value,
    owner: document.getElementById("matrixOwner").value.trim(),
    targetDate: document.getElementById("matrixTargetDate").value,
    mitigation: document.getElementById("matrixMitigation").value.trim()
  };

  if (isUpdate && editingMatrixId && editingMatrixBucket) {
    state[editingMatrixBucket] = state[editingMatrixBucket].filter((item) => item.id !== editingMatrixId);
    state[newBucket].push(payload);
  } else {
    state[newBucket].push(payload);
  }

  matrixFormDirty = false;
  hideMatrixForm(true);
  renderAll();
}

function renderMatrixList(list, element, bucket) {
  element.innerHTML = "";
  const projectId = matrixProjectEl.value;
  const filtered = list.filter((entry) => {
    const severityFilter = riskSeverityFilterEl.value || "all";
    const severityOk = severityFilter === "all" || entry.severity === severityFilter;
    const searchOk = matchesSearch(entry, riskSearchEl.value, [
      "title",
      "severity",
      "owner",
      "mitigation"
    ]);
    const projectOk = !projectId || entry.projectId === projectId;
    return projectOk && severityOk && searchOk;
  });
  filtered.forEach((entry) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(entry.projectId)}
      <h4>${escapeHtml(entry.title)}</h4>
      <p class="small">Type: ${matrixTypeLabel(bucket)}</p>
      <p class="small">Severity: ${escapeHtml(entry.severity)}</p>
      <p class="small">Owner: ${escapeHtml(entry.owner || "-")}</p>
      <p class="small">Target: ${formatDate(entry.targetDate)}</p>
      <p class="small">Action: ${escapeHtml(entry.mitigation || "-")}</p>
    `;
    applyProjectColor(card, entry.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        showMatrixForm("edit", entry, bucket);
      })
    );
    controls.appendChild(
      button("Delete", () => {
        if (!confirm("Delete this entry?")) return;
        state[bucket] = state[bucket].filter((item) => item.id !== entry.id);
        renderAll();
      })
    );
    card.appendChild(controls);
    element.appendChild(card);
  });
  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No entries.";
    element.appendChild(empty);
  }
}

function showMeetingForm(mode, meeting) {
  meetingFormPanel.classList.remove("hidden");
  meetingFormDirty = false;
  momAiResultEl.classList.add("hidden");
  if (mode === "edit" && meeting) {
    editingMeetingId = meeting.id;
    meetingFormTitle.textContent = "Edit Meeting Minutes";
    meetingSaveBtn.textContent = "Update Minutes";
    meetingProjectEl.value = meeting.projectId;
    document.getElementById("meetingTitle").value = meeting.title || "";
    document.getElementById("meetingDate").value = meeting.date || "";
    document.getElementById("meetingParticipants").value = meeting.participants || "";
    document.getElementById("meetingFacilitator").value = meeting.facilitator || "";
    document.getElementById("meetingRawNotes").value = meeting.rawNotes || "";
    document.getElementById("meetingAgenda").value = meeting.agenda || "";
    document.getElementById("meetingNotes").value = meeting.notes || "";
    document.getElementById("meetingActions").value = meeting.actionItems || "";
  } else {
    editingMeetingId = "";
    meetingFormTitle.textContent = "New Meeting Minutes";
    meetingSaveBtn.textContent = "Save Minutes";
    const prevMeetingProject = meetingProjectEl.value;
    meetingForm.reset();
    if (state.projects.length > 0) {
      meetingProjectEl.value =
        prevMeetingProject && state.projects.some((p) => p.id === prevMeetingProject)
          ? prevMeetingProject
          : state.projects[0].id;
    }
    document.getElementById("meetingDate").value = new Date().toISOString().slice(0, 10);
  }
  meetingFormPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideMeetingForm(force) {
  if (!force && !confirmCancel("Cancel meeting minutes? Any unsaved changes will be lost.")) {
    return;
  }
  meetingFormPanel.classList.add("hidden");
  editingMeetingId = "";
  meetingFormDirty = false;
  meetingSaveResultEl.textContent = "";
}

async function saveMeetingFromForm() {
  const projectId = meetingProjectEl.value;
  if (!projectId) {
    alert("Select a project first.");
    return;
  }
  const title = document.getElementById("meetingTitle").value.trim();
  if (!title) {
    alert("Meeting title is required.");
    return;
  }

  const date = document.getElementById("meetingDate").value;

  const existing = editingMeetingId
    ? state.meetings.find((item) => item.id === editingMeetingId)
    : null;

  const meeting = {
    id: existing?.id || uid("meeting"),
    projectId,
    title,
    date,
    participants: document.getElementById("meetingParticipants").value.trim(),
    facilitator: document.getElementById("meetingFacilitator").value.trim(),
    rawNotes: document.getElementById("meetingRawNotes").value.trim(),
    agenda: document.getElementById("meetingAgenda").value.trim(),
    notes: document.getElementById("meetingNotes").value.trim(),
    actionItems: document.getElementById("meetingActions").value.trim(),
    filePath: existing?.filePath || "",
    updatedAt: new Date().toISOString()
  };

  const apiPayload = {
    title: meeting.title,
    date: meeting.date ? formatDisplayDate(meeting.date) : "",
    participants: meeting.participants,
    agenda: meeting.agenda,
    notes: meeting.notes,
    actionItems: meeting.actionItems,
    projectName: projectNameById(projectId),
    filePath: meeting.filePath
  };

  try {
    const response = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(apiPayload)
    });
    const result = await response.json();
    if (result.filePath) meeting.filePath = result.filePath;
    meetingSaveResultEl.textContent = result.filePath
      ? `Saved: ${result.filePath}`
      : "Saved in app.";
  } catch (error) {
    meetingSaveResultEl.textContent = "Saved in app (repo file not written).";
  }

  if (existing) {
    Object.assign(existing, meeting);
  } else {
    state.meetings.unshift(meeting);
  }

  meetingFormDirty = false;
  hideMeetingForm(true);
  renderAll();
}

function renderMeetings() {
  meetingListEl.innerHTML = "";
  const sorted = state.meetings.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  if (sorted.length === 0) {
    meetingListEl.innerHTML = `
      <div class="empty-state">
        <p>No meeting minutes yet.</p>
        <button type="button" class="primary" id="emptyAddMeetingBtn">+ Add meeting minutes</button>
      </div>
    `;
    document.getElementById("emptyAddMeetingBtn")?.addEventListener("click", () => {
      showMeetingForm("add");
    });
    return;
  }

  sorted.forEach((meeting) => {
    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      ${projectBadgeHtml(meeting.projectId)}
      <h4>${escapeHtml(meeting.title)}</h4>
      <p class="small">Date: ${formatDate(meeting.date)}</p>
      <p class="small">Participants: ${escapeHtml(meeting.participants || "-")}</p>
      <p class="small">${escapeHtml((meeting.agenda || "").slice(0, 120))}${(meeting.agenda || "").length > 120 ? "…" : ""}</p>
      ${meeting.filePath ? `<p class="small muted">File: ${escapeHtml(meeting.filePath)}</p>` : ""}
    `;
    applyProjectColor(card, meeting.projectId);
    const controls = document.createElement("div");
    controls.className = "top-actions";
    controls.appendChild(
      button("Edit", () => {
        showMeetingForm("edit", meeting);
      })
    );
    controls.appendChild(
      button("Delete", () => {
        if (!confirm("Delete these meeting minutes?")) return;
        state.meetings = state.meetings.filter((item) => item.id !== meeting.id);
        renderMeetings();
      })
    );
    card.appendChild(controls);
    meetingListEl.appendChild(card);
  });
}

function renderAll() {
  ensureProjectColors();
  renderProjectOptions();
  renderProjects();
  renderTasksSegment();
  renderKanbanBoard();
  renderMatrixList(state.risks, riskListEl, "risks");
  renderMatrixList(state.dependencies, dependencyListEl, "dependencies");
  renderMatrixList(state.escalations, escalationListEl, "escalations");
  renderMeetings();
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
  state.tasks = state.tasks.map((task) => ({
    ...task,
    owner: task.owner || task.assignee || "",
    description: task.description || ""
  }));
  state.checklists = state.checklists || [];
  state.reminders = state.reminders || [];
  state.reminders = state.reminders.map((reminder) => ({
    ...reminder,
    priority: reminder.priority || "Medium"
  }));
  state.risks = state.risks || [];
  state.dependencies = state.dependencies || [];
  state.escalations = state.escalations || [];
  state.meetings = state.meetings || [];
  ensureProjectColors();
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

function setAutosaveStatus(text, tone) {
  if (!autosaveStatusEl) return;
  autosaveStatusEl.textContent = text;
  autosaveStatusEl.classList.remove("saving", "saved", "error");
  if (tone) autosaveStatusEl.classList.add(tone);
}

async function autoSaveIfChanged() {
  const snapshot = JSON.stringify(state);
  if (snapshot === lastSavedSnapshot || autosaveInFlight) return;

  autosaveInFlight = true;
  setAutosaveStatus("Saving…", "saving");
  try {
    await saveState();
    setAutosaveStatus("Auto-saved", "saved");
    window.setTimeout(() => setAutosaveStatus("Auto-save on", ""), 2000);
  } catch (error) {
    setAutosaveStatus("Save failed", "error");
  } finally {
    autosaveInFlight = false;
  }
}

async function refreshAiStatus() {
  try {
    const response = await fetch("/api/ai/status");
    const status = await response.json();
    aiConfigured = Boolean(status.configured);
    const hint =
      aiConfigured
        ? `AI ready (${status.provider}, ${status.model}).`
        : "AI off — set ANTHROPIC_API_KEY on the server (Render → Environment).";
    if (standupAiHintEl) standupAiHintEl.textContent = hint;
    if (momAiHintEl) momAiHintEl.textContent = hint;
  } catch (error) {
    aiConfigured = false;
    const hint = "Could not reach AI status endpoint.";
    if (standupAiHintEl) standupAiHintEl.textContent = hint;
    if (momAiHintEl) momAiHintEl.textContent = hint;
  }
  if (generateStandupBtn) generateStandupBtn.disabled = !aiConfigured;
  if (generateMomBtn) generateMomBtn.disabled = !aiConfigured;
}

async function generateStandupDigest() {
  if (!aiConfigured) {
    alert("AI is not configured on the server. Add ANTHROPIC_API_KEY in Render Environment.");
    return;
  }
  generateStandupBtn.disabled = true;
  generateStandupBtn.textContent = "Generating…";
  standupResultEl.classList.add("hidden");
  try {
    const response = await fetch("/api/ai/standup", { method: "POST" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Standup generation failed.");
    standupResultEl.innerHTML = `<div class="ai-result-label">Standup digest</div>${escapeHtml(result.digest)}`;
    standupResultEl.classList.remove("hidden");
  } catch (error) {
    alert(error.message || "Standup generation failed.");
  } finally {
    generateStandupBtn.disabled = !aiConfigured;
    generateStandupBtn.textContent = "✦ Generate standup";
  }
}

async function generateMomWithAi() {
  if (!aiConfigured) {
    alert("AI is not configured on the server. Add ANTHROPIC_API_KEY in Render Environment.");
    return;
  }
  const rawNotes = document.getElementById("meetingRawNotes").value.trim();
  if (!rawNotes) {
    alert("Paste raw meeting notes first.");
    return;
  }
  const projectId = meetingProjectEl.value;
  generateMomBtn.disabled = true;
  generateMomBtn.textContent = "Generating…";
  momAiResultEl.classList.add("hidden");
  try {
    const response = await fetch("/api/ai/mom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: document.getElementById("meetingTitle").value.trim(),
        projectName: projectNameById(projectId),
        date: document.getElementById("meetingDate").value
          ? formatDisplayDate(document.getElementById("meetingDate").value)
          : "",
        participants: document.getElementById("meetingParticipants").value.trim(),
        facilitator: document.getElementById("meetingFacilitator").value.trim(),
        rawNotes
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "MOM generation failed.");
    document.getElementById("meetingAgenda").value = result.agenda || "";
    document.getElementById("meetingNotes").value = result.discussionNotes || "";
    document.getElementById("meetingActions").value = result.actionItems || "";
    meetingFormDirty = true;
    momAiResultEl.innerHTML =
      '<div class="ai-result-label">Generated — review fields below, then Save Minutes</div>' +
      `Agenda, discussion, and action items were filled in.`;
    momAiResultEl.classList.remove("hidden");
  } catch (error) {
    alert(error.message || "MOM generation failed.");
  } finally {
    generateMomBtn.disabled = !aiConfigured;
    generateMomBtn.textContent = "✦ Generate MOM with AI";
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

function normalizeImportedState(raw) {
  const imported = raw?.state && typeof raw.state === "object" ? raw.state : raw;
  if (!imported || typeof imported !== "object") return null;
  if (!Array.isArray(imported.projects) && !Array.isArray(imported.tasks)) {
    return null;
  }
  return {
    projects: Array.isArray(imported.projects) ? imported.projects : [],
    tasks: Array.isArray(imported.tasks) ? imported.tasks : [],
    checklists: Array.isArray(imported.checklists) ? imported.checklists : [],
    reminders: Array.isArray(imported.reminders) ? imported.reminders : [],
    risks: Array.isArray(imported.risks) ? imported.risks : [],
    dependencies: Array.isArray(imported.dependencies) ? imported.dependencies : [],
    escalations: Array.isArray(imported.escalations) ? imported.escalations : [],
    meetings: Array.isArray(imported.meetings) ? imported.meetings : []
  };
}

async function importAsJson(file) {
  const text = await file.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    alert("Invalid JSON file. Use a backup created with Export JSON.");
    return;
  }

  const normalized = normalizeImportedState(parsed);
  if (!normalized) {
    alert("This file does not look like a PM Hub backup. Export JSON from the app and try again.");
    return;
  }

  const summary = [
    `${normalized.projects.length} project(s)`,
    `${normalized.tasks.length} task(s)`,
    `${normalized.checklists.length} checklist item(s)`,
    `${normalized.reminders.length} reminder(s)`,
    `${normalized.meetings.length} meeting(s)`,
    `${normalized.risks.length + normalized.dependencies.length + normalized.escalations.length} matrix entry(ies)`
  ].join("\n• ");

  if (
    !confirm(
      `Import this backup? It will replace all data currently on this server.\n\n• ${summary}\n\nContinue?`
    )
  ) {
    return;
  }

  Object.assign(state, normalized);
  ensureProjectColors();
  await saveState();
  renderAll();
  setAutosaveStatus("Import complete", "saved");
  window.setTimeout(() => setAutosaveStatus("Auto-save on", ""), 2500);
  alert("Data imported successfully.");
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
      item.owner || item.assignee || "",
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
  state.meetings.forEach((item) => {
    rows.push([
      "Meeting",
      projectNameById(item.projectId),
      item.title,
      item.participants || "",
      "",
      item.date || "",
      "",
      "",
      item.agenda || ""
    ]);
  });

  const fileName = `pm-hub-export-${new Date().toISOString().slice(0, 10)}.csv`;
  triggerDownload(fileName, rowsToCsv(rows), "text/csv;charset=utf-8;");
}

showAddProjectBtn.addEventListener("click", () => showProjectForm("add"));
projectAddBtn.addEventListener("click", () => saveProjectFromForm(false));
projectUpdateBtn.addEventListener("click", () => saveProjectFromForm(true));
projectCancelBtn.addEventListener("click", () => hideProjectForm(false));
projectForm.addEventListener("input", () => {
  projectFormDirty = true;
});

showAddMatrixBtn.addEventListener("click", () => showMatrixForm("add"));
matrixAddBtn.addEventListener("click", () => saveMatrixFromForm(false));
matrixUpdateBtn.addEventListener("click", () => saveMatrixFromForm(true));
matrixCancelBtn.addEventListener("click", () => hideMatrixForm(false));
matrixForm.addEventListener("input", () => {
  matrixFormDirty = true;
});
matrixForm.addEventListener("change", () => {
  matrixFormDirty = true;
});

showAddMeetingBtn.addEventListener("click", () => showMeetingForm("add"));
meetingSaveBtn.addEventListener("click", () => saveMeetingFromForm());
meetingCancelBtn.addEventListener("click", () => hideMeetingForm(false));
meetingForm.addEventListener("input", () => {
  meetingFormDirty = true;
});
meetingForm.addEventListener("change", () => {
  meetingFormDirty = true;
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const projectId = taskProjectEl.value;
  if (!projectId) return;
  const payload = {
    id: editingTaskId || uid("task"),
    projectId,
    title: document.getElementById("taskTitle").value.trim(),
    owner: document.getElementById("taskOwner").value.trim(),
    description: document.getElementById("taskDescription").value.trim(),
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
    priority: document.getElementById("reminderPriority").value || "Medium",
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

taskProjectEl.addEventListener("change", renderTasksSegment);
checklistProjectEl.addEventListener("change", renderTasksSegment);
reminderProjectEl.addEventListener("change", renderTasksSegment);
kanbanProjectFilterEl.addEventListener("change", renderKanbanBoard);
matrixProjectEl.addEventListener("change", () => {
  renderMatrixList(state.risks, riskListEl, "risks");
  renderMatrixList(state.dependencies, dependencyListEl, "dependencies");
  renderMatrixList(state.escalations, escalationListEl, "escalations");
});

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
    viewTitleEl.textContent = item.textContent.trim() || "Dashboard";
    if (viewSubtitleEl) {
      viewSubtitleEl.textContent = VIEW_SUBTITLES[targetId] || "";
    }
  });
});

refreshBtn.addEventListener("click", loadState);
importJsonBtn.addEventListener("click", () => importJsonFile.click());
importJsonFile.addEventListener("change", async () => {
  const file = importJsonFile.files?.[0];
  importJsonFile.value = "";
  if (!file) return;
  await importAsJson(file);
});
exportJsonBtn.addEventListener("click", exportAsJson);
exportCsvBtn.addEventListener("click", exportAsCsv);
generateStandupBtn.addEventListener("click", generateStandupDigest);
generateMomBtn.addEventListener("click", generateMomWithAi);

[projectSearchEl, projectStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderProjects);
  el.addEventListener("change", renderProjects);
});
[taskSearchEl, taskStatusFilterEl].forEach((el) => {
  el.addEventListener("input", renderTasksSegment);
  el.addEventListener("change", renderTasksSegment);
});
[
  ownerFilterEl,
  taskDateFilterEl,
  taskProjectQuickFilterEl,
  taskStatusQuickFilterEl,
  reminderProjectFilterEl,
  reminderPriorityFilterEl
].forEach((el) => {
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
[riskSearchEl, riskSeverityFilterEl].forEach((el) => {
  el.addEventListener("input", () => {
    renderMatrixList(state.risks, riskListEl, "risks");
    renderMatrixList(state.dependencies, dependencyListEl, "dependencies");
    renderMatrixList(state.escalations, escalationListEl, "escalations");
  });
  el.addEventListener("change", () => {
    renderMatrixList(state.risks, riskListEl, "risks");
    renderMatrixList(state.dependencies, dependencyListEl, "dependencies");
    renderMatrixList(state.escalations, escalationListEl, "escalations");
  });
});

bindDateField("projectStartDisplay", "projectStartPick");
bindDateField("projectEndDisplay", "projectEndPick");

todayLabelEl.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "short",
  year: "numeric",
  month: "short",
  day: "numeric"
});

loadState().then(() => refreshAiStatus());
