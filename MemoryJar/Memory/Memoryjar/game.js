// ========= CANVAS & DOM =========
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;

const stepTextEl = document.getElementById("stepText");
const stepHintEl = document.getElementById("stepHint");
const stepProgressFill = document.getElementById("stepProgressFill");
const stepCountLabel = document.getElementById("stepCountLabel");
const stepPercentLabel = document.getElementById("stepPercentLabel");
const statusMainEl = document.getElementById("statusMain");
const statusSubEl = document.getElementById("statusSub");
const recipePills = document.querySelectorAll(".recipe-pill");
const resetBtn = document.getElementById("resetBtn");

// ========= GAME DATA =========
const recipes = {
  cake: {
    name: "Cake",
    emoji: "🍰",
    color: "#ff9acb",
    steps: [
      { type: "ingredient", ingredientId: "flour", text: "Add flour to the bowl.", hint: "Drag the Flour card into the bowl." },
      { type: "ingredient", ingredientId: "sugar", text: "Add sugar for sweetness.", hint: "Drag Sugar into the bowl." },
      { type: "ingredient", ingredientId: "eggs", text: "Crack the eggs into the batter.", hint: "Drag Eggs into the bowl." },
      { type: "ingredient", ingredientId: "butter", text: "Add melted butter for richness.", hint: "Drag Butter into the bowl." },
      { type: "mix", text: "Mix in circles until the batter is smooth & glossy.", hint: "Hold mouse and swirl inside the bowl." },
      { type: "cook", text: "Bake the cake until it’s soft and fluffy.", hint: "Tap the glowing Bake button." }
    ],
    ingredients: [
      { id: "flour", label: "Flour", emoji: "🌾" },
      { id: "sugar", label: "Sugar", emoji: "🧂" },
      { id: "eggs", label: "Eggs", emoji: "🥚" },
      { id: "butter", label: "Butter", emoji: "🧈" },
      { id: "milk", label: "Milk (extra)", emoji: "🥛" }
    ]
  },
  pancake: {
    name: "Pancake",
    emoji: "🥞",
    color: "#ffcf7a",
    steps: [
      { type: "ingredient", ingredientId: "flour", text: "Add flour to start your pancake batter.", hint: "Drag Flour into the bowl." },
      { type: "ingredient", ingredientId: "milk", text: "Pour in milk.", hint: "Drag Milk into the bowl." },
      { type: "ingredient", ingredientId: "eggs", text: "Crack one egg.", hint: "Drag Eggs into the bowl." },
      { type: "mix", text: "Mix until the batter looks silky & smooth.", hint: "Swirl your mouse inside the bowl." },
      { type: "cook", text: "Cook pancakes on a warm pan.", hint: "Press Bake once." }
    ],
    ingredients: [
      { id: "flour", label: "Flour", emoji: "🌾" },
      { id: "milk", label: "Milk", emoji: "🥛" },
      { id: "eggs", label: "Eggs", emoji: "🥚" },
      { id: "syrup", label: "Maple Syrup", emoji: "🍯" },
      { id: "berries", label: "Berries", emoji: "🫐" }
    ]
  },
  cupcake: {
    name: "Cupcake",
    emoji: "🧁",
    color: "#ffb0e0",
    steps: [
      { type: "ingredient", ingredientId: "flour", text: "Add flour for the cupcake base.", hint: "Drag Flour into the bowl." },
      { type: "ingredient", ingredientId: "sugar", text: "Add sugar to make it sweet.", hint: "Drag Sugar into the bowl." },
      { type: "ingredient", ingredientId: "butter", text: "Add soft butter.", hint: "Drag Butter into the bowl." },
      { type: "mix", text: "Mix until the batter looks fluffy & light.", hint: "Swirl your mouse inside the bowl." },
      { type: "cook", text: "Bake tiny cupcakes.", hint: "Tap Bake and let them rise." }
    ],
    ingredients: [
      { id: "flour", label: "Flour", emoji: "🌾" },
      { id: "sugar", label: "Sugar", emoji: "🧂" },
      { id: "butter", label: "Butter", emoji: "🧈" },
      { id: "sprinkles", label: "Sprinkles", emoji: "✨" },
      { id: "cherry", label: "Cherry", emoji: "🍒" }
    ]
  }
};

