(() => {
  "use strict";

  // ===== Config =====
  const GRID_COLS = 18;
  const GRID_ROWS = 30;
  const DIFFICULTY_SETTINGS = {
    easy: { baseStepMs: 200 },
    medium: { baseStepMs: 170 },
    hard: { baseStepMs: 135 },
    hardcore: { baseStepMs: 67.5 },
  };
  const DIFFICULTY_LABELS = {
    easy: "Facil",
    medium: "Medio",
    hard: "Dificil",
    hardcore: "Hardcore",
  };
  const DIFFICULTY_COSTS = {
    easy: 0,
    medium: 10,
    hard: 50,
    hardcore: 100,
  };
  const COIN_MULTIPLIERS = {
    easy: 1,
    medium: 2,
    hard: 3,
    hardcore: 5,
  };
  const MIN_STEP_MS = 85;
  const SPEED_UP_MS = 4;
  const STORAGE_KEYS = {
    classic: "snake_high_score_classic_v1",
    wrap: "snake_high_score_wrap_v1",
    coins: "snake_coins_v1",
    unlockedDifficulties: "snake_unlocked_difficulties_v1",
  };

  // ===== DOM =====
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("highScore");
  const coinsEl = document.getElementById("coins");
  const finalScoreEl = document.getElementById("finalScore");
  const coinsGainedEl = document.getElementById("coinsGained");
  const totalCoinsEl = document.getElementById("totalCoins");
  const finalHighScoreEl = document.getElementById("finalHighScore");
  const devToolsBtn = document.getElementById("devToolsBtn");
  const devToolsScreen = document.getElementById("devToolsScreen");
  const devAddCoinsBtn = document.getElementById("devAddCoinsBtn");
  const devUnlockAllBtn = document.getElementById("devUnlockAllBtn");
  const devLockAllBtn = document.getElementById("devLockAllBtn");
  const devResetAllBtn = document.getElementById("devResetAllBtn");
  const closeDevToolsBtn = document.getElementById("closeDevToolsBtn");
  const startScreen = document.getElementById("startScreen");
  const gameOverScreen = document.getElementById("gameOverScreen");
  const mobilePopup = document.getElementById("mobilePopup");
  const popupTitleEl = document.getElementById("popupTitle");
  const popupMessageEl = document.getElementById("popupMessage");
  const popupOkBtn = document.getElementById("popupOkBtn");
  const tabPlayBtn = document.getElementById("tabPlayBtn");
  const tabCustomizeBtn = document.getElementById("tabCustomizeBtn");
  const tabOptionsBtn = document.getElementById("tabOptionsBtn");
  const playTabPanel = document.getElementById("playTabPanel");
  const customizeTabPanel = document.getElementById("customizeTabPanel");
  const optionsTabPanel = document.getElementById("optionsTabPanel");
  const customizeCategoriesPanel = document.getElementById("customizeCategoriesPanel");
  const customizeBackgroundPanel = document.getElementById("customizeBackgroundPanel");
  const customizeSnakePanel = document.getElementById("customizeSnakePanel");
  const customizeDotsPanel = document.getElementById("customizeDotsPanel");
  const openBackgroundMenuBtn = document.getElementById("openBackgroundMenuBtn");
  const openSnakeMenuBtn = document.getElementById("openSnakeMenuBtn");
  const openDotsMenuBtn = document.getElementById("openDotsMenuBtn");
  const openDotsColorMenuBtn = document.getElementById("openDotsColorMenuBtn");
  const openDotsShapeMenuBtn = document.getElementById("openDotsShapeMenuBtn");
  const dotsColorPanel = document.getElementById("dotsColorPanel");
  const dotsShapePanel = document.getElementById("dotsShapePanel");
  const backFromBackgroundBtn = document.getElementById("backFromBackgroundBtn");
  const backFromSnakeBtn = document.getElementById("backFromSnakeBtn");
  const backFromDotsBtn = document.getElementById("backFromDotsBtn");
  const playBtn = document.getElementById("playBtn");
  const restartBtn = document.getElementById("restartBtn");
  const backToMenuBtn = document.getElementById("backToMenuBtn");
  const classicBestEl = document.getElementById("classicBest");
  const wrapBestEl = document.getElementById("wrapBest");
  const difficultyButtons = Array.from(document.querySelectorAll(".diff-btn"));
  const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
  const bgOptionButtons = Array.from(document.querySelectorAll(".bg-option-btn"));
  const snakeOptionButtons = Array.from(document.querySelectorAll(".snake-option-btn"));
  const dotOptionButtons = Array.from(document.querySelectorAll(".dot-option-btn"));
  const dotShapeButtons = Array.from(document.querySelectorAll(".dot-shape-btn"));

  // ===== State =====
  let snake = [];
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let food = { x: 10, y: 10 };
  let score = 0;
  let highScore = 0;
  let coins = 0;
  let unlockedDifficulties = {
    easy: true,
    medium: false,
    hard: false,
    hardcore: false,
  };
  let difficulty = "easy";
  let gameMode = "classic";
  let running = false;
  let stepMs = DIFFICULTY_SETTINGS[difficulty].baseStepMs;
  let accumulator = 0;
  let lastTime = 0;
  let eatFx = 0;
  let boardBackground = "base";
  let snakeSkin = "base";
  let dotSkin = "base";
  let dotShape = "circle";

  const BACKGROUND_COLORS = {
    base: "#0b1118",
    green: "#0f1a10",
    yellow: "#1d1a0b",
    red: "#1a0c0c",
  };
  const SNAKE_COLORS = {
    base: { fill: "#41ff6b", glow: "rgba(65,255,107,0.45)" },
    green: { fill: "#35e05c", glow: "rgba(53,224,92,0.45)" },
    yellow: { fill: "#ffd84a", glow: "rgba(255,216,74,0.45)" },
    red: { fill: "#ff5a5a", glow: "rgba(255,90,90,0.45)" },
  };
  const DOT_COLORS = {
    base: "#ff4d5a",
    green: "#62ff7c",
    yellow: "#ffd84a",
    red: "#ff5a5a",
  };

  // ===== Audio =====
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function beep(freq = 520, duration = 0.07, type = "square", volume = 0.06) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  }

  // ===== Persistence =====
  function loadHighScore(mode) {
    const key = STORAGE_KEYS[mode] || STORAGE_KEYS.classic;
    const value = Number(localStorage.getItem(key) || 0);
    return Number.isFinite(value) ? value : 0;
  }

  function loadCoins() {
    const value = Number(localStorage.getItem(STORAGE_KEYS.coins) || 0);
    return Number.isFinite(value) ? value : 0;
  }

  function saveCoins(value) {
    localStorage.setItem(STORAGE_KEYS.coins, String(value));
  }

  function loadUnlockedDifficulties() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.unlockedDifficulties);
      if (!raw) return { ...unlockedDifficulties };
      const parsed = JSON.parse(raw);
      return {
        easy: true,
        medium: Boolean(parsed.medium),
        hard: Boolean(parsed.hard),
        hardcore: Boolean(parsed.hardcore),
      };
    } catch {
      return { ...unlockedDifficulties };
    }
  }

  function saveUnlockedDifficulties() {
    localStorage.setItem(STORAGE_KEYS.unlockedDifficulties, JSON.stringify(unlockedDifficulties));
  }

  function saveHighScore(mode, value) {
    const key = STORAGE_KEYS[mode] || STORAGE_KEYS.classic;
    localStorage.setItem(key, String(value));
  }

  function updateCoinsUI() {
    coinsEl.textContent = String(coins);
    updateDifficultyButtonsUI();
  }

  function updateDifficultyButtonsUI() {
    difficultyButtons.forEach((button) => {
      const key = button.dataset.difficulty;
      const unlocked = Boolean(unlockedDifficulties[key]);
      const cost = DIFFICULTY_COSTS[key] || 0;
      const baseLabel = DIFFICULTY_LABELS[key] || key;
      button.textContent = unlocked ? baseLabel : `${baseLabel} (${cost})`;
      button.classList.toggle("locked", !unlocked);
    });
  }

  function updateModeBestUI() {
    classicBestEl.textContent = String(loadHighScore("classic"));
    wrapBestEl.textContent = String(loadHighScore("wrap"));
  }

  function openDevTools() {
    if (running) return;
    devToolsScreen.classList.remove("hidden");
  }

  function closeDevTools() {
    devToolsScreen.classList.add("hidden");
  }

  function showMobilePopup(title, message) {
    popupTitleEl.textContent = title;
    popupMessageEl.textContent = message;
    mobilePopup.classList.remove("hidden");
  }

  function hideMobilePopup() {
    mobilePopup.classList.add("hidden");
  }

  function setStartTab(tabName) {
    const playActive = tabName === "play";
    const customizeActive = tabName === "customize";
    const optionsActive = tabName === "options";

    playTabPanel.classList.toggle("hidden", !playActive);
    customizeTabPanel.classList.toggle("hidden", !customizeActive);
    optionsTabPanel.classList.toggle("hidden", !optionsActive);

    tabPlayBtn.classList.toggle("active", playActive);
    tabCustomizeBtn.classList.toggle("active", customizeActive);
    tabOptionsBtn.classList.toggle("active", optionsActive);

    tabPlayBtn.setAttribute("aria-selected", playActive ? "true" : "false");
    tabCustomizeBtn.setAttribute("aria-selected", customizeActive ? "true" : "false");
    tabOptionsBtn.setAttribute("aria-selected", optionsActive ? "true" : "false");

    if (customizeActive) {
      setCustomizeMenu("categories");
    }
  }

  function setCustomizeMenu(menuName) {
    const showingBackground = menuName === "background";
    const showingSnake = menuName === "snake";
    const showingDots = menuName === "dots";
    customizeCategoriesPanel.classList.toggle("hidden", showingBackground || showingSnake || showingDots);
    customizeBackgroundPanel.classList.toggle("hidden", !showingBackground);
    customizeSnakePanel.classList.toggle("hidden", !showingSnake);
    customizeDotsPanel.classList.toggle("hidden", !showingDots);
  }

  function setBoardBackground(nextBackground) {
    if (!BACKGROUND_COLORS[nextBackground]) return;
    boardBackground = nextBackground;
    document.documentElement.style.setProperty("--dynamic-bg", BACKGROUND_COLORS[boardBackground]);
    bgOptionButtons.forEach((button) => {
      const isActive = button.dataset.bg === boardBackground;
      button.classList.toggle("active", isActive);
    });
    render();
  }

  function setSnakeSkin(nextSkin) {
    if (!SNAKE_COLORS[nextSkin]) return;
    snakeSkin = nextSkin;
    snakeOptionButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.snake === snakeSkin);
    });
    render();
  }

  function setDotSkin(nextSkin) {
    if (!DOT_COLORS[nextSkin]) return;
    dotSkin = nextSkin;
    dotOptionButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.dot === dotSkin);
    });
    render();
  }

  function setDotShape(nextShape) {
    if (!["circle", "square", "triangle", "hexagon"].includes(nextShape)) return;
    dotShape = nextShape;
    dotShapeButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.dotShape === dotShape);
    });
    render();
  }

  function setDotsSubmenu(menuName) {
    const showingColor = menuName === "color";
    dotsColorPanel.classList.toggle("hidden", !showingColor);
    dotsShapePanel.classList.toggle("hidden", showingColor);
    openDotsColorMenuBtn.classList.toggle("active", showingColor);
    openDotsShapeMenuBtn.classList.toggle("active", !showingColor);
  }

  // ===== Setup / Reset =====
  function resetGame() {
    snake = [
      { x: 6, y: 15 },
      { x: 5, y: 15 },
      { x: 4, y: 15 },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    stepMs = DIFFICULTY_SETTINGS[difficulty].baseStepMs;
    accumulator = 0;
    eatFx = 0;
    spawnFood();
    updateScoreUI();
  }

  function startGame() {
    initAudio();
    resetGame();
    running = true;
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function setDifficulty(nextDifficulty) {
    if (!DIFFICULTY_SETTINGS[nextDifficulty]) return;
    if (!unlockedDifficulties[nextDifficulty]) return;
    difficulty = nextDifficulty;
    difficultyButtons.forEach((button) => {
      const isActive = button.dataset.difficulty === difficulty;
      button.classList.toggle("active", isActive);
    });
  }

  function tryUnlockDifficulty(nextDifficulty) {
    if (unlockedDifficulties[nextDifficulty]) {
      setDifficulty(nextDifficulty);
      return;
    }

    const cost = DIFFICULTY_COSTS[nextDifficulty] || 0;
    if (coins < cost) {
      showMobilePopup("Moedas insuficientes", `Voce precisa de ${cost} moedas para desbloquear ${DIFFICULTY_LABELS[nextDifficulty]}.`);
      return;
    }

    coins -= cost;
    unlockedDifficulties[nextDifficulty] = true;
    saveCoins(coins);
    saveUnlockedDifficulties();
    updateCoinsUI();
    setDifficulty(nextDifficulty);
  }

  function setAllDifficultiesLocked(locked) {
    unlockedDifficulties.easy = true;
    unlockedDifficulties.medium = !locked;
    unlockedDifficulties.hard = !locked;
    unlockedDifficulties.hardcore = !locked;
    if (!unlockedDifficulties[difficulty]) {
      difficulty = "easy";
    }
    saveUnlockedDifficulties();
    setDifficulty(difficulty);
    updateDifficultyButtonsUI();
  }

  function resetAllProgress() {
    coins = 0;
    saveCoins(coins);
    saveHighScore("classic", 0);
    saveHighScore("wrap", 0);
    setAllDifficultiesLocked(true);
    highScore = loadHighScore(gameMode);
    updateScoreUI();
    updateCoinsUI();
    updateModeBestUI();
  }

  function setGameMode(nextMode) {
    if (nextMode !== "classic" && nextMode !== "wrap") return;
    gameMode = nextMode;
    highScore = loadHighScore(gameMode);
    modeButtons.forEach((button) => {
      const isActive = button.dataset.mode === gameMode;
      button.classList.toggle("active", isActive);
    });
    updateScoreUI();
  }

  function endGame() {
    running = false;
    if (navigator.vibrate) navigator.vibrate(120);
    beep(160, 0.15, "sawtooth", 0.08);

    const storedHighScore = loadHighScore(gameMode);
    if (score > storedHighScore) {
      highScore = score;
      saveHighScore(gameMode, highScore);
      updateModeBestUI();
    } else {
      highScore = storedHighScore;
    }
    const multiplier = COIN_MULTIPLIERS[difficulty] || 1;
    const gained = score * multiplier;
    coins += gained;
    saveCoins(coins);
    updateScoreUI();
    updateCoinsUI();

    finalScoreEl.textContent = String(score);
    coinsGainedEl.textContent = String(gained);
    totalCoinsEl.textContent = String(coins);
    finalHighScoreEl.textContent = String(highScore);
    gameOverScreen.classList.remove("hidden");
  }

  function backToMenu() {
    running = false;
    gameOverScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
    setStartTab("play");
  }

  // ===== Input (Swipe) =====
  let touchStartX = 0;
  let touchStartY = 0;
  const SWIPE_THRESHOLD = 24;

  function setDirection(dir) {
    // Prevent direct reverse direction.
    const reversing =
      dir.x === -direction.x &&
      dir.y === -direction.y;

    if (!reversing) {
      nextDirection = dir;
    }
  }

  function onTouchStart(event) {
    const t = event.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }

  function onTouchEnd(event) {
    event.preventDefault();
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;

    if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
    } else {
      setDirection(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
    }
  }

  function onKeyDown(event) {
    if (event.key === "ArrowUp") setDirection({ x: 0, y: -1 });
    if (event.key === "ArrowDown") setDirection({ x: 0, y: 1 });
    if (event.key === "ArrowLeft") setDirection({ x: -1, y: 0 });
    if (event.key === "ArrowRight") setDirection({ x: 1, y: 0 });
  }

  // ===== Game Logic =====
  function spawnFood() {
    let valid = false;
    while (!valid) {
      food.x = Math.floor(Math.random() * GRID_COLS);
      food.y = Math.floor(Math.random() * GRID_ROWS);
      valid = !snake.some((part) => part.x === food.x && part.y === food.y);
    }
  }

  function tick() {
    direction = nextDirection;

    const head = snake[0];
    const newHead = {
      x: head.x + direction.x,
      y: head.y + direction.y,
    };

    if (gameMode === "wrap") {
      wrapPosition(newHead);
    }

    if ((gameMode === "classic" && isWallCollision(newHead)) || isSelfCollision(newHead)) {
      endGame();
      return;
    }

    snake.unshift(newHead);

    if (newHead.x === food.x && newHead.y === food.y) {
      score += 1;
      stepMs = Math.max(MIN_STEP_MS, stepMs - SPEED_UP_MS);
      eatFx = 1;
      spawnFood();
      beep(760, 0.05, "triangle", 0.05);
    } else {
      snake.pop();
    }

    updateScoreUI();
  }

  function isWallCollision(pos) {
    return pos.x < 0 || pos.y < 0 || pos.x >= GRID_COLS || pos.y >= GRID_ROWS;
  }

  function isSelfCollision(pos) {
    return snake.some((part) => part.x === pos.x && part.y === pos.y);
  }

  function wrapPosition(pos) {
    if (pos.x < 0) pos.x = GRID_COLS - 1;
    else if (pos.x >= GRID_COLS) pos.x = 0;
    if (pos.y < 0) pos.y = GRID_ROWS - 1;
    else if (pos.y >= GRID_ROWS) pos.y = 0;
  }

  function updateScoreUI() {
    if (score > highScore) highScore = score;
    scoreEl.textContent = String(score);
    highScoreEl.textContent = String(highScore);
  }

  // ===== Render =====
  function drawGrid(cellW, cellH) {
    for (let x = 1; x < GRID_COLS; x++) {
      const px = x * cellW;
      const major = x % 3 === 0;
      ctx.strokeStyle = major ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)";
      ctx.lineWidth = major ? 1.3 : 1;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvas.height);
      ctx.stroke();
    }
    for (let y = 1; y < GRID_ROWS; y++) {
      const py = y * cellH;
      const major = y % 3 === 0;
      ctx.strokeStyle = major ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)";
      ctx.lineWidth = major ? 1.3 : 1;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(canvas.width, py);
      ctx.stroke();
    }
  }

  function render() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.floor(rect.width * dpr));
    const targetH = Math.max(1, Math.floor(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const cellW = canvas.width / GRID_COLS;
    const cellH = canvas.height / GRID_ROWS;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = BACKGROUND_COLORS[boardBackground];
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid(cellW, cellH);

    // Food
    const foodX = food.x * cellW + cellW / 2;
    const foodY = food.y * cellH + cellH / 2;
    const pulse = 1 + eatFx * 0.16;
    const radius = Math.min(cellW, cellH) * 0.28 * pulse;

    ctx.fillStyle = DOT_COLORS[dotSkin];
    drawFoodShape(foodX, foodY, radius);

    // Snake with glow.
    ctx.shadowBlur = 11;
    ctx.shadowColor = SNAKE_COLORS[snakeSkin].glow;
    ctx.fillStyle = SNAKE_COLORS[snakeSkin].fill;

    snake.forEach((part, index) => {
      const x = part.x * cellW;
      const y = part.y * cellH;
      const pad = index === 0 ? 1.8 : 2.4;
      roundRect(ctx, x + pad, y + pad, cellW - pad * 2, cellH - pad * 2, 6);
      ctx.fill();
    });

    ctx.shadowBlur = 0;

    if (eatFx > 0) {
      eatFx = Math.max(0, eatFx - 0.08);
    }
  }

  function roundRect(context, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function drawFoodShape(cx, cy, radius) {
    ctx.beginPath();
    if (dotShape === "circle") {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    } else if (dotShape === "square") {
      const side = radius * 2;
      ctx.rect(cx - radius, cy - radius, side, side);
    } else if (dotShape === "triangle") {
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx + radius, cy + radius);
      ctx.lineTo(cx - radius, cy + radius);
      ctx.closePath();
    } else if (dotShape === "hexagon") {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    ctx.fill();
  }

  // ===== Loop =====
  function loop(now) {
    if (!running) {
      render();
      return;
    }

    const delta = now - lastTime;
    lastTime = now;
    accumulator += delta;

    while (accumulator >= stepMs && running) {
      tick();
      accumulator -= stepMs;
    }

    render();
    requestAnimationFrame(loop);
  }

  // ===== Events =====
  difficultyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (running) return;
      tryUnlockDifficulty(button.dataset.difficulty);
    });
  });
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (running) return;
      setGameMode(button.dataset.mode);
    });
  });
  bgOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setBoardBackground(button.dataset.bg);
    });
  });
  snakeOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setSnakeSkin(button.dataset.snake);
    });
  });
  dotOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setDotSkin(button.dataset.dot);
    });
  });
  dotShapeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setDotShape(button.dataset.dotShape);
    });
  });

  playBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  backToMenuBtn.addEventListener("click", backToMenu);
  tabPlayBtn.addEventListener("click", () => setStartTab("play"));
  tabCustomizeBtn.addEventListener("click", () => setStartTab("customize"));
  tabOptionsBtn.addEventListener("click", () => setStartTab("options"));
  openBackgroundMenuBtn.addEventListener("click", () => setCustomizeMenu("background"));
  openSnakeMenuBtn.addEventListener("click", () => setCustomizeMenu("snake"));
  openDotsMenuBtn.addEventListener("click", () => setCustomizeMenu("dots"));
  openDotsColorMenuBtn.addEventListener("click", () => setDotsSubmenu("color"));
  openDotsShapeMenuBtn.addEventListener("click", () => setDotsSubmenu("shape"));
  backFromBackgroundBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  backFromSnakeBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  backFromDotsBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  popupOkBtn.addEventListener("click", hideMobilePopup);
  devToolsBtn.addEventListener("click", openDevTools);
  closeDevToolsBtn.addEventListener("click", closeDevTools);
  devAddCoinsBtn.addEventListener("click", () => {
    coins += 100000;
    saveCoins(coins);
    updateCoinsUI();
  });
  devUnlockAllBtn.addEventListener("click", () => {
    setAllDifficultiesLocked(false);
  });
  devLockAllBtn.addEventListener("click", () => {
    setAllDifficultiesLocked(true);
  });
  devResetAllBtn.addEventListener("click", () => {
    resetAllProgress();
  });
  window.addEventListener("keydown", onKeyDown);

  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchend", onTouchEnd, { passive: false });

  // Prevent page scrolling while swiping in mobile browsers.
  document.addEventListener(
    "touchmove",
    (event) => {
      event.preventDefault();
    },
    { passive: false }
  );

  window.addEventListener("resize", render);

  // Initial UI
  highScore = loadHighScore(gameMode);
  coins = loadCoins();
  unlockedDifficulties = loadUnlockedDifficulties();
  highScoreEl.textContent = String(highScore);
  updateCoinsUI();
  updateModeBestUI();
  if (!unlockedDifficulties[difficulty]) {
    difficulty = "easy";
  }
  setDifficulty(difficulty);
  setStartTab("play");
  setCustomizeMenu("categories");
  setBoardBackground("base");
  setSnakeSkin("base");
  setDotSkin("base");
  setDotShape("circle");
  setDotsSubmenu("color");
  render();
})();
