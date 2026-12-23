
/* =====================================================
   G0389: ECO DEFENDER
   Cinematic 2D / 3D Visual Educational Game
   Complete Game Engine
===================================================== */

const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");

let W = 0;
let H = 0;
let frame = 0;
let level = 1;
let score = 0;
let mistakes = 0;
let completed = 0;
let time = 55;
let running = false;
let soundOn = true;
let dragging = false;
let dragX = 0;
let dragY = 0;
let cardIndex = 0;
let timerInterval = null;
let particles = [];
let buildings = [];
let platformOffset = 0;
let audioCtx = null;
let animationId = null;
let lastFeedback = 0;
let levelStarted = false;
let isTransitioning = false;

const greenBin = document.getElementById("greenBin");
const redBin = document.getElementById("redBin");
const card = document.getElementById("actionCard");
const overlay = document.getElementById("overlay");
const feedback = document.getElementById("feedback");
const startBtn = document.getElementById("startBtn");

const missions = {
  1: [
    {
      icon: "🌳",
      title: "Planting trees",
      description: "Increasing green cover in urban areas.",
      type: "good"
    },
    {
      icon: "🛍️",
      title: "Using plastic bags",
      description: "Choosing single-use plastic products.",
      type: "bad"
    },
    {
      icon: "☀️",
      title: "Solar energy",
      description: "Generating clean renewable electricity.",
      type: "good"
    },
    {
      icon: "🚯",
      title: "Dumping waste",
      description: "Throwing waste into rivers and lakes.",
      type: "bad"
    },
    {
      icon: "🚲",
      title: "Cycling to work",
      description: "Using a zero-emission transport method.",
      type: "good"
    },
    {
      icon: "🏭",
      title: "Factory pollution",
      description: "Releasing untreated pollutants into air.",
      type: "bad"
    },
    {
      icon: "♻️",
      title: "Recycling waste",
      description: "Reusing materials instead of discarding them.",
      type: "good"
    },
    {
      icon: "💧",
      title: "Wasting water",
      description: "Leaving taps running unnecessarily.",
      type: "bad"
    }
  ],

  2: [
    {
      icon: "🌱",
      title: "Urban gardening",
      description: "Creating green spaces in the city.",
      type: "good"
    },
    {
      icon: "🔥",
      title: "Burning garbage",
      description: "Burning waste and releasing harmful smoke.",
      type: "bad"
    },
    {
      icon: "🚆",
      title: "Public transport",
      description: "Reducing individual vehicle journeys.",
      type: "good"
    },
    {
      icon: "🛢️",
      title: "Oil leakage",
      description: "Allowing oil to enter water systems.",
      type: "bad"
    },
    {
      icon: "🌊",
      title: "Water conservation",
      description: "Protecting and saving freshwater.",
      type: "good"
    },
    {
      icon: "🌲",
      title: "Illegal deforestation",
      description: "Destroying natural forest habitats.",
      type: "bad"
    },
    {
      icon: "🔋",
      title: "Clean energy storage",
      description: "Supporting renewable energy systems.",
      type: "good"
    },
    {
      icon: "🚗",
      title: "Excessive emissions",
      description: "Using high-pollution transport unnecessarily.",
      type: "bad"
    },
    {
      icon: "🐝",
      title: "Protecting wildlife",
      description: "Preserving natural habitats and biodiversity.",
      type: "good"
    },
    {
      icon: "🧪",
      title: "Chemical dumping",
      description: "Releasing harmful chemicals into nature.",
      type: "bad"
    }
  ]
};

function total() {
  return missions[level].length;
}

/* =====================================================
   CANVAS AND SCREEN
===================================================== */

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * dpr;
  canvas.height = H * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createBuildings();
}

window.addEventListener("resize", resize);

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function createBuildings() {
  buildings = [];

  for (let i = 0; i < 35; i++) {
    buildings.push({
      x: i * W / 25 + random(0, 35),
      width: random(35, 90),
      height: random(100, 280),
      depth: random(0.4, 1),
      windows: Math.random()
    });
  }
}

/* =====================================================
   DRAWING HELPERS
===================================================== */