// ========= STATE =========
let currentRecipeKey = "cake";
let currentStepIndex = 0;
let ingredientSprites = [];
let mixEnergy = 0;
const mixNeeded = 450;

let cookInProgress = false;
let cookStartTime = 0;
const cookDuration = 2800;
let dessertVisible = false;

let mouseDown = false;
let dragTarget = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let lastMouseX = 0;
let lastMouseY = 0;

// Regions
const bowlRect = { x: W * 0.48, y: H * 0.52, w: W * 0.28, h: H * 0.26 };
const plateRect = { x: W * 0.14, y: H * 0.58, w: 190, h: 80 };

// Particles
const particles = [];

// ========= HELPERS =========
function currentRecipe() {
  return recipes[currentRecipeKey];
}

function currentStep() {
  const r = currentRecipe();
  return r.steps[currentStepIndex];
}

function setupRecipe(key) {
  currentRecipeKey = key;
  currentStepIndex = 0;
  mixEnergy = 0;
  cookInProgress = false;
  cookStartTime = 0;
  dessertVisible = false;
  particles.length = 0;

  const recipe = currentRecipe();

  ingredientSprites = [];
  const startX = 30;
  let y = 220;
  const w = 150;
  const h = 36;
  const gap = 44;

  recipe.ingredients.forEach((ing) => {
    ingredientSprites.push({
      id: ing.id,
      label: ing.label,
      emoji: ing.emoji,
      x: startX,
      y,
      w,
      h,
      homeX: startX,
      homeY: y,
      used: false
    });
    y += gap;
  });

  statusMainEl.textContent = `You chose ${recipe.name} ${recipe.emoji}`;
  statusSubEl.textContent = "Drag the ingredients in the order given at the top.";
  updateStepUI();
}

function updateStepUI() {
  const recipe = currentRecipe();
  const steps = recipe.steps;
  const step = currentStep();

  if (!step) {
    stepTextEl.textContent = `All steps complete! Your ${recipe.name.toLowerCase()} is ready ✨`;
    stepHintEl.textContent = "Look at the plate… café aesthetic unlocked.";
    stepProgressFill.style.width = "100%";
    stepCountLabel.textContent = `${steps.length} / ${steps.length} steps`;
    stepPercentLabel.textContent = "100%";
    return;
  }

  stepTextEl.textContent = step.text;
  stepHintEl.textContent = step.hint;

  const total = steps.length;
  const done = currentStepIndex;
  const percent = Math.round((done / total) * 100);
  stepProgressFill.style.width = `${percent}%`;
  stepCountLabel.textContent = `${done} / ${total} steps`;
  stepPercentLabel.textContent = `${percent}%`;
}

