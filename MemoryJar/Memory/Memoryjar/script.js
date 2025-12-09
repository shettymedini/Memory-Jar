// =====================
// 🫙 MEMORY JAR CORE
// =====================

class Memory {
  constructor(text, imageData = null) {
    this.id = Date.now().toString(36) + Math.random().toString(16).slice(2);
    this.text = text;
    this.image = imageData;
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
      if (raw) this.memories = JSON.parse(raw);
    } catch (e) {
      console.error("Failed to load memories", e);
    }
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.memories));
  }

  addMemory(text, imageData) {
    const mem = new Memory(text, imageData);
    this.memories.push(mem);
    this.save();
    return mem;
  }

  getRandom() {
    if (this.memories.length === 0) return null;
    const i = Math.floor(Math.random() * this.memories.length);
    return this.memories[i];
  }

  count() {
    return this.memories.length;
  }
}

// =====================
// 🔥 STREAK SYSTEM
// =====================

function updateStreak() {
  const today = new Date().toDateString();
  const last = localStorage.getItem("mj-last-date");
  let streak = Number(localStorage.getItem("mj-streak") || 0);

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (last === today) return streak;

  if (last === yesterday.toDateString()) {
    streak++;
  } else {
    streak = 1;
  }

  localStorage.setItem("mj-last-date", today);
  localStorage.setItem("mj-streak", streak);
  return streak;
}

// =====================
// 🎨 THEME TOGGLE
// =====================

function initTheme() {
  const btn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("theme");

  if (saved === "light") {
    document.body.classList.add("light");
    btn.textContent = "🌙";
  }

  btn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    btn.textContent = isLight ? "🌙" : "☀";
    localStorage.setItem("theme", isLight ? "light" : "dark");
  });
}

// =====================
// 🪟 MODAL CONTROL
// =====================

function openModal() {
  document.getElementById("memory-modal").classList.add("open");
}

function closeModal() {
  document.getElementById("memory-modal").classList.remove("open");
}

// =====================
// 🚀 APP BOOTSTRAP
// =====================

document.addEventListener("DOMContentLoaded", () => {

  initTheme();

  const jar = new MemoryJar();
  jar.load();

  // Elements
  const todayLabel = document.getElementById("today-label");
  const form = document.getElementById("memory-form");
  const input = document.getElementById("memory-input");
  const imgInput = document.getElementById("memory-image");
  const charCount = document.getElementById("char-count");
  const list = document.getElementById("memory-list");
  const countPill = document.getElementById("memory-count");

  const pickBtn = document.getElementById("pick-memory");
  const modalText = document.getElementById("modal-text");
  const modalDate = document.getElementById("modal-date");
  const modalImage = document.getElementById("modal-image");
  const closeBtn = document.getElementById("close-modal");

  // Date label
  todayLabel.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  // Character counter
  charCount.textContent = "140";
  input.addEventListener("input", () => {
    charCount.textContent = 140 - input.value.length;
  });

  // Convert image to Base64
  function fileToBase64(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  // ➕ Add memory
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    let imageData = null;
    if (imgInput.files[0]) {
      imageData = await fileToBase64(imgInput.files[0]);
    }

    jar.addMemory(text, imageData);

    input.value = "";
    imgInput.value = "";
    charCount.textContent = "140";

    renderList();
  });

  // 🎲 Pick random memory
  pickBtn.addEventListener("click", () => {
    const mem = jar.getRandom();
    if (!mem) {
      alert("Your jar is empty 🌱 Add a memory first!");
      return;
    }

    const ding = new Audio("ding.mp3");
    ding.play();

    modalText.textContent = `"${mem.text}"`;

    if (mem.image) {
      modalImage.src = mem.image;
      modalImage.style.display = "block";
    } else {
      modalImage.style.display = "none";
    }

    modalDate.textContent =
      "Saved on " +
      new Date(mem.createdAt).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

    openModal();
  });

  // Close modal
  closeBtn.addEventListener("click", closeModal);
  document.getElementById("memory-modal").addEventListener("click", (e) => {
    if (e.target.id === "memory-modal") closeModal();
  });

  // 📜 Render list
  function renderList() {
    list.innerHTML = "";
    const total = jar.count();
    countPill.textContent =
      total === 0 ? "no memories" : `${total} memory${total > 1 ? "ies" : ""}`;

    if (total === 0) {
      const li = document.createElement("li");
      li.textContent = "Your jar is empty 🫙";
      list.appendChild(li);
      return;
    }

    [...jar.memories].reverse().forEach((m) => {
      const li = document.createElement("li");
      li.className = "memory-item";
      li.textContent = m.text;
      list.appendChild(li);
    });
  }

  renderList();

  // 🔥 Update streak once per day
  updateStreak();
});
