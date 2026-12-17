(() => {
  "use strict";

  const frame = document.getElementById("gameFrame");
  const results = document.getElementById("results");
  const summary = document.getElementById("summary");
  let passed = 0;
  let failed = 0;

  function test(name, run) {
    const item = document.createElement("li");
    try {
      run();
      item.className = "pass";
      item.textContent = `PASS: ${name}`;
      passed++;
    } catch (error) {
      item.className = "fail";
      item.textContent = `FAIL: ${name} - ${error.message}`;
      failed++;
    }
    results.appendChild(item);
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  frame.addEventListener("load", () => {
    const gameWindow = frame.contentWindow;
    const game = gameWindow.__pcbGame;
    const levels = gameWindow.PCB_LEVELS;

    if (!game || !levels) {
      summary.textContent = "The game fixture did not initialize.";
      summary.className = "fail";
      return;
    }

    test("all sector tile coordinates stay inside their boards", () => {
      assert(levels.length === 10, "expected ten sectors");
      for (const level of levels) {
        assert(level.cols > 0 && level.rows > 0, `invalid dimensions in sector ${level.id}`);
        for (const tile of level.tiles) {
          assert(tile.r >= 0 && tile.r < level.rows, `row outside sector ${level.id}`);
          assert(tile.c >= 0 && tile.c < level.cols, `column outside sector ${level.id}`);
        }
      }
    });

    test("every sector initializes cores and a flow simulation", () => {
      for (let index = 0; index < levels.length; index++) {
        game.loadLevel(index, false);
        assert(game.sim.totalCores > 0, `sector ${index + 1} has no cores`);
        assert(typeof game.sim.channels.get === "function", `sector ${index + 1} has no flow map`);
      }
    });

    test("saved progress ignores malformed and unknown records", () => {
      const key = "pcb_progress_v1";
      const previous = gameWindow.localStorage.getItem(key);
      try {
        gameWindow.localStorage.setItem(key, JSON.stringify({
          completed: {
            1: { bestMoves: 5, stars: 2 },
            2: { bestMoves: -1, stars: 4 },
            99: { bestMoves: 1, stars: 3 }
          }
        }));
        const progress = game.loadProgress();
        assert(progress.completed[1].bestMoves === 5, "valid progress was not retained");
        assert(Object.keys(progress.completed).length === 1, "invalid records were retained");
      } finally {
        if (previous === null) gameWindow.localStorage.removeItem(key);
        else gameWindow.localStorage.setItem(key, previous);
      }
    });

    test("audio settings clamp volume and recover from invalid JSON", () => {
      const key = "pcb_audio_v1";
      const previous = gameWindow.localStorage.getItem(key);
      try {
        gameWindow.localStorage.setItem(key, JSON.stringify({ enabled: false, volume: 2 }));
        const clamped = game.loadAudioSettings();
        assert(clamped.enabled === false && clamped.volume === 1, "volume was not clamped");
        gameWindow.localStorage.setItem(key, "{");
        const fallback = game.loadAudioSettings();
        assert(fallback.enabled === true && fallback.volume === 0.38, "defaults were not restored");
      } finally {
        if (previous === null) gameWindow.localStorage.removeItem(key);
        else gameWindow.localStorage.setItem(key, previous);
      }
    });

    test("player stops at solid blocks and can move along their edge", () => {
      game.loadLevel(0, false);
      const player = game.player;
      player.x = 197.8;
      player.y = 180;
      player.vx = 0;
      player.vy = 0;
      game.keys.clear();
      game.keys.add("d");
      game.keys.add("s");
      for (let step = 0; step < 80; step++) game.updatePlayer(0.05);
      assert(player.y > 180, "player could not slide along a block");
      assert(!game.playerCollidesAt(player.x, player.y), "player ended inside solid geometry");
      game.keys.clear();
    });

    test("high-density canvas uses a scaled backing store", () => {
      const previous = Object.getOwnPropertyDescriptor(gameWindow, "devicePixelRatio");
      try {
        Object.defineProperty(gameWindow, "devicePixelRatio", { configurable: true, value: 2 });
        game.configureCanvasResolution();
        assert(game.canvas.width === 1920 && game.canvas.height === 1200, "canvas backing store was not scaled");
        assert(game.ctx.getTransform().a === 2, "drawing context was not scaled");
      } finally {
        if (previous) Object.defineProperty(gameWindow, "devicePixelRatio", previous);
        else delete gameWindow.devicePixelRatio;
        game.configureCanvasResolution();
      }
    });

    test("reduced-motion mode suppresses decorative particles and walking animation", () => {
      const previous = game.reducedMotion;
      try {
        game.reducedMotion = true;
        game.particles.length = 0;
        game.spawnSparks(1, 1, "#ffffff");
        game.spawnSteam(1, 1, 0);
        game.player.walkPhase = 0;
        game.keys.clear();
        game.keys.add("d");
        game.updatePlayer(0.05);
        assert(game.particles.length === 0, "decorative particles were created");
        assert(game.player.walkPhase === 0, "walking animation still advances");
      } finally {
        game.reducedMotion = previous;
        game.keys.clear();
      }
    });

    test("repeated shortcut events do not toggle audio", () => {
      game.sfx.enabled = true;
      gameWindow.dispatchEvent(new KeyboardEvent("keydown", { key: "m", repeat: true }));
      assert(game.sfx.enabled, "repeated mute shortcut changed audio state");
    });

    test("touch controls expose all movement and interaction actions", () => {
      const buttons = gameWindow.document.querySelectorAll("#touchControls [data-key]");
      const keys = Array.from(buttons, (button) => button.dataset.key);
      assert(keys.length === 4, "directional pad is incomplete");
      assert(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].every((key) => keys.includes(key)),
        "directional pad is missing a direction");
      assert(gameWindow.document.getElementById("touchInteract"), "action button is missing");
    });

    test("Enter starts the title screen", () => {
      game.loadLevel(0, false);
      game.setGameState("START");
      gameWindow.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      assert(game.gameState === "PLAYING", "Enter did not start the game");
      game.setGameState("START");
    });

    test("sector directory supports arrow and Enter navigation", () => {
      game.loadLevel(0, false);
      game.openMenu("sectors");
      gameWindow.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
      assert(game.selectedSectorIndex === 1, "arrow key did not move sector selection");
      gameWindow.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      assert(game.levelIndex === 1 && game.gameState === "PLAYING", "Enter did not open selected sector");
      game.setGameState("START");
    });

    test("hidden documents pause the current sector", () => {
      const previous = Object.getOwnPropertyDescriptor(gameWindow.document, "hidden");
      game.setGameState("PLAYING");
      try {
        Object.defineProperty(gameWindow.document, "hidden", { configurable: true, value: true });
        gameWindow.document.dispatchEvent(new Event("visibilitychange"));
        assert(game.gameState === "PAUSED", "game did not pause when hidden");
      } finally {
        if (previous) Object.defineProperty(gameWindow.document, "hidden", previous);
        else delete gameWindow.document.hidden;
        game.setGameState("START");
      }
    });

    summary.textContent = `${passed} passed, ${failed} failed.`;
    summary.className = failed === 0 ? "pass" : "fail";
  });
})();