function spawnSparkles(cx, cy, count, color) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 2,
      vy: -Math.random() * 2 - 0.5,
      life: 1,
      color
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt * 60;
    p.y += p.vy * dt * 60;
    p.vy += 0.02 * dt * 60;
    p.life -= 0.8 * dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles() {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function completeCurrentStep() {
  const recipe = currentRecipe();
  currentStepIndex++;
  mixEnergy = 0;
  cookInProgress = false;
  cookStartTime = 0;

  if (currentStepIndex >= recipe.steps.length) {
    dessertVisible = true;
    statusMainEl.textContent = `You finished the ${recipe.name.toLowerCase()}! ✨`;
    statusSubEl.textContent = "Honestly looks better than half the café desserts.";
    updateStepUI();
    spawnSparkles(plateRect.x + plateRect.w / 2, plateRect.y + 10, 20, recipe.color);
  } else {
    statusMainEl.textContent = "Step complete ✨";
    statusSubEl.textContent = "Check the step text for what’s next.";
    updateStepUI();
  }
}

function startCooking() {
  cookInProgress = true;
  cookStartTime = performance.now();
  statusMainEl.textContent = "Baking... 🔥";
  statusSubEl.textContent = "Let the oven do her magic.";
}

function handleIngredientDrop(ing, mx, my) {
  const step = currentStep();
  const overBowl =
    mx >= bowlRect.x &&
    mx <= bowlRect.x + bowlRect.w &&
    my >= bowlRect.y &&
    my <= bowlRect.y + bowlRect.h;

  if (!step) {
    ing.x = ing.homeX;
    ing.y = ing.homeY;
    return;
  }

  if (overBowl && step.type === "ingredient" && step.ingredientId === ing.id) {
    ing.used = true;
    ing.x = bowlRect.x + bowlRect.w / 2 - ing.w / 2;
    ing.y = bowlRect.y + bowlRect.h / 2 - ing.h / 2;
    statusMainEl.textContent = "Perfect ingredient ✨";
    statusSubEl.textContent = "The bowl is very proud of you.";
    spawnSparkles(
      bowlRect.x + bowlRect.w / 2,
      bowlRect.y + bowlRect.h / 2 - 20,
      12,
      currentRecipe().color
    );
    completeCurrentStep();
  } else if (overBowl) {
    statusMainEl.textContent = "Oops, wrong ingredient 😅";
    statusSubEl.textContent = "Follow the step text carefully.";
    ing.x = ing.homeX;
    ing.y = ing.homeY;
  } else {
    ing.x = ing.homeX;
    ing.y = ing.homeY;
  }
}

// ========= MOUSE EVENTS =========
canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  mouseDown = true;
  lastMouseX = mx;
  lastMouseY = my;

  // pick ingredient
  for (let i = ingredientSprites.length - 1; i >= 0; i--) {
    const ing = ingredientSprites[i];
    if (!ing.used && mx >= ing.x && mx <= ing.x + ing.w && my >= ing.y && my <= ing.y + ing.h) {
      dragTarget = ing;
      dragOffsetX = mx - ing.x;
      dragOffsetY = my - ing.y;
      ingredientSprites.splice(i, 1);
      ingredientSprites.push(ing);
      return;
    }
  }

  // bake btn
  const step = currentStep();
  if (step && step.type === "cook" && !cookInProgress) {
    const btn = bakeButtonRect();
    if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
      startCooking();
    }
  }
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (mouseDown && dragTarget) {
    dragTarget.x = mx - dragOffsetX;
    dragTarget.y = my - dragOffsetY;
  }

  const step = currentStep();
  if (mouseDown && step && step.type === "mix") {
    if (
      mx >= bowlRect.x &&
      mx <= bowlRect.x + bowlRect.w &&
      my >= bowlRect.y &&
      my <= bowlRect.y + bowlRect.h
    ) {
      const dx = mx - lastMouseX;
      const dy = my - lastMouseY;
      mixEnergy += Math.sqrt(dx * dx + dy * dy);
      if (mixEnergy > mixNeeded) {
        spawnSparkles(
          bowlRect.x + bowlRect.w / 2,
          bowlRect.y + bowlRect.h / 2 - 20,
          18,
          currentRecipe().color
        );
        completeCurrentStep();
      }
    }
  }

  lastMouseX = mx;
  lastMouseY = my;
});

canvas.addEventListener("mouseup", (e) => {
  mouseDown = false;
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (dragTarget) {
    handleIngredientDrop(dragTarget, mx, my);
    dragTarget = null;
  }
});

canvas.addEventListener("mouseleave", () => {
  mouseDown = false;
  if (dragTarget) {
    dragTarget.x = dragTarget.homeX;
    dragTarget.y = dragTarget.homeY;
    dragTarget = null;
  }
});

// ========= DRAW HELPERS =========
function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, H * 0.55);
  grad.addColorStop(0, "rgba(255,255,255,0.96)");
  grad.addColorStop(1, "rgba(255,230,245,0.95)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H * 0.55);

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  for (let x = 0; x < W; x += 60) {
    ctx.fillRect(x, 0, 30, H * 0.55);
  }

  ctx.fillStyle = "#ffe0f0";
  ctx.fillRect(0, H * 0.55, W, H * 0.45);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.arc(80, 80, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W - 90, 120, 50, 0, Math.PI * 2);
  ctx.fill();
}

