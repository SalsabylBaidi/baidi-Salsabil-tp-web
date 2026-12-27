"use strict";

const STORAGE_KEY = "taskflow-tasks";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const remainingCount = document.querySelector("#remaining-count");
const remainingLabel = document.querySelector("#remaining-label");
const formMessage = document.querySelector("#form-message");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyDescription = document.querySelector("#empty-description");
const filterButtons = document.querySelectorAll(".filter-button");
const clearCompletedButton = document.querySelector("#clear-completed");

let tasks = loadTasks();
let currentFilter = "all";

/** Charge les tâches conservées dans le navigateur. */
function loadTasks() {
  try {
    const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(storedTasks) ? storedTasks : [];
  } catch (error) {
    console.error("Lecture du stockage impossible :", error);
    return [];
  }
}

/** Enregistre les tâches après chaque modification. */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function updateRemainingCount() {
  const count = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = count;
  remainingLabel.textContent = count > 1 ? "tâches restantes" : "tâche restante";
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

/** Crée les éléments de tâche en utilisant textContent pour éviter l'injection HTML. */
function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = "task-item";
  if (task.completed) item.classList.add("is-completed");

  const checkbox = document.createElement("input");
  checkbox.className = "task-checkbox";
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Marquer « ${task.text} » comme terminée`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editButton = document.createElement("button");
  editButton.className = "icon-button";
  editButton.type = "button";
  editButton.textContent = "✎";
  editButton.title = "Modifier";
  editButton.setAttribute("aria-label", `Modifier la tâche : ${task.text}`);
  editButton.addEventListener("click", () => editTask(task.id));

  const deleteButton = document.createElement("button");
  deleteButton.className = "icon-button delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.title = "Supprimer";
  deleteButton.setAttribute("aria-label", `Supprimer la tâche : ${task.text}`);
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  actions.append(editButton, deleteButton);
  item.append(checkbox, text, actions);
  return item;
}

function renderTasks() {
  taskList.replaceChildren();
  const visibleTasks = getVisibleTasks();
  visibleTasks.forEach((task) => taskList.append(createTaskElement(task)));
  emptyState.hidden = visibleTasks.length > 0;

  if (visibleTasks.length === 0) {
    if (tasks.length === 0) {
      emptyTitle.textContent = "Votre liste est toute propre !";
      emptyDescription.textContent = "Ajoutez votre première tâche pour commencer.";
    } else if (currentFilter === "active") {
      emptyTitle.textContent = "Aucune tâche active";
      emptyDescription.textContent = "Toutes vos tâches sont terminées. Bravo !";
    } else if (currentFilter === "completed") {
      emptyTitle.textContent = "Aucune tâche terminée";
      emptyDescription.textContent = "Les tâches terminées apparaîtront ici.";
    }
  }
  updateRemainingCount();
}

function addTask(value) {
  const text = value.trim();
  if (!text) {
    formMessage.textContent = "Veuillez saisir une tâche avant de l'ajouter.";
    taskInput.focus();
    return;
  }
  tasks.push({ id: createTaskId(), text, completed: false });
  saveTasks();
  renderTasks();
  formMessage.textContent = "";
  taskInput.value = "";
  taskInput.focus();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) => task.id === taskId ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

function editTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;
  const newText = window.prompt("Modifier votre tâche :", task.text);
  if (newText === null) return;
  if (!newText.trim()) {
    window.alert("Le texte d'une tâche ne peut pas être vide.");
    return;
  }
  tasks = tasks.map((item) => item.id === taskId ? { ...item, text: newText.trim() } : item);
  saveTasks();
  renderTasks();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});
taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) formMessage.textContent = "";
});
filterButtons.forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.filter)));
clearCompletedButton.addEventListener("click", clearCompletedTasks);

renderTasks();
