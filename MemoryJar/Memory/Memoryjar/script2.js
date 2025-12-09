// --- tiny OOP core -------------------------------------------------

class Memory {
  constructor(text) {
    this.id = Date.now().toString(36) + Math.random().toString(16).slice(2);
    this.text = text;
    this.createdAt = new Date().toISOString();
  }
}

class MemoryJar {
  constructor(storageKey = "memory-jar-data") {
    this.storageKey = storageKey;
    this.memories = [];
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.memories = parsed;
      }
    } catch (err) {
      console.error("Failed to load memories", err);
    }
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.memories));
    } catch (err) {
      console.error("Failed to save memories", err);
    }
  }

  addMemory(text) {
    const mem = new Memory(text);
    this.memories.push(mem);
    this.save();
    return mem;
  }

  getRandom() {
    if (this.memories.length === 0) return null;
    const idx = Math.floor(Math.random() * this.memories.length);
    return this.memories[idx];
  }

  count() {
    return this.memories.length;
  }
}

// --- UI wiring -----------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  const jar = new MemoryJar();
  jar.load();

  const todayLabel = document.getElementById("today-label");
  const memoryForm = document.getElementById("memory-form");
  const memoryInput = document.getElementById("memory-input");
  const charCount = document.getElementById("char-count");
  const memoryList = document.getElementById("memory-list");
  const memoryCount = document.getElementById("memory-count");
  const pickBtn = document.getElementById("pick-memory");
  const modal = document.getElementById("memory-modal");
  const modalText = document.getElementById("modal-text");
  const modalDate = document.getElementById("modal-date");
  const closeModalBtn = document.getElementById("close-modal");

  // today label
  const now = new Date();
  todayLabel.textContent = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // initial render
  renderMemories();

  // live char count
  const MAX = 140;
  charCount.textContent = MAX;

  memoryInput.addEventListener("input", () => {
    const left = MAX - memoryInput.value.length;
    charCount.textContent = left >= 0 ? left : 0;
  });

  // add memory
  memoryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = memoryInput.value.trim();
    if (!text) return;
    jar.addMemory(text);
    memoryInput.value = "";
    charCount.textContent = MAX;
    renderMemories();
  });

  // pick random memory
  pickBtn.addEventListener("click", () => {
    const mem = jar.getRandom();
    if (!mem) {
      alert("Your jar is empty. Add one tiny happy thing first ✨");
      return;
    }
    modalText.textContent = mem.text;
    modalDate.textContent =
      "Saved on " +
      new Date(mem.createdAt).toLocaleString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

    modal.classList.add("open");
  });

  // close modal
  closeModalBtn.addEventListener("click", () => {
    modal.classList.remove("open");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("open");
    }
  });

  // helpers
  function renderMemories() {
    memoryList.innerHTML = "";

    const count = jar.count();
    memoryCount.textContent =
      count === 0 ? "no memories yet" : `${count} memor${count === 1 ? "y" : "ies"}`;

    if (count === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "Nothing in the jar yet. Future you is waiting 🫙";
      memoryList.appendChild(empty);
      return;
    }

    // show newest first
    const items = [...jar.memories].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    for (const mem of items) {
      const li = document.createElement("li");
      li.className = "memory-item";

      const top = document.createElement("div");
      top.className = "memory-top";

      const tag = document.createElement("span");
      tag.className = "memory-tag";
      tag.textContent = "happy";

      const time = document.createElement("span");
      time.className = "memory-date";
      time.textContent = new Date(mem.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      top.appendChild(tag);
      top.appendChild(time);

      const textP = document.createElement("p");
      textP.className = "memory-text";
      textP.textContent = mem.text;

      li.appendChild(top);
      li.appendChild(textP);
      memoryList.appendChild(li);
    }
  }
});