function drawTopShelf() {
  ctx.save();
  ctx.fillStyle = "#f4d8f7";
  ctx.fillRect(W * 0.35, H * 0.16, W * 0.3, 10);

  const jars = [
    { x: W * 0.38, emoji: "🍓" },
    { x: W * 0.44, emoji: "🍫" },
    { x: W * 0.50, emoji: "🍯" },
    { x: W * 0.56, emoji: "🫐" }
  ];

  jars.forEach((j) => {
    const y = H * 0.16 - 26;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.strokeStyle = "rgba(210,190,230,0.9)";
    ctx.lineWidth = 1;
    drawRoundedRect(j.x, y, 32, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.font = "16px Poppins";
    ctx.fillStyle = "#4a304b";
    ctx.fillText(j.emoji, j.x + 7, y + 18);
  });

  ctx.restore();
}

function drawPlateAndDessert() {
  const recipe = currentRecipe();

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.beginPath();
  ctx.ellipse(
    plateRect.x + plateRect.w / 2,
    plateRect.y + plateRect.h / 2 + 20,
    plateRect.w / 2.2,
    16,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.beginPath();
  const grad = ctx.createRadialGradient(
    plateRect.x + plateRect.w / 2,
    plateRect.y + plateRect.h / 2,
    8,
    plateRect.x + plateRect.w / 2,
    plateRect.y + plateRect.h / 2,
    plateRect.w / 2
  );
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#f1d4f3");
  ctx.fillStyle = grad;
  ctx.ellipse(
    plateRect.x + plateRect.w / 2,
    plateRect.y + plateRect.h / 2,
    plateRect.w / 2,
    plateRect.h / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.strokeStyle = "rgba(210,180,220,0.8)";
  ctx.stroke();

  if (dessertVisible) {
    ctx.font = "54px Poppins";
    ctx.fillText(
      recipe.emoji,
      plateRect.x + plateRect.w / 2 - 26,
      plateRect.y + plateRect.h / 2 + 10
    );
  }

  ctx.restore();
}

function drawBowl() {
  const br = bowlRect;
  ctx.save();

  ctx.fillStyle = "rgba(0,0,0,0.09)";
  ctx.beginPath();
  ctx.ellipse(
    br.x + br.w / 2,
    br.y + br.h + 20,
    br.w / 2.2,
    18,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(br.x, br.y + 25);
  ctx.quadraticCurveTo(br.x - 12, br.y + br.h, br.x + br.w / 2, br.y + br.h + 12);
  ctx.quadraticCurveTo(br.x + br.w + 12, br.y + br.h, br.x + br.w, br.y + 25);
  ctx.closePath();
  const outer = ctx.createLinearGradient(br.x, br.y, br.x, br.y + br.h);
  outer.addColorStop(0, "#f7e6ff");
  outer.addColorStop(1, "#fefbff");
  ctx.fillStyle = outer;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(210,180,255,0.95)";
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(br.x + 16, br.y + 35);
  ctx.quadraticCurveTo(br.x + br.w / 2, br.y + br.h - 8, br.x + br.w - 16, br.y + 35);
  ctx.lineTo(br.x + br.w - 16, br.y + 50);
  ctx.quadraticCurveTo(br.x + br.w / 2, br.y + br.h + 6, br.x + 16, br.y + 50);
  ctx.closePath();

  const mixLevel = Math.min(1, mixEnergy / mixNeeded);
  const mixGrad = ctx.createLinearGradient(br.x, br.y, br.x, br.y + br.h);
  mixGrad.addColorStop(0, "#ffe1f2");
  mixGrad.addColorStop(0.6 + 0.3 * mixLevel, "#ffc5de");
  mixGrad.addColorStop(1, "#ffb5d5");
  ctx.fillStyle = mixGrad;
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1;
  const swirlCount = 2 + Math.floor(mixLevel * 3);
  for (let i = 0; i < swirlCount; i++) {
    const t = i / swirlCount;
    ctx.beginPath();
    ctx.moveTo(br.x + 20, br.y + 44 + t * 8);
    ctx.quadraticCurveTo(
      br.x + br.w / 2,
      br.y + 32 + t * 15,
      br.x + br.w - 20,
      br.y + 44 + t * 8
    );
    ctx.stroke();
  }

  ctx.restore();

  ctx.fillStyle = "#8a6a8f";
  ctx.font = "18px Poppins";
  const step = currentStep();
  let face = "(´｡• ◡ •｡`)";
  const mixLevel2 = Math.min(1, mixEnergy / mixNeeded);
  if (step && step.type === "mix" && mixLevel2 > 0.6) {
    face = "(ﾉ´ヮ`)ﾉ*: ･ﾟ";
  } else if (cookInProgress) {
    face = "(｡･ω･｡)ﾉ♡";
  }
  ctx.fillText(face, br.x + br.w / 2 - 52, br.y + 34);

  ctx.restore();
}

function drawIngredients() {
  ctx.save();
  ingredientSprites.forEach((ing) => {
    ctx.globalAlpha = ing.used ? 0.5 : 1;
    ctx.fillStyle = "rgba(255,255,255,0.98)";
    ctx.strokeStyle = ing.used
      ? "rgba(220,205,235,0.8)"
      : "rgba(235,215,245,0.95)";
    ctx.lineWidth = 1.2;

    drawRoundedRect(ing.x, ing.y, ing.w, ing.h, 16);
    ctx.fill();
    ctx.stroke();

    ctx.font = "17px Poppins";
    ctx.fillStyle = "#4a304b";
    ctx.fillText(ing.emoji, ing.x + 8, ing.y + 23);

    ctx.font = "11px Poppins";
    ctx.fillStyle = "#7c5a80";
    ctx.fillText(ing.label, ing.x + 34, ing.y + 22);
  });
  ctx.restore();
}

function bakeButtonRect() {
  const w = 150;
  const h = 34;
  return {
    x: W * 0.68,
    y: H * 0.68,
    w,
    h
  };
}

function drawBakeUI(timestamp) {
  const step = currentStep();
  if (!step || step.type !== "cook") return;

  const btn = bakeButtonRect();
  ctx.save();

  ctx.font = "11px Poppins";
  ctx.fillStyle = "#7c5a80";
  ctx.fillText("Ready to bake?", btn.x, btn.y - 6);

  const pulse = 0.6 + 0.4 * Math.sin(timestamp / 400);

  drawRoundedRect(btn.x, btn.y, btn.w, btn.h, 18);
  const grd = ctx.createLinearGradient(btn.x, btn.y, btn.x + btn.w, btn.y + btn.h);
  grd.addColorStop(0, "#ff72b6");
  grd.addColorStop(1, "#ff9acf");
  ctx.fillStyle = grd;
  ctx.shadowBlur = 18 * pulse;
  ctx.shadowColor = "rgba(255,114,182,0.8)";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "12px Poppins";
  ctx.fillText(cookInProgress ? "Baking..." : "Bake ✨", btn.x + 40, btn.y + 22);

  const barW = btn.w;
  const barH = 8;
  const bx = btn.x;
  const by = btn.y + btn.h + 6;

  drawRoundedRect(bx, by, barW, barH, 4);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(230,210,245,0.9)";
  ctx.stroke();

  let p = 0;
  if (cookInProgress) {
    const now = performance.now();
    p = Math.min(1, (now - cookStartTime) / cookDuration);
    if (p >= 1) {
      cookInProgress = false;
      completeCurrentStep();
      dessertVisible = true;
    }
  }

  drawRoundedRect(bx + 1, by + 1, (barW - 2) * p, barH - 2, 4);
  ctx.fillStyle = "#ff72b6";
  ctx.fill();

  ctx.restore();
}

// Rounded rect helper (no roundRect(), for compatibility)
function drawRoundedRect(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// ========= MAIN LOOP =========
let lastTime = performance.now();
function loop(timestamp) {
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  updateParticles(dt);

  ctx.clearRect(0, 0, W, H);
  drawBackground();
  drawTopShelf();
  drawPlateAndDessert();
  drawBowl();
  drawIngredients();
  drawBakeUI(timestamp);
  drawParticles();

  requestAnimationFrame(loop);
}

// ========= HTML CONTROLS =========
recipePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    recipePills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    setupRecipe(pill.dataset.recipe);
  });
});

resetBtn.addEventListener("click", () => {
  setupRecipe(currentRecipeKey);
  statusMainEl.textContent = "Recipe reset 🔁";
  statusSubEl.textContent = "Fresh bowl, fresh batter, fresh chaos.";
});

// ========= INIT =========
setupRecipe("cake");
requestAnimationFrame(loop);
