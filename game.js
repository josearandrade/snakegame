(() => {
  "use strict";

  // ===== Config =====
  const GRID_COLS = 18;
  const GRID_ROWS = 30;
  const DIFFICULTY_SETTINGS = {
    easy: { baseStepMs: 200 },
    medium: { baseStepMs: 200 },
    hard: { baseStepMs: 200 },
    hardcore: { baseStepMs: 200 },
  };
  const DIFFICULTY_OBSTACLES = {
    easy: 0,
    medium: 10,
    hard: 20,
    hardcore: 32,
  };
  const DIFFICULTY_COSTS = {
    easy: 0,
    medium: 25,
    hard: 75,
    hardcore: 150,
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
    unlockedStore: "snake_unlocked_store_v1",
    language: "snake_language_v1",
    upgrades: "snake_upgrades_v1",
  };

  // ===== DOM =====
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("highScore");
  const coinsEl = document.getElementById("coins");
  const livesEl = document.getElementById("lives");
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
  const pauseScreen = document.getElementById("pauseScreen");
  const pauseBtn = document.getElementById("pauseBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const exitPauseBtn = document.getElementById("exitPauseBtn");
  const mobilePopup = document.getElementById("mobilePopup");
  const popupTitleEl = document.getElementById("popupTitle");
  const popupMessageEl = document.getElementById("popupMessage");
  const popupOkBtn = document.getElementById("popupOkBtn");
  const mainMenuPanel = document.getElementById("mainMenuPanel");
  const playTabPanel = document.getElementById("playTabPanel");
  const openPlayMenuBtn = document.getElementById("openPlayMenuBtn");
  const openCustomizeBtn = document.getElementById("openCustomizeBtn");
  const openOptionsBtn = document.getElementById("openOptionsBtn");
  const speedSelect = document.getElementById("speedSelect");
  const backFromPlayBtn = document.getElementById("backFromPlayBtn");
  const customizeTabPanel = document.getElementById("customizeTabPanel");
  const optionsTabPanel = document.getElementById("optionsTabPanel");
  const backFromCustomizeBtn = document.getElementById("backFromCustomizeBtn");
  const backFromOptionsBtn = document.getElementById("backFromOptionsBtn");
  const customizeCategoriesPanel = document.getElementById("customizeCategoriesPanel");
  const customizeBackgroundPanel = document.getElementById("customizeBackgroundPanel");
  const customizeSnakePanel = document.getElementById("customizeSnakePanel");
  const customizeDotsPanel = document.getElementById("customizeDotsPanel");
  const customizeUpgradesPanel = document.getElementById("customizeUpgradesPanel");
  const openBackgroundMenuBtn = document.getElementById("openBackgroundMenuBtn");
  const openSnakeMenuBtn = document.getElementById("openSnakeMenuBtn");
  const openDotsMenuBtn = document.getElementById("openDotsMenuBtn");
  const openUpgradesMenuBtn = document.getElementById("openUpgradesMenuBtn");
  const openDotsColorMenuBtn = document.getElementById("openDotsColorMenuBtn");
  const openDotsShapeMenuBtn = document.getElementById("openDotsShapeMenuBtn");
  const dotsColorPanel = document.getElementById("dotsColorPanel");
  const dotsShapePanel = document.getElementById("dotsShapePanel");
  const backFromBackgroundBtn = document.getElementById("backFromBackgroundBtn");
  const backFromSnakeBtn = document.getElementById("backFromSnakeBtn");
  const backFromDotsBtn = document.getElementById("backFromDotsBtn");
  const backFromUpgradesBtn = document.getElementById("backFromUpgradesBtn");
  const buyPlusPointBtn = document.getElementById("buyPlusPointBtn");
  const plusPointLevelEl = document.getElementById("plusPointLevel");
  const buyMultiplierBtn = document.getElementById("buyMultiplierBtn");
  const multiplierLevelEl = document.getElementById("multiplierLevel");
  const buySpeedBtn = document.getElementById("buySpeedBtn");
  const speedLevelEl = document.getElementById("speedLevel");
  const buyLivesBtn = document.getElementById("buyLivesBtn");
  const livesLevelEl = document.getElementById("livesLevel");
  const playBtn = document.getElementById("playBtn");
  const restartBtn = document.getElementById("restartBtn");
  const backToMenuBtn = document.getElementById("backToMenuBtn");
  const classicBestEl = document.getElementById("classicBest");
  const wrapBestEl = document.getElementById("wrapBest");
  const difficultyButtons = Array.from(document.querySelectorAll(".diff-btn"));
  const modeButtons = Array.from(document.querySelectorAll(".mode-btn[data-mode]"));
  const bgOptionButtons = Array.from(document.querySelectorAll(".bg-option-btn"));
  const snakeOptionButtons = Array.from(document.querySelectorAll(".snake-option-btn"));
  const dotOptionButtons = Array.from(document.querySelectorAll(".dot-option-btn"));
  const dotShapeButtons = Array.from(document.querySelectorAll(".dot-shape-btn"));
  const langButtons = Array.from(document.querySelectorAll(".lang-btn"));

  // ===== State =====
  let snake = [];
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let foods = [];
  let obstacles = [];
  let score = 0;
  let highScore = 0;
  let coins = 0;
  let unlockedStore = {
    mode: { classic: true, wrap: false },
    difficulty: { easy: true, medium: false, hard: false, hardcore: false },
    background: { base: true, green: false, yellow: false, red: false },
    snake: { base: true, green: false, yellow: false, red: false },
    dotColor: { base: true, green: false, yellow: false, red: false },
    dotShape: { circle: true, square: false, triangle: false, hexagon: false },
  };
  let difficulty = "easy";
  let gameMode = "classic";
  let running = false;
  let paused = false;
  let stepMs = DIFFICULTY_SETTINGS[difficulty].baseStepMs;
  let accumulator = 0;
  let lastTime = 0;
  let eatFx = 0;
  let lives = 1;
  let boardBackground = "base";
  let snakeSkin = "base";
  let dotSkin = "base";
  let dotShape = "circle";
  let language = "pt-BR";
  let upgrades = { plusPointLevel: 0, multiplierLevel: 0, speedLevel: 0, livesLevel: 0 };
  let selectedSpeedLevel = 0;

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
  const MODE_COSTS = { classic: 0, wrap: 250 };
  // Progressive store prices by customization category.
  const BACKGROUND_COSTS = { base: 0, green: 60, yellow: 120, red: 180 };
  const SNAKE_COSTS = { base: 0, green: 80, yellow: 160, red: 240 };
  const DOT_COLOR_COSTS = { base: 0, green: 50, yellow: 100, red: 150 };
  const DOT_SHAPE_COSTS = { circle: 0, square: 70, triangle: 140, hexagon: 210 };
  const PLUS_POINT_UPGRADE_COSTS = [120, 240, 420, 700];
  const MULTIPLIER_UPGRADE_COSTS = [200, 320, 460, 620, 800, 1000, 1220, 1460, 1720];
  const LIVES_UPGRADE_COSTS = [900, 1800];
  const DIFFICULTY_NAME_KEYS = {
    easy: "difficulty_easy",
    medium: "difficulty_medium",
    hard: "difficulty_hard",
    hardcore: "difficulty_hardcore",
  };
  const MODE_NAME_KEYS = {
    classic: "mode_classic",
    wrap: "mode_wrap",
  };
  const COLOR_NAME_KEYS = {
    base: "color_base",
    green: "color_green",
    yellow: "color_yellow",
    red: "color_red",
  };
  const SHAPE_NAME_KEYS = {
    circle: "shape_circle",
    square: "shape_square",
    triangle: "shape_triangle",
    hexagon: "shape_hexagon",
  };

  function tx(key, params) {
    if (window.i18n && typeof window.i18n.t === "function") {
      return window.i18n.t(key, params);
    }
    return key;
  }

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

  function loadUnlockedStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.unlockedStore);
      if (!raw) return JSON.parse(JSON.stringify(unlockedStore));
      const parsed = JSON.parse(raw);
      return {
        mode: { classic: true, wrap: Boolean(parsed?.mode?.wrap) },
        difficulty: {
          easy: true,
          medium: Boolean(parsed?.difficulty?.medium),
          hard: Boolean(parsed?.difficulty?.hard),
          hardcore: Boolean(parsed?.difficulty?.hardcore),
        },
        background: {
          base: true,
          green: Boolean(parsed?.background?.green),
          yellow: Boolean(parsed?.background?.yellow),
          red: Boolean(parsed?.background?.red),
        },
        snake: {
          base: true,
          green: Boolean(parsed?.snake?.green),
          yellow: Boolean(parsed?.snake?.yellow),
          red: Boolean(parsed?.snake?.red),
        },
        dotColor: {
          base: true,
          green: Boolean(parsed?.dotColor?.green),
          yellow: Boolean(parsed?.dotColor?.yellow),
          red: Boolean(parsed?.dotColor?.red),
        },
        dotShape: {
          circle: true,
          square: Boolean(parsed?.dotShape?.square),
          triangle: Boolean(parsed?.dotShape?.triangle),
          hexagon: Boolean(parsed?.dotShape?.hexagon),
        },
      };
    } catch {
      return JSON.parse(JSON.stringify(unlockedStore));
    }
  }

  function saveUnlockedStore() {
    localStorage.setItem(STORAGE_KEYS.unlockedStore, JSON.stringify(unlockedStore));
  }

  function loadLanguage() {
    const value = localStorage.getItem(STORAGE_KEYS.language);
    if (value === "en" || value === "es" || value === "pt-BR") return value;
    return "pt-BR";
  }

  function loadUpgrades() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.upgrades);
      if (!raw) return { plusPointLevel: 0, multiplierLevel: 0, speedLevel: 0, livesLevel: 0 };
      const parsed = JSON.parse(raw);
      const plusLvl = Number(parsed?.plusPointLevel || 0);
      const multLvl = Number(parsed?.multiplierLevel || 0);
      const speedLvl = Number(parsed?.speedLevel || 0);
      const livesLvl = Number(parsed?.livesLevel || 0);
      return {
        plusPointLevel: Math.min(4, Math.max(0, plusLvl)),
        multiplierLevel: Math.min(9, Math.max(0, multLvl)),
        speedLevel: Math.min(30, Math.max(0, speedLvl)),
        livesLevel: Math.min(2, Math.max(0, livesLvl)),
      };
    } catch {
      return { plusPointLevel: 0, multiplierLevel: 0, speedLevel: 0, livesLevel: 0 };
    }
  }

  function saveUpgrades() {
    localStorage.setItem(STORAGE_KEYS.upgrades, JSON.stringify(upgrades));
  }

  function saveLanguage(value) {
    localStorage.setItem(STORAGE_KEYS.language, value);
  }

  function saveHighScore(mode, value) {
    const key = STORAGE_KEYS[mode] || STORAGE_KEYS.classic;
    localStorage.setItem(key, String(value));
  }

  function updateCoinsUI() {
    coinsEl.textContent = String(coins);
    updateDifficultyButtonsUI();
  }

  function updateLivesUI(lostLifeIndex = null) {
    const maxLives = 1 + upgrades.livesLevel;
    livesEl.innerHTML = "";
    for (let i = 1; i <= maxLives; i++) {
      const heart = document.createElement("span");
      heart.className = i <= lives ? "life-heart" : "life-heart off";
      if (lostLifeIndex === i) {
        heart.classList.add("lost");
      }
      heart.textContent = "❤";
      livesEl.appendChild(heart);
    }
  }

  function updateDifficultyButtonsUI() {
    difficultyButtons.forEach((button) => {
      const key = button.dataset.difficulty;
      const unlocked = Boolean(unlockedStore.difficulty[key]);
      const cost = DIFFICULTY_COSTS[key] || 0;
      const baseLabel = tx(DIFFICULTY_NAME_KEYS[key] || key);
      button.textContent = unlocked ? baseLabel : tx("locked_with_cost", { label: baseLabel, cost });
      button.classList.toggle("locked", !unlocked);
    });
    modeButtons.forEach((button) => {
      const key = button.dataset.mode;
      const unlocked = Boolean(unlockedStore.mode[key]);
      const baseLabel = tx(MODE_NAME_KEYS[key] || key);
      const cost = MODE_COSTS[key] || 0;
      button.textContent = unlocked ? baseLabel : tx("locked_with_cost", { label: baseLabel, cost });
      button.classList.toggle("locked", !unlocked);
    });
    bgOptionButtons.forEach((button) => {
      const key = button.dataset.bg;
      const unlocked = Boolean(unlockedStore.background[key]);
      const cost = BACKGROUND_COSTS[key] || 0;
      const base = tx(COLOR_NAME_KEYS[key] || key);
      button.textContent = unlocked ? base : tx("locked_with_cost", { label: base, cost });
      button.classList.toggle("locked", !unlocked);
    });
    snakeOptionButtons.forEach((button) => {
      const key = button.dataset.snake;
      const unlocked = Boolean(unlockedStore.snake[key]);
      const cost = SNAKE_COSTS[key] || 0;
      const base = tx(COLOR_NAME_KEYS[key] || key);
      button.textContent = unlocked ? base : tx("locked_with_cost", { label: base, cost });
      button.classList.toggle("locked", !unlocked);
    });
    dotOptionButtons.forEach((button) => {
      const key = button.dataset.dot;
      const unlocked = Boolean(unlockedStore.dotColor[key]);
      const cost = DOT_COLOR_COSTS[key] || 0;
      const base = tx(COLOR_NAME_KEYS[key] || key);
      button.textContent = unlocked ? base : tx("locked_with_cost", { label: base, cost });
      button.classList.toggle("locked", !unlocked);
    });
    dotShapeButtons.forEach((button) => {
      const key = button.dataset.dotShape;
      const unlocked = Boolean(unlockedStore.dotShape[key]);
      const cost = DOT_SHAPE_COSTS[key] || 0;
      const base = tx(SHAPE_NAME_KEYS[key] || key);
      button.textContent = unlocked ? base : tx("locked_with_cost", { label: base, cost });
      button.classList.toggle("locked", !unlocked);
    });
  }

  function updateModeBestUI() {
    classicBestEl.textContent = String(loadHighScore("classic"));
    wrapBestEl.textContent = String(loadHighScore("wrap"));
  }

  function updateUpgradesUI() {
    plusPointLevelEl.textContent = `+${upgrades.plusPointLevel}`;
    if (upgrades.plusPointLevel >= 4) {
      buyPlusPointBtn.textContent = tx("max_level_reached");
      buyPlusPointBtn.disabled = true;
    } else {
      const nextCost = PLUS_POINT_UPGRADE_COSTS[upgrades.plusPointLevel];
      buyPlusPointBtn.disabled = false;
      buyPlusPointBtn.textContent = tx("locked_with_cost", {
        label: tx("buy_next_level"),
        cost: nextCost,
      });
    }

    multiplierLevelEl.textContent = `+${upgrades.multiplierLevel}x`;
    if (upgrades.multiplierLevel >= 9) {
      buyMultiplierBtn.textContent = tx("max_level_reached");
      buyMultiplierBtn.disabled = true;
    } else {
      const nextMultiplierCost = MULTIPLIER_UPGRADE_COSTS[upgrades.multiplierLevel];
      buyMultiplierBtn.disabled = false;
      buyMultiplierBtn.textContent = tx("locked_with_cost", {
        label: tx("buy_next_level"),
        cost: nextMultiplierCost,
      });
    }

    speedLevelEl.textContent = `+${upgrades.speedLevel}x`;
    if (upgrades.speedLevel >= 30) {
      buySpeedBtn.textContent = tx("max_level_reached");
      buySpeedBtn.disabled = true;
    } else {
      const nextSpeedCost = getSpeedUpgradeCost(upgrades.speedLevel);
      buySpeedBtn.disabled = false;
      buySpeedBtn.textContent = tx("locked_with_cost", {
        label: tx("buy_next_level"),
        cost: nextSpeedCost,
      });
    }

    livesLevelEl.textContent = `+${upgrades.livesLevel}`;
    if (upgrades.livesLevel >= 2) {
      buyLivesBtn.textContent = tx("max_level_reached");
      buyLivesBtn.disabled = true;
    } else {
      const nextLivesCost = LIVES_UPGRADE_COSTS[upgrades.livesLevel];
      buyLivesBtn.disabled = false;
      buyLivesBtn.textContent = tx("locked_with_cost", {
        label: tx("buy_next_level"),
        cost: nextLivesCost,
      });
    }
  }

  function getSpeedMultiplier() {
    // Each speed level now adds +0.2x (80% less than before).
    // level 0 => 1.0x, level 1 => 1.2x ... level 30 => 7.0x.
    return getSpeedMultiplierFromLevel(selectedSpeedLevel);
  }

  function getSpeedMultiplierFromLevel(level) {
    return 1 + level * 0.2;
  }

  function formatSpeedLabel(level) {
    const value = getSpeedMultiplierFromLevel(level);
    return `${Number(value.toFixed(1))}x`;
  }

  function updateSpeedSelectionUI() {
    const maxUnlockedLevel = upgrades.speedLevel;
    if (selectedSpeedLevel > maxUnlockedLevel) {
      selectedSpeedLevel = maxUnlockedLevel;
    }
    speedSelect.innerHTML = "";
    for (let level = 0; level <= maxUnlockedLevel; level++) {
      const option = document.createElement("option");
      option.value = String(level);
      option.textContent = formatSpeedLabel(level);
      if (level === selectedSpeedLevel) option.selected = true;
      speedSelect.appendChild(option);
    }
  }

  function getSpeedUpgradeCost(level) {
    return 260 + level * 120;
  }

  function getPointMultiplier() {
    // Level 0 => 1x, level 1 => 2x ... level 9 => 10x.
    return 1 + upgrades.multiplierLevel;
  }

  function getMinStepMsForCurrentSpeed() {
    return MIN_STEP_MS / getSpeedMultiplier();
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === "es" ? "es" : (nextLanguage === "en" ? "en" : "pt-BR");
    saveLanguage(language);
    if (window.i18n && typeof window.i18n.setLanguage === "function") {
      window.i18n.setLanguage(language);
    }
    langButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.lang === language);
    });
    pauseBtn.setAttribute("aria-label", tx("pause"));
    updateDifficultyButtonsUI();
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

  function setStartView(viewName) {
    const menuActive = viewName === "menu";
    const playActive = viewName === "play";
    const customizeActive = viewName === "customize";
    const optionsActive = viewName === "options";

    mainMenuPanel.classList.toggle("hidden", !menuActive);
    playTabPanel.classList.toggle("hidden", !playActive);
    customizeTabPanel.classList.toggle("hidden", !customizeActive);
    optionsTabPanel.classList.toggle("hidden", !optionsActive);

    if (customizeActive) {
      setCustomizeMenu("categories");
    }
    if (playActive) {
      updateSpeedSelectionUI();
    }
  }

  function setCustomizeMenu(menuName) {
    const showingBackground = menuName === "background";
    const showingSnake = menuName === "snake";
    const showingDots = menuName === "dots";
    const showingUpgrades = menuName === "upgrades";
    customizeCategoriesPanel.classList.toggle("hidden", showingBackground || showingSnake || showingDots || showingUpgrades);
    customizeBackgroundPanel.classList.toggle("hidden", !showingBackground);
    customizeSnakePanel.classList.toggle("hidden", !showingSnake);
    customizeDotsPanel.classList.toggle("hidden", !showingDots);
    customizeUpgradesPanel.classList.toggle("hidden", !showingUpgrades);
    if (showingUpgrades) updateUpgradesUI();
  }

  function setBoardBackground(nextBackground) {
    if (!BACKGROUND_COLORS[nextBackground]) return;
    if (!unlockedStore.background[nextBackground]) return;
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
    if (!unlockedStore.snake[nextSkin]) return;
    snakeSkin = nextSkin;
    snakeOptionButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.snake === snakeSkin);
    });
    render();
  }

  function setDotSkin(nextSkin) {
    if (!DOT_COLORS[nextSkin]) return;
    if (!unlockedStore.dotColor[nextSkin]) return;
    dotSkin = nextSkin;
    dotOptionButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.dot === dotSkin);
    });
    render();
  }

  function setDotShape(nextShape) {
    if (!["circle", "square", "triangle", "hexagon"].includes(nextShape)) return;
    if (!unlockedStore.dotShape[nextShape]) return;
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
    stepMs = DIFFICULTY_SETTINGS[difficulty].baseStepMs / getSpeedMultiplier();
    lives = 1 + upgrades.livesLevel;
    accumulator = 0;
    eatFx = 0;
    resetObstacles();
    resetFoods();
    updateScoreUI();
    updateLivesUI();
  }

  function startGame() {
    initAudio();
    resetGame();
    running = true;
    paused = false;
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    pauseBtn.classList.remove("hidden");
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function setDifficulty(nextDifficulty) {
    if (!DIFFICULTY_SETTINGS[nextDifficulty]) return;
    if (!unlockedStore.difficulty[nextDifficulty]) return;
    difficulty = nextDifficulty;
    difficultyButtons.forEach((button) => {
      const isActive = button.dataset.difficulty === difficulty;
      button.classList.toggle("active", isActive);
    });
  }

  function tryUnlockDifficulty(nextDifficulty) {
    if (unlockedStore.difficulty[nextDifficulty]) {
      setDifficulty(nextDifficulty);
      return;
    }

    const cost = DIFFICULTY_COSTS[nextDifficulty] || 0;
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: tx(DIFFICULTY_NAME_KEYS[nextDifficulty]) })
      );
      return;
    }

    coins -= cost;
    unlockedStore.difficulty[nextDifficulty] = true;
    saveCoins(coins);
    saveUnlockedStore();
    updateCoinsUI();
    setDifficulty(nextDifficulty);
  }

  function tryUnlockStoreItem(type, key, costs, label, onSelect) {
    if (unlockedStore[type][key]) {
      onSelect(key);
      return;
    }
    const cost = costs[key] || 0;
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: label })
      );
      return;
    }
    coins -= cost;
    unlockedStore[type][key] = true;
    saveCoins(coins);
    saveUnlockedStore();
    updateCoinsUI();
    onSelect(key);
  }

  function setAllStoreLocked(locked) {
    unlockedStore.mode = { classic: true, wrap: !locked };
    unlockedStore.difficulty = { easy: true, medium: !locked, hard: !locked, hardcore: !locked };
    unlockedStore.background = { base: true, green: !locked, yellow: !locked, red: !locked };
    unlockedStore.snake = { base: true, green: !locked, yellow: !locked, red: !locked };
    unlockedStore.dotColor = { base: true, green: !locked, yellow: !locked, red: !locked };
    unlockedStore.dotShape = { circle: true, square: !locked, triangle: !locked, hexagon: !locked };
    if (!unlockedStore.difficulty[difficulty]) {
      difficulty = "easy";
    }
    if (!unlockedStore.mode[gameMode]) {
      gameMode = "classic";
    }
    saveUnlockedStore();
    setDifficulty(difficulty);
    setGameMode(gameMode);
    updateDifficultyButtonsUI();
  }

  function resetAllProgress() {
    coins = 0;
    saveCoins(coins);
    saveHighScore("classic", 0);
    saveHighScore("wrap", 0);
    upgrades.plusPointLevel = 0;
    upgrades.multiplierLevel = 0;
    upgrades.speedLevel = 0;
    upgrades.livesLevel = 0;
    saveUpgrades();
    setAllStoreLocked(true);
    highScore = loadHighScore(gameMode);
    updateScoreUI();
    updateCoinsUI();
    updateModeBestUI();
    updateUpgradesUI();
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
    paused = false;
    pauseBtn.classList.add("hidden");
    pauseScreen.classList.add("hidden");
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
    paused = false;
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    pauseBtn.classList.add("hidden");
    startScreen.classList.remove("hidden");
    setStartView("menu");
  }

  function pauseGame() {
    if (!running || paused) return;
    paused = true;
    pauseScreen.classList.remove("hidden");
  }

  function resumeGame() {
    if (!running || !paused) return;
    paused = false;
    pauseScreen.classList.add("hidden");
    lastTime = performance.now();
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
  function getTargetFoodCount() {
    // Upgrade +1 ponto increases simultaneous collectible dots.
    // Level 0 => 1 dot, level 4 => 5 dots.
    return 1 + upgrades.plusPointLevel;
  }

  function spawnFood() {
    let attempts = 0;
    while (attempts < 500) {
      attempts += 1;
      const candidate = {
        x: Math.floor(Math.random() * GRID_COLS),
        y: Math.floor(Math.random() * GRID_ROWS),
      };
      const blockedBySnake = snake.some((part) => part.x === candidate.x && part.y === candidate.y);
      const blockedByFood = foods.some((point) => point.x === candidate.x && point.y === candidate.y);
      const blockedByObstacle = obstacles.some((obstacle) => obstacle.x === candidate.x && obstacle.y === candidate.y);
      if (!blockedBySnake && !blockedByFood && !blockedByObstacle) {
        foods.push(candidate);
        return;
      }
    }
  }

  function resetObstacles() {
    obstacles = [];
    const target = DIFFICULTY_OBSTACLES[difficulty] || 0;
    let attempts = 0;
    while (obstacles.length < target && attempts < 2000) {
      attempts += 1;
      const candidate = {
        x: Math.floor(Math.random() * GRID_COLS),
        y: Math.floor(Math.random() * GRID_ROWS),
      };
      const blockedBySnake = snake.some((part) => part.x === candidate.x && part.y === candidate.y);
      const blockedByObstacle = obstacles.some((obstacle) => obstacle.x === candidate.x && obstacle.y === candidate.y);
      if (!blockedBySnake && !blockedByObstacle) {
        obstacles.push(candidate);
      }
    }
  }

  function syncFoodCount() {
    const target = getTargetFoodCount();
    while (foods.length < target) spawnFood();
    while (foods.length > target) foods.pop();
  }

  function resetFoods() {
    foods = [];
    syncFoodCount();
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

    if ((gameMode === "classic" && isWallCollision(newHead)) || isSelfCollision(newHead) || isObstacleCollision(newHead)) {
      if (!consumeLifeOrEndGame()) return;
      return;
    }

    snake.unshift(newHead);

    const eatenIndex = foods.findIndex((point) => point.x === newHead.x && point.y === newHead.y);
    if (eatenIndex !== -1) {
      score += getPointMultiplier();
      stepMs = Math.max(getMinStepMsForCurrentSpeed(), stepMs - SPEED_UP_MS);
      eatFx = 1;
      foods.splice(eatenIndex, 1);
      syncFoodCount();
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

  function isObstacleCollision(pos) {
    return obstacles.some((obstacle) => obstacle.x === pos.x && obstacle.y === pos.y);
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

  function getSafeRespawnSnake() {
    const length = 3;
    for (let y = 1; y < GRID_ROWS - 1; y++) {
      for (let x = length; x < GRID_COLS - 1; x++) {
        const candidate = [
          { x, y },
          { x: x - 1, y },
          { x: x - 2, y },
        ];
        const blockedByObstacle = candidate.some((part) =>
          obstacles.some((obstacle) => obstacle.x === part.x && obstacle.y === part.y)
        );
        const blockedByFood = candidate.some((part) =>
          foods.some((point) => point.x === part.x && point.y === part.y)
        );
        if (!blockedByObstacle && !blockedByFood) return candidate;
      }
    }
    return [
      { x: 6, y: 15 },
      { x: 5, y: 15 },
      { x: 4, y: 15 },
    ];
  }

  function consumeLifeOrEndGame() {
    if (lives <= 1) {
      endGame();
      return false;
    }
    // Keep current progress on revive.
    // Score (fruits already eaten) and current speed are preserved.
    const currentScore = score;
    const currentStepMs = stepMs;
    const lostLifeIndex = lives;
    lives -= 1;
    updateLivesUI(lostLifeIndex);

    // Reset only the snake body to initial length.
    snake = getSafeRespawnSnake();
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    accumulator = 0;
    score = currentScore;
    stepMs = currentStepMs;
    updateScoreUI();
    beep(260, 0.08, "square", 0.05);
    if (navigator.vibrate) navigator.vibrate(60);
    return false;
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

    // Obstacles
    ctx.fillStyle = "rgba(210,225,245,0.34)";
    obstacles.forEach((obstacle) => {
      const x = obstacle.x * cellW;
      const y = obstacle.y * cellH;
      const pad = 2.8;
      roundRect(ctx, x + pad, y + pad, cellW - pad * 2, cellH - pad * 2, 4);
      ctx.fill();
    });

    // Foods
    const pulse = 1 + eatFx * 0.16;
    const radius = Math.min(cellW, cellH) * 0.28 * pulse;
    ctx.fillStyle = DOT_COLORS[dotSkin];
    foods.forEach((foodPoint) => {
      const foodX = foodPoint.x * cellW + cellW / 2;
      const foodY = foodPoint.y * cellH + cellH / 2;
      drawFoodShape(foodX, foodY, radius);
    });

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
    if (paused) {
      render();
      requestAnimationFrame(loop);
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
      const key = button.dataset.mode;
      const label = tx(MODE_NAME_KEYS[key] || key);
      tryUnlockStoreItem("mode", key, MODE_COSTS, label, setGameMode);
    });
  });
  bgOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.bg;
      tryUnlockStoreItem("background", key, BACKGROUND_COSTS, `${tx("background")} ${tx(COLOR_NAME_KEYS[key])}`, setBoardBackground);
    });
  });
  snakeOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.snake;
      tryUnlockStoreItem("snake", key, SNAKE_COSTS, `${tx("snake")} ${tx(COLOR_NAME_KEYS[key])}`, setSnakeSkin);
    });
  });
  dotOptionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.dot;
      tryUnlockStoreItem("dotColor", key, DOT_COLOR_COSTS, `${tx("dots")} ${tx(COLOR_NAME_KEYS[key])}`, setDotSkin);
    });
  });
  dotShapeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.dotShape;
      tryUnlockStoreItem("dotShape", key, DOT_SHAPE_COSTS, `${tx("shapes")} ${tx(SHAPE_NAME_KEYS[key])}`, setDotShape);
    });
  });
  buyPlusPointBtn.addEventListener("click", () => {
    if (upgrades.plusPointLevel >= 4) return;
    const cost = PLUS_POINT_UPGRADE_COSTS[upgrades.plusPointLevel];
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: tx("upgrade_plus_points") })
      );
      return;
    }
    coins -= cost;
    upgrades.plusPointLevel += 1;
    saveCoins(coins);
    saveUpgrades();
    syncFoodCount();
    updateCoinsUI();
    updateUpgradesUI();
  });
  buyMultiplierBtn.addEventListener("click", () => {
    if (upgrades.multiplierLevel >= 9) return;
    const cost = MULTIPLIER_UPGRADE_COSTS[upgrades.multiplierLevel];
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: tx("upgrade_multiplier") })
      );
      return;
    }
    coins -= cost;
    upgrades.multiplierLevel += 1;
    saveCoins(coins);
    saveUpgrades();
    updateCoinsUI();
    updateUpgradesUI();
  });
  buySpeedBtn.addEventListener("click", () => {
    if (upgrades.speedLevel >= 30) return;
    const cost = getSpeedUpgradeCost(upgrades.speedLevel);
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: tx("upgrade_speed") })
      );
      return;
    }
    coins -= cost;
    upgrades.speedLevel += 1;
    saveCoins(coins);
    saveUpgrades();
    if (selectedSpeedLevel === upgrades.speedLevel - 1) {
      selectedSpeedLevel = upgrades.speedLevel;
    }
    updateSpeedSelectionUI();
    updateCoinsUI();
    updateUpgradesUI();
  });
  buyLivesBtn.addEventListener("click", () => {
    if (upgrades.livesLevel >= 2) return;
    const cost = LIVES_UPGRADE_COSTS[upgrades.livesLevel];
    if (coins < cost) {
      showMobilePopup(
        tx("insufficient_coins"),
        tx("need_coins_unlock", { cost, item: tx("upgrade_lives") })
      );
      return;
    }
    coins -= cost;
    upgrades.livesLevel += 1;
    saveCoins(coins);
    saveUpgrades();
    updateCoinsUI();
    updateUpgradesUI();
    updateLivesUI();
  });

  playBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  backToMenuBtn.addEventListener("click", backToMenu);
  pauseBtn.addEventListener("click", pauseGame);
  resumeBtn.addEventListener("click", resumeGame);
  exitPauseBtn.addEventListener("click", backToMenu);
  openPlayMenuBtn.addEventListener("click", () => setStartView("play"));
  openCustomizeBtn.addEventListener("click", () => setStartView("customize"));
  openOptionsBtn.addEventListener("click", () => setStartView("options"));
  backFromPlayBtn.addEventListener("click", () => setStartView("menu"));
  backFromCustomizeBtn.addEventListener("click", () => setStartView("menu"));
  backFromOptionsBtn.addEventListener("click", () => setStartView("menu"));
  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.lang);
    });
  });
  speedSelect.addEventListener("change", () => {
    const nextLevel = Number(speedSelect.value);
    if (!Number.isFinite(nextLevel)) return;
    selectedSpeedLevel = Math.min(upgrades.speedLevel, Math.max(0, Math.floor(nextLevel)));
    updateSpeedSelectionUI();
  });
  openBackgroundMenuBtn.addEventListener("click", () => setCustomizeMenu("background"));
  openSnakeMenuBtn.addEventListener("click", () => setCustomizeMenu("snake"));
  openDotsMenuBtn.addEventListener("click", () => setCustomizeMenu("dots"));
  openUpgradesMenuBtn.addEventListener("click", () => setCustomizeMenu("upgrades"));
  openDotsColorMenuBtn.addEventListener("click", () => setDotsSubmenu("color"));
  openDotsShapeMenuBtn.addEventListener("click", () => setDotsSubmenu("shape"));
  backFromBackgroundBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  backFromSnakeBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  backFromDotsBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  backFromUpgradesBtn.addEventListener("click", () => setCustomizeMenu("categories"));
  popupOkBtn.addEventListener("click", hideMobilePopup);
  devToolsBtn.addEventListener("click", openDevTools);
  closeDevToolsBtn.addEventListener("click", closeDevTools);
  devAddCoinsBtn.addEventListener("click", () => {
    coins += 100000;
    saveCoins(coins);
    updateCoinsUI();
  });
  devUnlockAllBtn.addEventListener("click", () => {
    setAllStoreLocked(false);
  });
  devLockAllBtn.addEventListener("click", () => {
    setAllStoreLocked(true);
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
  Promise.resolve(window.i18n?.init?.()).then(() => {
    highScore = loadHighScore(gameMode);
    coins = loadCoins();
  unlockedStore = loadUnlockedStore();
    upgrades = loadUpgrades();
    language = window.i18n?.getLanguage?.() || loadLanguage();
    highScoreEl.textContent = String(highScore);
    updateCoinsUI();
    updateModeBestUI();
    if (!unlockedStore.difficulty[difficulty]) {
      difficulty = "easy";
    }
    if (!unlockedStore.mode[gameMode]) {
      gameMode = "classic";
    }
    setDifficulty(difficulty);
    setGameMode(gameMode);
    setStartView("menu");
    setCustomizeMenu("categories");
    setBoardBackground("base");
    setSnakeSkin("base");
    setDotSkin("base");
    setDotShape("circle");
    setDotsSubmenu("color");
    updateUpgradesUI();
    selectedSpeedLevel = upgrades.speedLevel;
    updateSpeedSelectionUI();
    lives = 1 + upgrades.livesLevel;
    updateLivesUI();
    setLanguage(language);
    pauseBtn.classList.add("hidden");
    render();
  });
})();
