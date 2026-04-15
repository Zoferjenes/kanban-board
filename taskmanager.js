let tasks = [];
let currentColumn = "todo";
let editId = null;
let taskIdCounter = 1;

// ---------------- MODAL ----------------
function openModal(column) {
  currentColumn = column;
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");

  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDesc").value = "";
  document.getElementById("taskDate").value = "";
  document.getElementById("taskPriority").value = "low";

  editId = null;
}

// ---------------- CREATE CARD ----------------
function createTaskCard(task) {
  const li = document.createElement("li");
  li.classList.add("task-card", task.priority);
  li.setAttribute("data-id", task.id);

  const title = document.createElement("span");
  title.textContent = task.title;

  // inline edit title
  title.addEventListener("dblclick", () => {
    const input = document.createElement("input");
    input.value = task.title;

    const save = () => {
      task.title = input.value;
      title.textContent = input.value;
      li.replaceChild(title, input);
    };

    input.addEventListener("blur", save);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") input.blur();
    });

    li.replaceChild(input, title);
    input.focus();
  });

  const desc = document.createElement("p");
  desc.textContent = task.description;

  const date = document.createElement("small");
  date.textContent = task.date;

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.setAttribute("data-action", "edit");
  editBtn.setAttribute("data-id", task.id);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("data-action", "delete");
  deleteBtn.setAttribute("data-id", task.id);

  li.append(title, desc, date, editBtn, deleteBtn);

  return li;
}

// ---------------- ADD ----------------
function addTask(columnId, task) {
  const list = document.getElementById(columnId + "List");
  list.appendChild(createTaskCard(task));
  updateCounter();
}

// ---------------- SAVE ----------------
function saveTask() {
  const title = document.getElementById("taskTitle").value;
  const desc = document.getElementById("taskDesc").value;
  const priority = document.getElementById("taskPriority").value;
  const date = document.getElementById("taskDate").value;

  if (editId !== null) {
    updateTask(editId, { title, description: desc, priority, date });
  } else {
    const task = {
      id: taskIdCounter++,
      title,
      description: desc,
      priority,
      date,
      column: currentColumn
    };

    tasks.push(task);
    addTask(currentColumn, task);
  }

  closeModal(); // ✅ always closes now
}

// ---------------- DELETE ----------------
function deleteTask(id) {
  const card = document.querySelector(`[data-id='${id}']`);
  if (!card) return;

  card.classList.add("fade-out");

  setTimeout(() => {
    card.remove();
    tasks = tasks.filter(t => t.id !== id);
    updateCounter();
  }, 300);
}

// ---------------- EDIT ----------------
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  editId = id;

  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDesc").value = task.description;
  document.getElementById("taskPriority").value = task.priority;
  document.getElementById("taskDate").value = task.date;

  openModal(task.column);
}

// ---------------- UPDATE ----------------
function updateTask(id, data) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  Object.assign(task, data);

  const old = document.querySelector(`[data-id='${id}']`);
  if (old) old.remove();

  addTask(task.column, task);
}

// ---------------- EVENT DELEGATION ----------------
document.querySelectorAll("ul").forEach(list => {
  list.addEventListener("click", (e) => {
    const action = e.target.getAttribute("data-action");
    const id = parseInt(e.target.getAttribute("data-id"));

    if (!action) return;

    if (action === "delete") deleteTask(id);
    if (action === "edit") editTask(id);
  });
});

// ---------------- FILTER ----------------
document.getElementById("priorityFilter").addEventListener("change", function () {
  const value = this.value;

  document.querySelectorAll(".task-card").forEach(card => {
    card.classList.toggle(
      "hidden",
      value !== "all" && !card.classList.contains(value)
    );
  });
});

// ---------------- CLEAR DONE ----------------
function clearDone() {
  const list = document.getElementById("doneList");
  const cards = [...list.children];

  cards.forEach((card, i) => {
    setTimeout(() => {
      card.classList.add("fade-out");
      setTimeout(() => card.remove(), 300);
    }, i * 100);
  });

  tasks = tasks.filter(t => t.column !== "done");
  updateCounter();
}

// ---------------- COUNTER ----------------
function updateCounter() {
  document.getElementById("taskCount").textContent = tasks.length;
}