function polygon(points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }

  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function roundedRect(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/* =====================================================
   SKY AND CINEMATIC LIGHTING
===================================================== */

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);

  sky.addColorStop(0, "#102b48");
  sky.addColorStop(0.35, "#315c73");
  sky.addColorStop(0.60, "#bc7658");
  sky.addColorStop(1, "#162c32");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sunX = W * 0.75;
  const sunY = H * 0.30;

  const glow = ctx.createRadialGradient(
    sunX, sunY, 5,
    sunX, sunY, 230
  );

  glow.addColorStop(0, "#ffe4b9cc");
  glow.addColorStop(0.3, "#ffb87c55");
  glow.addColorStop(1, "#ffb66b00");

  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 230, sunY - 230, 460, 460);

  ctx.fillStyle = "#ffe0ac";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Atmospheric haze

  const haze = ctx.createLinearGradient(0, H * .35, 0, H * .65);

  haze.addColorStop(0, "#ffb78b00");
  haze.addColorStop(0.5, "#ffb78b30");
  haze.addColorStop(1, "#ffb78b00");

  ctx.fillStyle = haze;
  ctx.fillRect(0, H * .35, W, H * .3);
}

/* =====================================================
   CITY BUILDINGS
===================================================== */

function drawBuildings() {
  const horizon = H * .49;

  buildings.forEach((b, i) => {
    const x = (b.x + frame * .08 * b.depth) % (W + 100) - 50;
    const height = b.height * (.65 + b.depth * .55);
    const y = horizon - height;
    const width = b.width;

    // Building front

    const front = ctx.createLinearGradient(
      x, y, x + width, y
    );

    front.addColorStop(0, "#183541");
    front.addColorStop(1, "#071923");

    ctx.fillStyle = front;
    ctx.fillRect(x, y, width, height);

    // Building rooftop

    polygon([
      [x, y],
      [x + 12, y - 10],
      [x + width + 12, y - 10],
      [x + width, y]
    ], "#496b70");

    // Building side

    polygon([
      [x + width, y],
      [x + width + 12, y - 10],
      [x + width + 12, horizon - 10],
      [x + width, horizon]
    ], "#0b1d26");

    // Windows

    const cols = Math.max(2, Math.floor(width / 13));
    const rows = Math.max(2, Math.floor(height / 20));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = x + 5 + c * (width - 10) / cols;
        const wy = y + 8 + r * (height - 10) / rows;

        const lit = Math.sin(i * 10 + r * 4 + c * 7) > .1;

        if (lit) {
          ctx.fillStyle = i % 4 === 0
            ? "#75c9bb"
            : "#edb87b";

          ctx.globalAlpha = .55;
          ctx.fillRect(wx, wy, 4, 7);
          ctx.globalAlpha = 1;
        }
      }
    }

    // Rooftop vegetation

    if (i % 7 === 0) {
      ctx.fillStyle = "#3c9978";
      ctx.fillRect(x + width * .5, y - 22, 4, 22);

      ctx.beginPath();
      ctx.arc(x + width * .5 + 2, y - 25, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Antenna lights

    if (i % 9 === 0) {
      ctx.fillStyle = "#ff776c";
      ctx.fillRect(x + width * .5, y - 35, 2, 20);

      if (frame % 70 < 35) {
        ctx.fillStyle = "#ff655a";
        ctx.beginPath();
        ctx.arc(x + width * .5 + 1, y - 36, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

/* =====================================================
   ROAD AND PERSPECTIVE
===================================================== */

function drawRoad() {
  const y = H * .49;

  polygon([
    [0, y],
    [W, y],
    [W, H],
    [0, H]
  ], "#17282c");

  // Central road

  polygon([
    [W * .30, y],
    [W * .70, y],
    [W, H],
    [0, H]
  ], "#293a3d");

  // Road central reflection

  polygon([
    [W * .46, y],
    [W * .54, y],
    [W * .88, H],
    [W * .12, H]
  ], "#364a4b");

  // Perspective markings

  for (let i = 0; i < 9; i++) {
    const z = (i + frame * .025) % 9;
    const p = z / 9;
    const yy = y + p * (H - y);
    const width = 2 + p * 5;
    const dash = 10 + p * 35;

    ctx.fillStyle = "#e8d4a0";

    ctx.fillRect(
      W * .5 - width / 2,
      yy,
      width,
      dash * p + 2
    );
  }

  // Sidewalks

  polygon([
    [0, y],
    [W * .30, y],
    [W * .12, H],
    [0, H]
  ], "#46544c");

  polygon([
    [W * .70, y],
    [W, y],
    [W, H],
    [W * .88, H]
  ], "#46544c");

  // Road light reflections

  const reflection = ctx.createLinearGradient(0, y, 0, H);

  reflection.addColorStop(0, "#f1bd8c24");
  reflection.addColorStop(1, "#00000000");

  ctx.fillStyle = reflection;
  ctx.fillRect(0, y, W, H - y);
}

/* =====================================================
   TREES AND ENVIRONMENT
===================================================== */

function drawTrees() {
  for (let i = 0; i < 12; i++) {
    const x = (i * W / 10 + frame * .18) % (W + 100) - 50;
    const scale = .3 + (i % 4) * .12;
    const y = H * .57 + (i % 3) * 35;

    ctx.fillStyle = "#382b22";
    ctx.fillRect(x - 4 * scale, y, 8 * scale, 30 * scale);

    const tree = ctx.createRadialGradient(
      x, y - 12 * scale, 2,
      x, y - 15 * scale, 29 * scale
    );

    tree.addColorStop(0, "#69c879");
    tree.addColorStop(1, "#13543e");

    ctx.fillStyle = tree;

    ctx.beginPath();
    ctx.arc(x, y - 15 * scale, 25 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* =====================================================
   LEVEL 2 MOVING PLATFORMS
===================================================== */

function drawPlatforms() {
  if (level !== 2) return;

  for (let i = 0; i < 4; i++) {
    const x = W * .28 + i * W * .15;
    const y = H * .55 + Math.sin(platformOffset + i) * 13;

    // Platform top

    polygon([
      [x, y],
      [x + 100, y - 20],
      [x + 170, y + 10],
      [x + 70, y + 30]
    ], "#36756c");

    // Platform front

    polygon([
      [x, y],
      [x + 70, y + 30],
      [x + 70, y + 40],
      [x, y + 10]
    ], "#153c3c");

    // Platform side

    polygon([
      [x + 70, y + 30],
      [x + 170, y + 10],
      [x + 170, y + 20],
      [x + 70, y + 40]
    ], "#20534e");

    ctx.strokeStyle = "#5be6a5";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y - 5, 100, 20);
  }

  platformOffset += .012;
}

/* =====================================================
   FLOATING PARTICLES
===================================================== */

function drawParticles() {
  if (Math.random() < .18) {
    particles.push({
      x: random(0, W),
      y: random(H * .45, H),
      size: random(1, 3),
      speed: random(.3, .8),
      alpha: random(.2, .5)
    });
  }

  particles.forEach(p => {
    p.y -= p.speed;
    p.x += Math.sin(frame * .01 + p.y) * .3;

    ctx.fillStyle = `rgba(104,237,177,${p.alpha})`;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });

  particles = particles.filter(p => p.y > -10);
}

/* =====================================================
   VIGNETTE
===================================================== */

function drawVignette() {
  const v = ctx.createRadialGradient(
    W / 2, H / 2, H * .15,
    W / 2, H / 2, H * .8
  );

  v.addColorStop(0, "transparent");
  v.addColorStop(1, "#02080caa");

  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/* =====================================================
   ENVIRONMENT ANIMATION LOOP
===================================================== */

function drawWorld() {
  frame++;

  ctx.clearRect(0, 0, W, H);

  drawSky();
  drawBuildings();
  drawRoad();
  drawTrees();
  drawPlatforms();
  drawParticles();
  drawVignette();

  animationId = requestAnimationFrame(drawWorld);
}

/* =====================================================
   CINEMATIC ORIGINAL SOUND ENGINE
===================================================== */

function playSound(type) {
  if (!soundOn) return;

  try {
    const AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!audioCtx) {
      audioCtx = new AudioContext();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const ac = audioCtx;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.connect(gain);
    gain.connect(ac.destination);

    const now = ac.currentTime;

    if (type === "correct") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(850, now + .16);

      gain.gain.setValueAtTime(.12, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .25);

      osc.start(now);
      osc.stop(now + .25);
    }

    else if (type === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + .2);

      gain.gain.setValueAtTime(.08, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .23);

      osc.start(now);
      osc.stop(now + .23);
    }

    else if (type === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(550, now + .08);

      gain.gain.setValueAtTime(.06, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .1);

      osc.start(now);
      osc.stop(now + .1);
    }

    else if (type === "win") {
      osc.type = "sine";

      osc.frequency.setValueAtTime(400, now);
      osc.frequency.setValueAtTime(520, now + .15);
      osc.frequency.setValueAtTime(650, now + .3);

      gain.gain.setValueAtTime(.1, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .7);

      osc.start(now);
      osc.stop(now + .7);
    }

    else if (type === "lose") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + .5);

      gain.gain.setValueAtTime(.1, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .6);

      osc.start(now);
      osc.stop(now + .6);
    }

  } catch (error) {
    console.warn("Audio unavailable", error);
  }
}

/* =====================================================
   HUD
===================================================== */

function updateHUD() {
  document.getElementById("score").textContent =
    String(score).padStart(4, "0");

  document.getElementById("level").textContent =
    `0${level} / 02`;

  document.getElementById("timer").textContent =
    level === 1 ? "∞" : `${time}s`;

  document.getElementById("remaining").textContent =
    String(total() - completed).padStart(2, "0");

  const accuracy = completed === 0
    ? 100
    : Math.round(
        (completed - mistakes) / completed * 100
      );

  document.getElementById("accuracy").textContent =
    accuracy + "%";

  document.getElementById("levelProgress").style.width =
    completed / total() * 100 + "%";

  document.getElementById("actionProgress").style.width =
    completed / total() * 100 + "%";
}

/* =====================================================
   MISSION INSTRUCTIONS
===================================================== */

function updateInstructions() {
  document.getElementById("missionName").textContent =
    level === 1
      ? "THE GREEN INITIATIVE"
      : "POLLUTION CRISIS";

  document.getElementById("objective").textContent =
    level === 1
      ? "Restore the city ecosystem"
      : "Stop the pollution crisis";

  document.getElementById("instruction").textContent =
    level === 1
      ? "Sort every action into the correct environmental category. Drag an action card into its destination, or use keys 1 and 2."
      : "The city is in danger! Classify every action before the countdown ends. Use the moving platforms as visual mission markers.";
}

function updateSteps(step) {
  document.querySelectorAll(".step").forEach((element, index) => {
    element.classList.toggle("active", index === step);
  });
}

/* =====================================================
   CARD SYSTEM
===================================================== */

function showCard() {
  if (cardIndex >= total()) {
    finishLevel();
    return;
  }

  const item = missions[level][cardIndex];

  document.getElementById("cardNumber").textContent =
    String(cardIndex + 1).padStart(2, "0");

  document.getElementById("cardIcon").textContent = item.icon;

  document.getElementById("cardTitle").textContent =
    item.title;

  document.getElementById("cardDescription").textContent =
    item.description;

  card.style.opacity = "1";
  card.style.transform = "scale(1)";
  card.style.pointerEvents = "auto";

  dragging = false;
  isTransitioning = false;

  greenBin.classList.remove("selected");
  redBin.classList.remove("selected");

  updateHUD();
  updateSteps(0);
}

/* =====================================================
   CARD SELECTION
===================================================== */

function selectCard() {
  if (!running) return;

  updateSteps(1);
  playSound("click");
}

/* =====================================================
   FEEDBACK ANIMATION
===================================================== */

function showFeedback(message, good) {
  feedback.textContent = message;

  feedback.style.color = good
    ? "#66f4a8"
    : "#ff7770";

  feedback.animate([
    {
      opacity: 0,
      transform: "translate(-50%,-20%) scale(.8)"
    },
    {
      opacity: 1,
      transform: "translate(-50%,-50%) scale(1)"
    },
    {
      opacity: 0,
      transform: "translate(-50%,-80%) scale(1.1)"
    }
  ], {
    duration: 950,
    easing: "ease-out"
  });
}

/* =====================================================
   PARTICLE BURST
===================================================== */

function createBurst(color) {
  const rect = card.getBoundingClientRect();

  for (let i = 0; i < 24; i++) {
    const p = document.createElement("div");

    p.style.cssText = `
      position:fixed;
      width:6px;
      height:6px;
      border-radius:50%;
      background:${color};
      left:${rect.left + rect.width / 2}px;
      top:${rect.top + rect.height / 2}px;
      z-index:8;
      pointer-events:none;
      box-shadow:0 0 10px ${color};
    `;

    document.body.appendChild(p);

    const angle = Math.random() * Math.PI * 2;
    const distance = 40 + Math.random() * 100;

    p.animate([
      {
        transform: "translate(0,0) scale(1)",
        opacity: 1
      },
      {
        transform:
          `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance}px) scale(0)`,
        opacity: 0
      }
    ], {
      duration: 600,
      easing: "ease-out"
    }).onfinish = () => p.remove();
  }
}

/* =====================================================
   SORTING SYSTEM
===================================================== */

function classify(type) {
  if (!running || isTransitioning || cardIndex >= total()) return;

  isTransitioning = true;
  const item = missions[level][cardIndex];

  completed++;

  if (type === item.type) {
    score += 100;

    playSound("correct");
    showFeedback("✓ CORRECT +100", true);

    createBurst("#58efaa");
  } else {
    mistakes++;

    score = Math.max(0, score - 25);

    playSound("wrong");
    showFeedback("✕ INCORRECT -25", false);

    createBurst("#ff6d64");
  }

  updateHUD();

  card.style.opacity = "0";
  card.style.transform = "scale(.7) translateY(-20px)";
  card.style.pointerEvents = "none";

  updateSteps(2);

  setTimeout(() => {
    if (!running) return;

    cardIndex++;
    showCard();

  }, 550);
}

/* =====================================================
   DRAG AND DROP
===================================================== */

function getBinAt(x, y) {
  const g = greenBin.getBoundingClientRect();
  const r = redBin.getBoundingClientRect();

  if (
    x >= g.left &&
    x <= g.right &&
    y >= g.top &&
    y <= g.bottom
  ) {
    return "good";
  }

  if (
    x >= r.left &&
    x <= r.right &&
    y >= r.top &&
    y <= r.bottom
  ) {
    return "bad";
  }

  return null;
}

function pointerDown(e) {
  if (!running) return;

  const rect = card.getBoundingClientRect();

  if (
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom
  ) {
    dragging = true;

    dragX = e.clientX;
    dragY = e.clientY;

    try {
      card.setPointerCapture(e.pointerId);
    } catch (error) {}

    selectCard();
  }
}

function pointerMove(e) {
  if (!dragging) return;

  const dx = e.clientX - dragX;
  const dy = e.clientY - dragY;

  card.style.transform =
    `translate(${dx}px,${dy}px) scale(1.04)`;

  const target = getBinAt(e.clientX, e.clientY);

  greenBin.classList.toggle("selected", target === "good");
  redBin.classList.toggle("selected", target === "bad");
}

function pointerUp(e) {
  if (!dragging) return;

  dragging = false;

  const target = getBinAt(e.clientX, e.clientY);

  card.style.transform = "scale(1)";

  if (target) {
    classify(target);
  } else {
    greenBin.classList.remove("selected");
    redBin.classList.remove("selected");

    showFeedback("SELECT A DESTINATION", false);
  }
}

card.addEventListener("pointerdown", pointerDown);

window.addEventListener("pointermove", pointerMove);
window.addEventListener("pointerup", pointerUp);

greenBin.addEventListener("click", () => {
  classify("good");
});

redBin.addEventListener("click", () => {
  classify("bad");
});

/* =====================================================
   LEVEL COMPLETION
===================================================== */

function finishLevel() {
  running = false;

  clearInterval(timerInterval);

  if (level === 1) {
    playSound("win");

    showOverlay(
      "MISSION<br><span>COMPLETED.</span>",
      "Excellent work! Your eco training is complete. A pollution crisis is spreading through the city. Prepare for your next operation.",
      "CONTINUE TO LEVEL 02",
      "MEDIUM"
    );

  } else {
    playSound("win");

    showOverlay(
      "CITY<br><span>RESTORED.</span>",
      `Environmental operation completed! Final score: ${score}. Correct answers: ${completed - mistakes}. Your environmental mission is complete.`,
      "PLAY AGAIN",
      "COMPLETED"
    );
  }
}

/* =====================================================
   OVERLAY SYSTEM
===================================================== */

function showOverlay(title, text, button, difficulty) {
  overlay.classList.remove("hidden");

  document.getElementById("overlayTitle").innerHTML = title;

  document.getElementById("overlayText").textContent = text;

  startBtn.innerHTML = button + " <span>→</span>";

  document.getElementById("difficulty").textContent = difficulty;

  startBtn.onclick = startLevel;
}

/* =====================================================
   START LEVEL
===================================================== */

function startLevel() {
  if (level === 1 && levelStarted && cardIndex >= total()) {
    level = 2;
  }

  else if (level === 2 && levelStarted && cardIndex >= total()) {
    level = 1;
    score = 0;
    mistakes = 0;
    completed = 0;
  }

  clearInterval(timerInterval);

  cardIndex = 0;
  completed = 0;
  mistakes = 0;
  time = 55;

  running = true;
  levelStarted = true;
  isTransitioning = false;
  dragging = false;

  updateInstructions();

  overlay.classList.add("hidden");

  if (level === 2) {
    timerInterval = setInterval(() => {
      if (!running) return;

      time--;

      updateHUD();

      if (time <= 0) {
        running = false;

        clearInterval(timerInterval);

        playSound("lose");

        showOverlay(
          "TIME<br><span>EXPIRED.</span>",
          "The pollution crisis is still active. You ran out of time. Try the operation again!",
          "RETRY MISSION",
          "MEDIUM"
        );

        startBtn.onclick = () => {
          score = 0;
          mistakes = 0;
          completed = 0;
          cardIndex = 0;

          startLevel();
        };
      }

    }, 1000);
  }

  showCard();
  updateHUD();
}

/* =====================================================
   RESTART
===================================================== */

function restart() {
  clearInterval(timerInterval);

  level = 1;
  score = 0;
  mistakes = 0;
  completed = 0;
  cardIndex = 0;
  time = 55;

  running = false;
  levelStarted = false;
  isTransitioning = false;
  dragging = false;

  document.getElementById("missionName").textContent =
    "THE GREEN INITIATIVE";

  showOverlay(
    "SAVE THE<br><span>PLANET.</span>",
    "Your city needs a defender. Identify sustainable and harmful actions and restore environmental balance.",
    "START OPERATION",
    "EASY"
  );

  updateHUD();
}

/* =====================================================
   KEYBOARD CONTROLS
===================================================== */

document.addEventListener("keydown", e => {
  if (!running) return;

  if (e.key === "1") {
    classify("good");
  }

  if (e.key === "2") {
    classify("bad");
  }

  if (e.key.toLowerCase() === "r") {
    restart();
  }
});

/* =====================================================
   SOUND BUTTON
===================================================== */

document.getElementById("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;

  document.getElementById("soundBtn").textContent =
    soundOn ? "♫ SOUND ON" : "♫ SOUND OFF";

  if (soundOn) {
    playSound("click");
  }
});

/* =====================================================
   BUTTON EVENTS
===================================================== */

document.getElementById("restartBtn").addEventListener(
  "click",
  restart
);

startBtn.onclick = startLevel;

/* =====================================================
   INITIALIZE GAME
===================================================== */

function initializeGame() {
  resize();

  updateHUD();

  createBuildings();

  drawWorld();

  console.log("ECO DEFENDER INITIALIZED");
  console.log("LEVEL 01: THE GREEN INITIATIVE");
  console.log("LEVEL 02: POLLUTION CRISIS");
}

initializeGame();
