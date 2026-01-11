const STORAGE_KEY = "todo-atlas-items";

const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const template = document.getElementById("todoItemTemplate");
const clearDone = document.getElementById("clearDone");
const activeCount = document.getElementById("activeCount");
const doneCount = document.getElementById("doneCount");
const chips = Array.from(document.querySelectorAll(".chip"));

let filter = "all";
let items = loadItems();

function loadItems() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function createItem(title) {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };
}

function formatDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ja-JP", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function setFilter(next) {
  filter = next;
  chips.forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.filter === filter);
  });
  render();
}

function getFilteredItems() {
  if (filter === "active") return items.filter((item) => !item.done);
  if (filter === "done") return items.filter((item) => item.done);
  return items;
}

function updateCounts() {
  const active = items.filter((item) => !item.done).length;
  const done = items.filter((item) => item.done).length;
  activeCount.textContent = String(active);
  doneCount.textContent = String(done);
}

function render() {
  list.innerHTML = "";
  const filtered = getFilteredItems();
  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "card";
    empty.textContent = filter === "done" ? "まだ完了した項目はありません。" : "まずは1つ追加してみよう。";
    list.appendChild(empty);
  } else {
    filtered.forEach((item) => {
      const node = template.content.firstElementChild.cloneNode(true);
      node.dataset.id = item.id;
      node.classList.toggle("done", item.done);
      node.querySelector(".title").textContent = item.title;
      node.querySelector(".meta").textContent = formatDate(item.createdAt);
      list.appendChild(node);
    });
  }
  updateCounts();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  items = [createItem(value), ...items];
  saveItems();
  input.value = "";
  render();
});

list.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (!card || !card.dataset.id) return;
  const id = card.dataset.id;
  if (event.target.classList.contains("check")) {
    items = items.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    saveItems();
    render();
  }
  if (event.target.classList.contains("remove")) {
    items = items.filter((item) => item.id !== id);
    saveItems();
    render();
  }
});

clearDone.addEventListener("click", () => {
  items = items.filter((item) => !item.done);
  saveItems();
  render();
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => setFilter(chip.dataset.filter));
});

render();
