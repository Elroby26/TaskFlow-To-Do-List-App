const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const totalCountEl = document.getElementById("totalCount");
const completedCountEl = document.getElementById("completedCount");
const remainingCountEl = document.getElementById("remainingCount");
const errorMessage = document.getElementById("errorMessage");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = [];
let activeFilter = "all";

const STORAGE_KEY = "taskflow-tasks";

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const storedTasks = localStorage.getItem(STORAGE_KEY);
  tasks = storedTasks ? JSON.parse(storedTasks) : [];
}

function createTaskHtml(task) {
  const taskItem = document.createElement("li");
  taskItem.className = "task-item";
  if (task.completed) taskItem.classList.add("completed");
  taskItem.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute(
    "aria-label",
    `Mark ${task.text} as ${task.completed ? "active" : "completed"}`,
  );

  const content = document.createElement("div");
  content.className = "task-content";

  const label = document.createElement("span");
  label.className = "task-label";
  label.textContent = task.text;
  if (task.completed) label.classList.add("completed-text");

  const meta = document.createElement("span");
  meta.className = "task-meta";
  meta.textContent = `Added ${new Date(task.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}`;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "icon-btn";
  toggleButton.textContent = task.completed ? "↩️" : "✅";
  toggleButton.title = task.completed ? "Mark as active" : "Mark as completed";
  toggleButton.setAttribute("aria-label", toggleButton.title);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "icon-btn";
  deleteButton.textContent = "🗑";
  deleteButton.title = "Delete task";
  deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

  actions.append(toggleButton, deleteButton);
  content.append(label, meta);
  taskItem.append(checkbox, content, actions);

  checkbox.addEventListener("change", () => toggleTaskCompletion(task.id));
  toggleButton.addEventListener("click", () => toggleTaskCompletion(task.id));
  deleteButton.addEventListener("click", () => removeTask(task.id, taskItem));

  return taskItem;
}

function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = total - completed;

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  remainingCountEl.textContent = remaining;
}

function applyFilter(task) {
  if (activeFilter === "active") return !task.completed;
  if (activeFilter === "completed") return task.completed;
  return true;
}

function renderTasks() {
  taskList.innerHTML = "";
  const filteredTasks = tasks.filter(applyFilter);

  if (filteredTasks.length === 0) {
    emptyState.classList.add("show");
  } else {
    emptyState.classList.remove("show");
    filteredTasks.forEach((task) => {
      taskList.append(createTaskHtml(task));
    });
  }
  updateStatistics();
}

function addTask(text) {
  const trimmedText = text.trim();
  if (!trimmedText) {
    errorMessage.textContent = "Please enter a task before adding.";
    return;
  }

  const newTask = {
    id: `task-${Date.now()}`,
    text: trimmedText,
    completed: false,
    createdAt: Date.now(),
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  taskInput.value = "";
  taskInput.focus();
  errorMessage.textContent = "";
}

function toggleTaskCompletion(taskId) {
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function removeTask(taskId, element) {
  element.classList.add("fade-out");
  element.addEventListener(
    "animationend",
    () => {
      tasks = tasks.filter((task) => task.id !== taskId);
      saveTasks();
      renderTasks();
    },
    { once: true },
  );
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

function deleteAllTasks() {
  if (tasks.length === 0) return;
  const confirmed = window.confirm(
    "Delete all tasks? This action cannot be undone.",
  );
  if (!confirmed) return;
  tasks = [];
  saveTasks();
  renderTasks();
}

function setFilter(filter) {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

taskInput.addEventListener("input", () => {
  if (errorMessage.textContent) {
    errorMessage.textContent = "";
  }
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);
deleteAllBtn.addEventListener("click", deleteAllTasks);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

window.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  renderTasks();
});
