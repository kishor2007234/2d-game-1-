(() => {
  "use strict";

  // =========================================================================
  // CONSTANTS & DIRECTIONS
  // =========================================================================
  const CANVAS_W = 960;
  const CANVAS_H = 600;
  const DIR = { N: 0, E: 1, S: 2, W: 3 };
  const DR = [-1, 0, 1, 0];
  const DC = [0, 1, 0, -1];
  const OPP = [2, 3, 0, 1];

  // =========================================================================
  // REUSABLE COLLISION HELPERS (RECTANGLE & CIRCLE)
  // =========================================================================
  function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function circleCircleCollide(x1, y1, r1, x2, y2, r2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    const minDist = r1 + r2;
    return dx * dx + dy * dy < minDist * minDist;
  }

  const COLORS = {
    cyan: {
      core: "#e0fcff",
      glow: "#00e5ff",
      mid: "#009ec2",
      dark: "#083a4a",
      rgba: "0, 229, 255"
    },
    amber: {
      core: "#fff0d6",
      glow: "#ff9526",
      mid: "#c96200",
      dark: "#472506",
      rgba: "255, 149, 38"
    },
    overload: {
      core: "#ffd6df",
      glow: "#ff3d5a",
      rgba: "255, 61, 90"
    },
    success: {
      glow: "#2cff9e",
      rgba: "44, 255, 158"
    }
  };

  // Base open ports for rotatable conduit types (rot = 0)
  const BASE_PORTS = {
    straight: [DIR.N, DIR.S],
    booster: [DIR.N, DIR.S],
    elbow: [DIR.N, DIR.E],
    tee: [DIR.W, DIR.N, DIR.E]
  };

  // =========================================================================
  // 10 HANDCRAFTED SECTORS
  // =========================================================================
  const LEVELS = [
    {
      id: 1,
      name: "BELLOWS BASICS",
      subtitle: "Reach the pump, pulse both linked hearths, and keep the core stable.",
      cols: 5,
      rows: 3,
      par: 8,
      timeLimit: 180,
      stabilizationTime: 7,
      playerSpeed: 195,
      surgeInterval: 40,
      hearths: [
        { id: 1, x: 340, temp: 62, minTemp: 42, maxTemp: 100, coolRate: 2.1 },
        { id: 2, x: 620, temp: 60, minTemp: 42, maxTemp: 100, coolRate: 2.2 }
      ],
      bellows: [{ id: "A", x: 132, y: 504, hearthIds: [1, 2], rechargeRate: 26 }],
      tutorial: [
        "MOVE WITH WASD / ARROWS. Reach the bellows and press E or SPACE to compress air.",
        "One pulse feeds both hearths. Watch temperature, wait for PSI to recharge, and route cyan plasma to the core.",
        "Keep both hearths above 42°C until the reactor completes stabilization."
      ],
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 2, c: 0, type: "block" },
        { r: 2, c: 4, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 6 },
        { r: 1, c: 1, type: "straight", rot: 0 },
        { r: 1, c: 2, type: "elbow", rot: 1 },
        { r: 0, c: 2, type: "elbow", rot: 0 },
        { r: 0, c: 3, type: "elbow", rot: 0 },
        { r: 1, c: 3, type: "elbow", rot: 3 },
        { r: 1, c: 4, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 1 }
      ]
    },
    {
      id: 2,
      name: "DUAL-LANE RELAY",
      subtitle: "Route both split lanes and manage each bellows before the short surge cycle.",
      cols: 8,
      rows: 5,
      par: 10,
      timeLimit: 110,
      stabilizationTime: 8,
      playerSpeed: 235,
      surgeInterval: 18,
      hearths: [
        { id: 1, x: 250, temp: 66, minTemp: 42, maxTemp: 100, coolRate: 3.8 },
        { id: 2, x: 370, temp: 64, minTemp: 42, maxTemp: 100, coolRate: 4.0 },
        { id: 3, x: 590, temp: 66, minTemp: 42, maxTemp: 100, coolRate: 3.8 },
        { id: 4, x: 710, temp: 64, minTemp: 42, maxTemp: 100, coolRate: 4.0 }
      ],
      bellows: [
        { id: "A", x: 132, y: 504, hearthIds: [1, 2], rechargeRate: 12, fireCost: 42 },
        { id: "B", x: 828, y: 504, hearthIds: [3, 4], rechargeRate: 12, fireCost: 42 }
      ],
      tiles: [
        { r: 2, c: 1, type: "block" },
        { r: 2, c: 2, type: "block" },
        { r: 2, c: 3, type: "block" },
        { r: 2, c: 4, type: "block" },
        { r: 2, c: 5, type: "block" },
        { r: 2, c: 6, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 8 },
        { r: 1, c: 1, type: "straight", rot: 0 },
        { r: 1, c: 2, type: "straight", rot: 1 },
        { r: 1, c: 3, type: "booster", rot: 0, boostTo: 6 },
        { r: 1, c: 4, type: "straight", rot: 1 },
        { r: 1, c: 5, type: "straight", rot: 0 },
        { r: 1, c: 6, type: "straight", rot: 1 },
        { r: 1, c: 7, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 2 },
        { r: 3, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 7 },
        { r: 3, c: 1, type: "straight", rot: 1 },
        { r: 3, c: 2, type: "straight", rot: 0 },
        { r: 3, c: 3, type: "booster", rot: 1, boostTo: 6 },
        { r: 3, c: 4, type: "straight", rot: 0 },
        { r: 3, c: 5, type: "straight", rot: 1 },
        { r: 3, c: 6, type: "straight", rot: 0 },
        { r: 3, c: 7, type: "core", color: "amber", dirs: [DIR.W], reqPressure: 2 }
      ]
    },
    {
      id: 3,
      name: "PISTON BRIDGE",
      subtitle: "Click the Manual Bellows Actuator to push the sliding conduit into alignment.",
      cols: 6,
      rows: 4,
      par: 7,
      surgeInterval: 19,
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 3, c: 2, type: "block" },
        { r: 3, c: 5, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 7 },
        { r: 1, c: 1, type: "straight", rot: 0 },
        { r: 1, c: 2, type: "elbow", rot: 1 },
        {
          r: 2,
          c: 0,
          type: "actuator",
          mode: "manual",
          dir: DIR.E,
          expanded: false,
          carriage: { type: "straight", rot: 1, fixed: true }
        },
        { r: 2, c: 3, type: "elbow", rot: 1 },
        { r: 1, c: 3, type: "elbow", rot: 0 },
        { r: 1, c: 4, type: "straight", rot: 0 },
        { r: 1, c: 5, type: "core", color: "amber", dirs: [DIR.W], reqPressure: 1 }
      ]
    },
    {
      id: 4,
      name: "DUAL MANIFOLD",
      subtitle: "Split the stream with a T-junction to energize both Cores simultaneously.",
      cols: 6,
      rows: 4,
      par: 10,
      surgeInterval: 17,
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 3, c: 0, type: "block" },
        { r: 1, c: 4, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 5 },
        { r: 1, c: 1, type: "straight", rot: 0 },
        { r: 1, c: 2, type: "tee", rot: 0 },
        { r: 0, c: 2, type: "elbow", rot: 3 },
        { r: 0, c: 3, type: "booster", rot: 0, boostTo: 5 },
        { r: 0, c: 4, type: "straight", rot: 0 },
        { r: 0, c: 5, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 3 },
        { r: 2, c: 2, type: "elbow", rot: 2 },
        { r: 2, c: 3, type: "elbow", rot: 0 },
        { r: 3, c: 3, type: "core", color: "cyan", dirs: [DIR.N], reqPressure: 1 }
      ]
    },
    {
      id: 5,
      name: "OVERPASS CROSSING",
      subtitle: "Route Cyan & Amber across the insulated Overpass without mixing streams.",
      cols: 7,
      rows: 4,
      par: 10,
      surgeInterval: 15,
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 3, c: 0, type: "block" },
        { r: 3, c: 6, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 8 },
        { r: 1, c: 1, type: "elbow", rot: 0 },
        { r: 0, c: 1, type: "elbow", rot: 2 },
        { r: 0, c: 2, type: "elbow", rot: 0 },
        { r: 1, c: 2, type: "elbow", rot: 1 },
        { r: 0, c: 3, type: "emitter", color: "amber", dirs: [DIR.S], pressure: 6 },
        { r: 1, c: 3, type: "cross", fixed: true },
        { r: 2, c: 3, type: "straight", rot: 1 },
        { r: 3, c: 3, type: "core", color: "amber", dirs: [DIR.N], reqPressure: 2 },
        { r: 1, c: 4, type: "tee", rot: 1 },
        { r: 1, c: 5, type: "elbow", rot: 1 },
        { r: 2, c: 4, type: "elbow", rot: 2 },
        { r: 2, c: 5, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 1 }
      ]
    },
    {
      id: 6,
      name: "PNEUMATIC CHAIN",
      subtitle: "Feed Cyan plasma into the Pneumatic Bellows to automatically bridge the Amber rail.",
      cols: 7,
      rows: 4,
      par: 12,
      surgeInterval: 13,
      tiles: [
        { r: 1, c: 0, type: "block" },
        { r: 2, c: 0, type: "block" },
        { r: 0, c: 6, type: "block" },
        { r: 0, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 6 },
        { r: 0, c: 1, type: "tee", rot: 0 },
        { r: 0, c: 2, type: "straight", rot: 0 },
        { r: 0, c: 3, type: "straight", rot: 0 },
        { r: 0, c: 4, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 2 },
        {
          r: 1,
          c: 1,
          type: "actuator",
          mode: "pneumatic",
          dir: DIR.S,
          portDirs: [DIR.N],
          expanded: false,
          carriage: { type: "straight", rot: 1, fixed: true }
        },
        { r: 3, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 6 },
        { r: 3, c: 2, type: "elbow", rot: 1 },
        { r: 2, c: 2, type: "elbow", rot: 0 },
        { r: 2, c: 3, type: "booster", rot: 0, boostTo: 5 },
        { r: 2, c: 4, type: "elbow", rot: 0 },
        { r: 3, c: 4, type: "elbow", rot: 3 },
        { r: 3, c: 5, type: "straight", rot: 0 },
        { r: 3, c: 6, type: "core", color: "amber", dirs: [DIR.W], reqPressure: 2 }
      ]
    },
    {
      id: 7,
      name: "BELLOWS RELAY",
      subtitle: "Deploy the mobile Booster Carriage with the Manual Bellows, then thread the Overpass.",
      cols: 8,
      rows: 4,
      par: 18,
      surgeInterval: 12,
      tiles: [
        { r: 2, c: 0, type: "block" },
        { r: 3, c: 0, type: "block" },
        { r: 3, c: 7, type: "block" },
        { r: 0, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 7 },
        { r: 0, c: 1, type: "straight", rot: 0 },
        { r: 0, c: 2, type: "straight", rot: 0 },
        { r: 0, c: 3, type: "straight", rot: 0 },
        { r: 0, c: 4, type: "elbow", rot: 0 },
        { r: 1, c: 4, type: "cross", fixed: true },
        { r: 2, c: 4, type: "straight", rot: 1 },
        { r: 3, c: 4, type: "core", color: "cyan", dirs: [DIR.N], reqPressure: 1 },
        { r: 1, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 5 },
        { r: 1, c: 1, type: "elbow", rot: 0 },
        { r: 2, c: 1, type: "elbow", rot: 1 },
        { r: 2, c: 2, type: "elbow", rot: 1 },
        { r: 1, c: 2, type: "elbow", rot: 2 },
        {
          r: 3,
          c: 3,
          type: "actuator",
          mode: "manual",
          dir: DIR.N,
          expanded: false,
          carriage: { type: "booster", rot: 1, boostTo: 6, fixed: true }
        },
        { r: 1, c: 5, type: "elbow", rot: 0 },
        { r: 2, c: 5, type: "elbow", rot: 2 },
        { r: 2, c: 6, type: "straight", rot: 0 },
        { r: 2, c: 7, type: "core", color: "amber", dirs: [DIR.W], reqPressure: 2 }
      ]
    },
    {
      id: 8,
      name: "COUNTER-PRESSURE",
      subtitle: "Drive the Pneumatic Elbow into place while sustaining high-pressure Amber delivery.",
      cols: 8,
      rows: 5,
      par: 20,
      surgeInterval: 11,
      tiles: [
        { r: 4, c: 0, type: "block" },
        { r: 4, c: 7, type: "block" },
        { r: 0, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 6 },
        { r: 0, c: 1, type: "straight", rot: 0 },
        { r: 0, c: 2, type: "tee", rot: 0 },
        { r: 0, c: 3, type: "booster", rot: 0, boostTo: 6 },
        { r: 0, c: 4, type: "elbow", rot: 0 },
        { r: 1, c: 4, type: "straight", rot: 1 },
        { r: 2, c: 4, type: "cross", fixed: true },
        { r: 3, c: 4, type: "elbow", rot: 2 },
        { r: 3, c: 5, type: "straight", rot: 0 },
        { r: 3, c: 6, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 1 },
        { r: 1, c: 2, type: "elbow", rot: 1 },
        { r: 1, c: 1, type: "straight", rot: 0 },
        { r: 1, c: 0, type: "elbow", rot: 2 },
        { r: 2, c: 0, type: "elbow", rot: 2 },
        {
          r: 2,
          c: 1,
          type: "actuator",
          mode: "pneumatic",
          dir: DIR.E,
          portDirs: [DIR.W],
          expanded: false,
          carriage: { type: "elbow", rot: 1, fixed: true }
        },
        { r: 3, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 7 },
        { r: 3, c: 1, type: "straight", rot: 0 },
        { r: 3, c: 2, type: "straight", rot: 0 },
        { r: 3, c: 3, type: "elbow", rot: 1 },
        { r: 2, c: 5, type: "booster", rot: 0, boostTo: 6 },
        { r: 2, c: 6, type: "elbow", rot: 1 },
        { r: 1, c: 6, type: "elbow", rot: 2 },
        { r: 1, c: 7, type: "core", color: "amber", dirs: [DIR.W], reqPressure: 4 }
      ]
    },
    {
      id: 9,
      name: "CASCADE LOCK",
      subtitle: "Sequence Manual and Pneumatic Bellows to unlock both manifold lines.",
      cols: 8,
      rows: 5,
      par: 16,
      surgeInterval: 10,
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 2, c: 0, type: "block" },
        { r: 3, c: 0, type: "block" },
        { r: 1, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 6 },
        {
          r: 3,
          c: 1,
          type: "actuator",
          mode: "manual",
          dir: DIR.N,
          expanded: false,
          carriage: { type: "straight", rot: 1, fixed: true }
        },
        { r: 1, c: 2, type: "tee", rot: 0 },
        { r: 1, c: 3, type: "straight", rot: 0 },
        { r: 1, c: 4, type: "booster", rot: 0, boostTo: 6 },
        { r: 1, c: 5, type: "straight", rot: 0 },
        { r: 1, c: 6, type: "cross", fixed: true },
        { r: 1, c: 7, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 3 },
        { r: 2, c: 2, type: "elbow", rot: 1 },
        { r: 2, c: 3, type: "straight", rot: 0 },
        {
          r: 2,
          c: 4,
          type: "actuator",
          mode: "pneumatic",
          dir: DIR.E,
          portDirs: [DIR.W],
          expanded: false,
          carriage: { type: "straight", rot: 0, fixed: true }
        },
        { r: 4, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 7 },
        { r: 4, c: 1, type: "straight", rot: 0 },
        { r: 4, c: 2, type: "straight", rot: 0 },
        { r: 4, c: 3, type: "straight", rot: 0 },
        { r: 4, c: 4, type: "booster", rot: 0, boostTo: 6 },
        { r: 4, c: 5, type: "elbow", rot: 1 },
        { r: 3, c: 5, type: "elbow", rot: 2 },
        { r: 3, c: 6, type: "elbow", rot: 1 },
        { r: 0, c: 6, type: "core", color: "amber", dirs: [DIR.S], reqPressure: 1 }
      ]
    },
    {
      id: 10,
      name: "REACTOR APEX",
      subtitle: "Stabilize all three Reactor Cores across dual Overpasses and cascading Bellows.",
      cols: 9,
      rows: 5,
      par: 26,
      surgeInterval: 9,
      tiles: [
        { r: 0, c: 0, type: "block" },
        { r: 1, c: 0, type: "block" },
        { r: 4, c: 0, type: "block" },
        { r: 4, c: 8, type: "block" },
        { r: 2, c: 0, type: "emitter", color: "cyan", dirs: [DIR.E], pressure: 6 },
        { r: 2, c: 1, type: "tee", rot: 1 },
        { r: 1, c: 1, type: "elbow", rot: 2 },
        { r: 1, c: 2, type: "tee", rot: 2 },
        { r: 0, c: 2, type: "elbow", rot: 3 },
        { r: 0, c: 3, type: "booster", rot: 0, boostTo: 6 },
        { r: 0, c: 4, type: "straight", rot: 0 },
        { r: 0, c: 5, type: "straight", rot: 0 },
        { r: 0, c: 6, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 4 },
        { r: 1, c: 3, type: "straight", rot: 0 },
        {
          r: 1,
          c: 4,
          type: "actuator",
          mode: "pneumatic",
          dir: DIR.S,
          portDirs: [DIR.W],
          expanded: false,
          carriage: { type: "booster", rot: 1, boostTo: 6, fixed: true }
        },
        { r: 3, c: 1, type: "cross", fixed: true },
        { r: 4, c: 1, type: "elbow", rot: 2 },
        { r: 4, c: 2, type: "booster", rot: 0, boostTo: 6 },
        { r: 4, c: 3, type: "straight", rot: 0 },
        { r: 4, c: 4, type: "straight", rot: 0 },
        { r: 4, c: 5, type: "straight", rot: 0 },
        { r: 4, c: 6, type: "straight", rot: 0 },
        { r: 4, c: 7, type: "core", color: "cyan", dirs: [DIR.W], reqPressure: 1 },
        { r: 3, c: 0, type: "emitter", color: "amber", dirs: [DIR.E], pressure: 6 },
        { r: 3, c: 2, type: "straight", rot: 0 },
        { r: 3, c: 3, type: "straight", rot: 0 },
        { r: 3, c: 5, type: "straight", rot: 0 },
        { r: 3, c: 6, type: "elbow", rot: 1 },
        { r: 2, c: 6, type: "elbow", rot: 2 },
        { r: 2, c: 7, type: "elbow", rot: 1 },
        {
          r: 1,
          c: 5,
          type: "actuator",
          mode: "manual",
          dir: DIR.E,
          expanded: false,
          carriage: { type: "straight", rot: 0, fixed: true }
        },
        { r: 0, c: 7, type: "core", color: "amber", dirs: [DIR.S], reqPressure: 1 }
      ]
    }
  ];

  // =========================================================================
  // PROCEDURAL INDUSTRIAL SOUND SYNTHESIZER
  // =========================================================================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.enabled = true;
      this.volume = 0.38;
      this.musicTimer = null;
      this.musicStep = 0;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.startMusic();
      return this.ctx;
    }

    setVolume(value) {
      this.volume = Math.max(0, Math.min(1, value));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.035);
      }
      if (this.enabled && this.volume > 0) this.startMusic();
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(enabled ? this.volume : 0, this.ctx.currentTime, 0.035);
      }
      if (enabled) {
        this.ensure();
      } else if (this.musicTimer !== null) {
        window.clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }

    startMusic() {
      if (!this.ctx || !this.enabled || this.volume <= 0 || this.musicTimer !== null) return;
      const notes = [110, 164.81, 196, 146.83, 220, 174.61, 130.81, 164.81];
      const scheduleStep = () => {
        this.musicTimer = null;
        if (!this.ctx || !this.enabled || this.volume <= 0 || this.ctx.state === "closed") return;
        const now = this.ctx.currentTime;
        const base = notes[this.musicStep % notes.length];
        this.musicStep++;
        this.playMusicNote(base, now, 0.023, 0.42, "triangle");
        if (this.musicStep % 2 === 0) {
          this.playMusicNote(base * 2, now + 0.035, 0.008, 0.28, "sine");
        }
        this.musicTimer = window.setTimeout(scheduleStep, 440);
      };
      scheduleStep();
    }

    playMusicNote(frequency, start, level, duration, type) {
      const osc = this.ctx.createOscillator();
      const tone = this.ctx.createBiquadFilter();
      const envelope = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      tone.type = "lowpass";
      tone.frequency.setValueAtTime(720, start);
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.linearRampToValueAtTime(level, start + 0.045);
      envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(tone).connect(envelope).connect(this.masterGain);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playRotate() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playButton() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.045);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playBellows(expanding) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Pneumatic air hiss via filtered noise
      const len = Math.floor(ctx.sampleRate * 0.16);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(expanding ? 900 : 1400, now);
      filter.frequency.exponentialRampToValueAtTime(expanding ? 1600 : 650, now + 0.15);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      noise.connect(filter).connect(gain).connect(this.masterGain);
      noise.start(now);

      // Mechanical clunk
      const osc = ctx.createOscillator();
      const thump = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(expanding ? 130 : 165, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
      thump.gain.setValueAtTime(0.14, now);
      thump.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(thump).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playFire() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const length = Math.floor(ctx.sampleRate * 0.24);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      noise.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100 + Math.random() * 900, now);
      filter.Q.value = 0.8;
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      noise.connect(filter).connect(gain).connect(this.masterGain);
      noise.start(now);
    }

    playSurge() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.28);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(700, now);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
      osc.connect(lp).connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playCoreLock() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.11);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    playOverload() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.setValueAtTime(88, now + 0.06);
      osc.frequency.setValueAtTime(118, now + 0.12);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.23);
    }

    playVictory() {
      const ctx = this.ensure();
      if (!ctx) return;
      const notes = [392.0, 493.88, 587.33, 783.99];
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
  }

  // =========================================================================
  // GAME ENGINE
  // =========================================================================
  class PlasmaConduitGame {
    constructor() {
      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas.getContext("2d");
      this.sfx = new SoundFX();
      this.motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.reducedMotion = this.motionPreference.matches;
      const updateMotionPreference = (event) => {
        this.reducedMotion = event.matches;
        if (this.reducedMotion) {
          this.time = 0;
          this.spotlightAngle = 0;
          this.particles.length = 0;
        }
      };
      if (this.motionPreference.addEventListener) {
        this.motionPreference.addEventListener("change", updateMotionPreference);
      } else if (this.motionPreference.addListener) {
        this.motionPreference.addListener(updateMotionPreference);
      }

      // DOM Telemetry & Buttons
      this.dom = {
        statusLamp: document.getElementById("statusLamp"),
        sector: document.getElementById("hudSector"),
        levelName: document.getElementById("hudLevelName"),
        moves: document.getElementById("hudMoves"),
        par: document.getElementById("hudPar"),
        cores: document.getElementById("hudCores"),
        status: document.getElementById("hudStatus"),
        surge: document.getElementById("hudSurge"),
        temps: document.getElementById("hudTemps"),
        pressure: document.getElementById("hudPressure"),
        time: document.getElementById("hudTime"),
        playerStatus: document.getElementById("hudPlayer"),
        progress: document.getElementById("hudProgress"),
        progressFill: document.getElementById("hudProgressFill"),
        deckHint: document.getElementById("deckHint"),
        btnPrev: document.getElementById("btnPrevLevel"),
        btnSectors: document.getElementById("btnSectors"),
        btnNext: document.getElementById("btnNextLevel"),
        btnUndo: document.getElementById("btnUndo"),
        btnReset: document.getElementById("btnReset"),
        btnAudio: document.getElementById("btnAudio"),
        audioVolume: document.getElementById("audioVolume"),
        audioVolumeValue: document.getElementById("audioVolumeValue"),
        btnHelp: document.getElementById("btnHelp"),
        touchControls: document.getElementById("touchControls"),
        touchInteract: document.getElementById("touchInteract")
      };

      const audioSettings = this.loadAudioSettings();
      this.sfx.enabled = audioSettings.enabled;
      this.sfx.volume = audioSettings.volume;
      const volumePercent = Math.round(audioSettings.volume * 100);
      this.dom.audioVolume.value = String(volumePercent);
      this.dom.audioVolumeValue.value = `${volumePercent}%`;
      this.dom.audioVolumeValue.textContent = `${volumePercent}%`;
      this.dom.btnAudio.innerHTML = audioSettings.enabled
        ? `<span class="btn-led active"></span>AUDIO: ON`
        : `<span class="btn-led"></span>AUDIO: OFF`;
      this.dom.btnAudio.setAttribute("aria-pressed", String(audioSettings.enabled));

      // Progress persistence
      this.progress = this.loadProgress();

      // Game state is separate from the title, manual, and sector overlays.
      this.gameState = "START";
      this.screen = "title";
      this.menuReturnState = null;
      this.failureReason = null;
      this.levelIndex = 0;
      this.selectedSectorIndex = 0;
      this.moves = 0;
      this.history = [];
      this.grid = [];
      this.actuators = [];
      this.layout = { tileSize: 84, originX: 100, originY: 60, cols: 5, rows: 3 };

      // Simulation output
      this.sim = {
        channels: new Map(), // key `${r},${c},${ch}` -> { color, pressure, inDirs: Set, outDirs: Set }
        overloads: new Set(), // `${r},${c}`
        coreStates: [],
        poweredCores: 0,
        totalCores: 0,
        allSatisfied: false,
        maxPressure: 0
      };

      this.chargeProgress = 0; // 0 -> 1 when all cores satisfied
      this.surgeTimer = 0;
      this.nextSurgeTimer = 0;
      this.surgeWarningTimer = 0;
      this.surgeElapsed = 0;
      this.timeRemaining = 0;
      this.tutorialStep = 0;
      this.hoverCell = null;
      this.mousePos = { x: -1, y: -1 };
      this.buttonHover = new Map();
      this.uiButtons = []; // interactive regions drawn on canvas overlays
      this.particles = [];
      this.time = 0;
      this.lastTs = 0;
      this.spotlightAngle = 0;
      this.spotlightCanvas = document.createElement("canvas");
      this.spotlightCanvas.width = CANVAS_W;
      this.spotlightCanvas.height = CANVAS_H;
      this.spotlightCtx = this.spotlightCanvas.getContext("2d");
      this.pixelRatio = 0;
      this.configureCanvasResolution();
      window.addEventListener("resize", () => this.configureCanvasResolution());

      // Controllable 2D Player Character & Sprite Sheet
      this.keys = new Set();
      this.player = {
        x: 112,
        y: 300,
        vx: 0,
        vy: 0,
        speed: 215,
        radius: 13,
        dir: DIR.E,
        walkPhase: 0,
        moving: false
      };
      this.playerSprites = this.buildPlayerSpriteSheet();

      this.bellowsAssemblies = [];
      this.bellowsAssembly = null;
      this.forgeHearths = [];

      this.bindEvents();
      this.loadLevel(0, false);
      requestAnimationFrame((ts) => this.loop(ts));
    }

    configureCanvasResolution() {
      const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      if (ratio === this.pixelRatio) return;
      this.pixelRatio = ratio;
      this.canvas.width = CANVAS_W * ratio;
      this.canvas.height = CANVAS_H * ratio;
      this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.spotlightCanvas.width = CANVAS_W * ratio;
      this.spotlightCanvas.height = CANVAS_H * ratio;
      this.spotlightCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    buildPlayerSpriteSheet() {
      // 4 directions (0:S, 1:W, 2:E, 3:N) x 4 frames (idle, stepL, idle, stepR)
      const fw = 36;
      const fh = 40;
      const sheet = document.createElement("canvas");
      sheet.width = fw * 4;
      sheet.height = fh * 4;
      const sctx = sheet.getContext("2d");

      const dirOrder = [DIR.S, DIR.W, DIR.E, DIR.N];
      for (let row = 0; row < 4; row++) {
        const d = dirOrder[row];
        for (let frame = 0; frame < 4; frame++) {
          const ox = frame * fw + fw / 2;
          const oy = row * fh + fh / 2;
          const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
          const bob = frame === 1 || frame === 3 ? -1.5 : 0;

          sctx.save();
          sctx.translate(ox, oy + bob);

          // Boots
          sctx.fillStyle = "#1a2433";
          sctx.fillRect(-7, 8 + step * 2.5, 5, 6);
          sctx.fillRect(2, 8 - step * 2.5, 5, 6);

          // Armored industrial suit torso
          sctx.fillStyle = "#2b3b52";
          sctx.strokeStyle = "#5b7699";
          sctx.lineWidth = 1.4;
          this.roundRect(sctx, -9, -4, 18, 14, 4, true, true);

          // Amber forge shoulder lamp / chest vent
          sctx.fillStyle = "#ff9526";
          sctx.fillRect(-3, 0, 6, 3);

          // Arms
          sctx.fillStyle = "#223044";
          sctx.fillRect(-12, -2 - step * 2, 3.5, 9);
          sctx.fillRect(8.5, -2 + step * 2, 3.5, 9);

          // Helmet
          sctx.fillStyle = "#374b66";
          sctx.strokeStyle = "#7998bf";
          sctx.lineWidth = 1.4;
          this.roundRect(sctx, -8, -14, 16, 12, 5, true, true);

          // Glowing cyan visor based on facing direction
          sctx.fillStyle = "#00e5ff";
          if (d === DIR.S) {
            sctx.fillRect(-5, -9, 10, 4);
          } else if (d === DIR.W) {
            sctx.fillRect(-8, -9, 6, 4);
          } else if (d === DIR.E) {
            sctx.fillRect(2, -9, 6, 4);
          } else {
            // Facing North: back of helmet vent
            sctx.fillStyle = "#ff9526";
            sctx.fillRect(-3, -10, 6, 3);
          }

          sctx.restore();
        }
      }
      return { canvas: sheet, fw, fh };
    }

    loadProgress() {
      let raw;
      try {
        raw = localStorage.getItem("pcb_progress_v1");
      } catch (error) {
        console.warn("Unable to read saved sector progress.", error);
        return { completed: {} };
      }
      if (!raw) return { completed: {} };

      let saved;
      try {
        saved = JSON.parse(raw);
      } catch (error) {
        console.warn("Saved sector progress is not valid JSON.", error);
        return { completed: {} };
      }
      if (!saved || typeof saved !== "object" || Array.isArray(saved) ||
          !saved.completed || typeof saved.completed !== "object" || Array.isArray(saved.completed)) {
        console.warn("Saved sector progress has an invalid structure.");
        return { completed: {} };
      }

      const completed = {};
      for (const lvl of LEVELS) {
        const result = saved.completed[lvl.id];
        if (!result) continue;
        if (
          typeof result !== "object" ||
          Array.isArray(result) ||
          !Number.isSafeInteger(result.bestMoves) ||
          result.bestMoves < 0 ||
          !Number.isInteger(result.stars) ||
          result.stars < 0 ||
          result.stars > 3
        ) {
          console.warn(`Ignoring invalid saved result for sector ${lvl.id}.`);
          continue;
        }
        completed[lvl.id] = { bestMoves: result.bestMoves, stars: result.stars };
      }
      return { completed };
    }

    loadAudioSettings() {
      const defaults = { enabled: true, volume: 0.38 };
      let raw;
      try {
        raw = localStorage.getItem("pcb_audio_v1");
      } catch (error) {
        console.warn("Unable to read saved audio settings.", error);
        return defaults;
      }
      if (!raw) return defaults;

      try {
        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
          console.warn("Saved audio settings have an invalid structure.");
          return defaults;
        }
        return {
          enabled: typeof saved.enabled === "boolean" ? saved.enabled : defaults.enabled,
          volume: Number.isFinite(saved.volume)
            ? Math.max(0, Math.min(1, saved.volume))
            : defaults.volume
        };
      } catch (error) {
        console.warn("Saved audio settings are not valid JSON.", error);
        return defaults;
      }
    }

    saveAudioSettings() {
      try {
        localStorage.setItem("pcb_audio_v1", JSON.stringify({
          enabled: this.sfx.enabled,
          volume: this.sfx.volume
        }));
      } catch (error) {
        console.warn("Unable to save audio settings.", error);
      }
    }

    saveProgress() {
      try {
        localStorage.setItem("pcb_progress_v1", JSON.stringify(this.progress));
      } catch (error) {
        console.warn("Unable to save sector progress.", error);
      }
    }

    setGameState(state) {
      this.gameState = state;
      const screens = {
        START: "title",
        PLAYING: "playing",
        PAUSED: "paused",
        WON: "victory",
        LOST: "failure"
      };
      this.screen = screens[state];
      this.keys.clear();
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.moving = false;
      this.syncHUD();
    }

    startGame() {
      this.setGameState("PLAYING");
    }

    pauseGame() {
      if (this.gameState === "PLAYING") this.setGameState("PAUSED");
    }

    resumeGame() {
      if (this.gameState === "PAUSED" && this.screen === "paused") {
        this.setGameState("PLAYING");
      }
    }

    restartLevel(index = this.levelIndex) {
      this.menuReturnState = null;
      this.loadLevel(index, false);
      this.setGameState("PLAYING");
    }

    openMenu(screen) {
      this.menuReturnState = { gameState: this.gameState, screen: this.screen };
      if (screen === "sectors") {
        this.selectedSectorIndex = this.levelIndex;
        this.canvas.focus();
      }
      if (this.gameState === "PLAYING") {
        this.gameState = "PAUSED";
        this.keys.clear();
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.moving = false;
      }
      this.screen = screen;
      this.syncHUD();
    }

    closeMenu() {
      if (!this.menuReturnState) return;
      const previous = this.menuReturnState;
      this.menuReturnState = null;
      this.gameState = previous.gameState;
      this.screen = previous.screen;
      if (this.gameState !== "PLAYING") {
        this.keys.clear();
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.moving = false;
      }
      this.syncHUD();
    }

    // -----------------------------------------------------------------------
    // LEVEL LOADING & LAYOUT
    // -----------------------------------------------------------------------
    loadLevel(index, keepScreen = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = LEVELS[this.levelIndex];
      this.nextSurgeTimer = lvl.surgeInterval;
      this.surgeTimer = 0;
      this.surgeWarningTimer = 0;
      this.surgeElapsed = 0;
      this.timeRemaining = lvl.timeLimit || 180;
      this.failureReason = null;
      this.tutorialStep = 0;
      const defaultHearths = [
        { id: 1, x: 210, temp: 78, minTemp: 40, maxTemp: 100, coolRate: 2.4 },
        { id: 2, x: 480, temp: 72, minTemp: 40, maxTemp: 100, coolRate: 2.8 },
        { id: 3, x: 750, temp: 75, minTemp: 40, maxTemp: 100, coolRate: 2.6 }
      ];
      const hearthConfigs = lvl.hearths || defaultHearths;
      this.forgeHearths = hearthConfigs.map((hearth) => ({
        ...hearth,
        initialTemp: hearth.temp,
        pressure: 0,
        minPressure: hearth.minPressure || 30
      }));
      const bellowsConfigs = lvl.bellows || [{
        id: "A",
        x: 132,
        y: 504,
        hearthIds: this.forgeHearths.map((hearth) => hearth.id)
      }];
      this.bellowsAssemblies = bellowsConfigs.map((spec) => ({
        ...spec,
        radius: 22,
        state: "idle",
        compression: 0,
        releaseGlow: 0,
        airPressure: 100,
        maxPressure: 100,
        minFirePressure: 30,
        fireCost: spec.fireCost || 35,
        rechargeRate: spec.rechargeRate || 18,
        energyFlow: 0
      }));
      this.bellowsAssembly = this.bellowsAssemblies[0];
      this.cols = lvl.cols;
      this.rows = lvl.rows;
      this.moves = 0;
      this.history = [];
      this.chargeProgress = 0;
      this.particles = [];
      this.actuators = [];

      // Create empty base grid
      this.grid = Array.from({ length: this.rows }, (_, r) =>
        Array.from({ length: this.cols }, (__, c) => ({
          r,
          c,
          type: "empty",
          rot: 0,
          visualRot: 0,
          fixed: false
        }))
      );

      for (const spec of lvl.tiles) {
        const cell = {
          r: spec.r,
          c: spec.c,
          type: spec.type,
          rot: spec.rot || 0,
          visualRot: (spec.rot || 0) * (Math.PI / 2),
          fixed: Boolean(spec.fixed),
          color: spec.color || "cyan",
          dirs: spec.dirs ? [...spec.dirs] : [DIR.N, DIR.E, DIR.S, DIR.W],
          pressure: spec.pressure || 6,
          boostTo: spec.boostTo || 6,
          reqPressure: spec.reqPressure || 1,
          mode: spec.mode || "manual",
          dir: spec.dir ?? DIR.E,
          portDirs: spec.portDirs ? [...spec.portDirs] : [OPP[spec.dir ?? DIR.E]],
          expanded: Boolean(spec.expanded),
          animExpand: spec.expanded ? 1 : 0,
          carriage: spec.carriage
            ? {
                ...spec.carriage,
                visualRot: (spec.carriage.rot || 0) * (Math.PI / 2)
              }
            : null
        };
        this.grid[spec.r][spec.c] = cell;
        if (cell.type === "actuator") {
          this.actuators.push(cell);
        }
      }

      this.computeLayout();
      if (this.player) {
        this.player.speed = lvl.playerSpeed || 215;
        this.player.x = 112;
        this.player.y = CANVAS_H / 2;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.dir = DIR.E;
      }
      this.simulate(false);
      this.syncHUD();
      if (keepScreen && (this.gameState === "WON" || this.gameState === "LOST")) {
        this.setGameState("PLAYING");
      }
    }

    computeLayout() {
      // Playfield region inside 960x600 canvas (leaving room for side gauges + top/bottom chassis)
      const padX = 96;
      const topPad = 48;
      const bottomPad = 48;
      const availW = CANVAS_W - padX * 2;
      const availH = CANVAS_H - topPad - bottomPad;
      const tileSize = Math.floor(Math.min(availW / this.cols, availH / this.rows, 108));
      const boardW = tileSize * this.cols;
      const boardH = tileSize * this.rows;
      const originX = Math.floor((CANVAS_W - boardW) / 2);
      const originY = Math.floor(topPad + (availH - boardH) / 2);
      this.layout = { tileSize, originX, originY, boardW, boardH };
    }

    // -----------------------------------------------------------------------
    // SNAPSHOT / UNDO
    // -----------------------------------------------------------------------
    snapshot() {
      const rots = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          rots.push({
            r,
            c,
            rot: t.rot,
            expanded: t.expanded,
            carriageRot: t.carriage ? t.carriage.rot : 0
          });
        }
      }
      return { moves: this.moves, rots };
    }

    pushHistory() {
      this.history.push(this.snapshot());
      if (this.history.length > 80) this.history.shift();
    }

    undo() {
      if (this.screen !== "playing" || this.history.length === 0) return;
      const prev = this.history.pop();
      this.moves = prev.moves;
      for (const item of prev.rots) {
        const t = this.grid[item.r][item.c];
        t.rot = item.rot;
        if (t.type === "actuator") {
          t.expanded = item.expanded;
          if (t.carriage) t.carriage.rot = item.carriageRot;
        }
      }
      this.sfx.playRotate();
      this.simulate(true);
    }

    // -----------------------------------------------------------------------
    // EFFECTIVE TILE AT (r, c) CONSIDERING BELLOWS ACTUATORS
    // -----------------------------------------------------------------------
    getRailSlotInfo(r, c) {
      for (const act of this.actuators) {
        const dr = DR[act.dir];
        const dc = DC[act.dir];
        const retR = act.r + dr;
        const retC = act.c + dc;
        const extR = act.r + 2 * dr;
        const extC = act.c + 2 * dc;

        if (r === retR && c === retC) {
          if (!act.expanded) {
            return { role: "carriage", actuator: act, tile: act.carriage };
          }
          return { role: "arm", actuator: act, tile: null };
        }
        if (r === extR && c === extC) {
          if (act.expanded) {
            return { role: "carriage", actuator: act, tile: act.carriage };
          }
          return { role: "rail_empty", actuator: act, tile: null };
        }
      }
      return null;
    }

    getEffectiveTile(r, c) {
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
      const rail = this.getRailSlotInfo(r, c);
      if (rail) {
        if (rail.role === "carriage" && rail.tile) {
          return { ...rail.tile, r, c, _actuator: rail.actuator };
        }
        if (rail.role === "arm") {
          return { type: "arm", r, c, _actuator: rail.actuator };
        }
        return { type: "rail_empty", r, c, _actuator: rail.actuator };
      }
      return this.grid[r][c];
    }

    getPortsForTile(tile) {
      if (!tile) return [];
      if (tile.type === "emitter" || tile.type === "core") {
        return tile.dirs;
      }
      if (tile.type === "actuator") {
        return tile.mode === "pneumatic" ? tile.portDirs : [];
      }
      const base = BASE_PORTS[tile.type];
      if (!base) return [];
      return base.map((d) => (d + (tile.rot || 0)) % 4);
    }

    // Returns channel id (0 or 1 for cross; 0 otherwise) if tile accepts direction `inDir`
    getChannelForDir(tile, dir) {
      if (!tile) return -1;
      if (tile.type === "cross") {
        return dir === DIR.N || dir === DIR.S ? 0 : 1;
      }
      const ports = this.getPortsForTile(tile);
      return ports.includes(dir) ? 0 : -1;
    }

    getExitDirsForChannel(tile, ch) {
      if (!tile) return [];
      if (tile.type === "cross") {
        return ch === 0 ? [DIR.N, DIR.S] : [DIR.E, DIR.W];
      }
      return this.getPortsForTile(tile);
    }

    // -----------------------------------------------------------------------
    // PLASMA FLOW & PNEUMATIC BELLOWS SIMULATION
    // -----------------------------------------------------------------------
    runFlowPass() {
      const channels = new Map();
      const overloads = new Set();
      const queue = [];

      const getState = (r, c, ch) => {
        const key = `${r},${c},${ch}`;
        if (!channels.has(key)) {
          channels.set(key, {
            r,
            c,
            ch,
            color: null,
            pressure: 0,
            overload: false,
            inDirs: new Set(),
            outDirs: new Set()
          });
        }
        return channels.get(key);
      };

      // Seed all Emitters
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const tile = this.getEffectiveTile(r, c);
          if (tile && tile.type === "emitter") {
            const st = getState(r, c, 0);
            st.color = tile.color;
            st.pressure = tile.pressure;
            for (const d of tile.dirs) {
              st.outDirs.add(d);
              queue.push({ r, c, ch: 0, outDir: d, color: tile.color, pressure: tile.pressure });
            }
          }
        }
      }

      // Propagate BFS with max-pressure relaxation & color-mix overload detection
      let head = 0;
      let safety = 0;
      while (head < queue.length && safety < 2500) {
        safety++;
        const item = queue[head++];
        const nr = item.r + DR[item.outDir];
        const nc = item.c + DC[item.outDir];
        const inDir = OPP[item.outDir];
        const nTile = this.getEffectiveTile(nr, nc);
        if (!nTile) continue;

        const ch = this.getChannelForDir(nTile, inDir);
        if (ch < 0) continue;

        const st = getState(nr, nc, ch);
        st.inDirs.add(inDir);

        // Check color collision
        if (st.color && st.color !== item.color) {
          st.overload = true;
          overloads.add(`${nr},${nc}`);
          continue;
        }
        if (st.overload) continue;

        const receivedP = item.pressure;
        if (receivedP <= 0) continue;

        const improved = !st.color || receivedP > st.pressure;
        st.color = item.color;
        if (receivedP > st.pressure) {
          st.pressure = receivedP;
        }

        if (!improved) continue;

        // Cores and pneumatic actuators consume without forwarding
        if (nTile.type === "core" || nTile.type === "actuator" || nTile.type === "emitter") {
          continue;
        }

        const outPressure = nTile.type === "booster" ? nTile.boostTo : st.pressure - 1;
        if (outPressure <= 0) continue;

        const exits = this.getExitDirsForChannel(nTile, ch);
        for (const ex of exits) {
          if (ex === inDir) continue;
          st.outDirs.add(ex);
          queue.push({
            r: nr,
            c: nc,
            ch,
            outDir: ex,
            color: item.color,
            pressure: outPressure
          });
        }
      }

      // If any overload occurred, clear power downstream of overloaded component?
      // Better: mark entire connected color-mixed component as overloaded so player immediately sees the arc!
      if (overloads.size > 0) {
        // Propagate overload across connected powered tiles
        const oQueue = [];
        for (const key of overloads) {
          const [rr, cc] = key.split(",").map(Number);
          for (let ch = 0; ch <= 1; ch++) {
            const st = channels.get(`${rr},${cc},${ch}`);
            if (st && st.overload) oQueue.push(st);
          }
        }
        const visited = new Set(oQueue.map((s) => `${s.r},${s.c},${s.ch}`));
        while (oQueue.length > 0) {
          const cur = oQueue.shift();
          const curTile = this.getEffectiveTile(cur.r, cur.c);
          if (!curTile) continue;
          const dirs = this.getExitDirsForChannel(curTile, cur.ch);
          for (const d of dirs) {
            const nr = cur.r + DR[d];
            const nc = cur.c + DC[d];
            const nt = this.getEffectiveTile(nr, nc);
            if (!nt) continue;
            const nch = this.getChannelForDir(nt, OPP[d]);
            if (nch < 0) continue;
            const nst = channels.get(`${nr},${nc},${nch}`);
            if (!nst || !nst.color) continue;
            nst.overload = true;
            overloads.add(`${nr},${nc}`);
            const k = `${nr},${nc},${nch}`;
            if (!visited.has(k)) {
              visited.add(k);
              oQueue.push(nst);
            }
          }
        }
      }

      return { channels, overloads };
    }

    simulate(emitSounds = true) {
      const prevCores = this.sim.poweredCores;
      const prevOverload = this.sim.overloads.size > 0;

      // Fixed-point loop for pneumatic bellows actuators
      let result = null;
      for (let pass = 0; pass < 5; pass++) {
        result = this.runFlowPass();
        let changed = false;
        for (const act of this.actuators) {
          if (act.mode !== "pneumatic") continue;
          const st = result.channels.get(`${act.r},${act.c},0`);
          const shouldExpand = Boolean(st && st.color && !st.overload && st.pressure >= 1);
          if (act.expanded !== shouldExpand) {
            act.expanded = shouldExpand;
            changed = true;
            if (emitSounds) {
              this.sfx.playBellows(shouldExpand);
              this.spawnSteam(act.r, act.c, act.dir);
            }
          }
        }
        if (!changed) break;
      }

      // Evaluate cores
      const coreStates = [];
      let poweredCores = 0;
      let maxPressure = 0;

      for (const st of result.channels.values()) {
        if (!st.overload && st.pressure > maxPressure) {
          maxPressure = st.pressure;
        }
      }

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const tile = this.grid[r][c];
          if (tile.type === "core") {
            const st = result.channels.get(`${r},${c},0`);
            const active = Boolean(
              st &&
                !st.overload &&
                st.color === tile.color &&
                st.pressure >= tile.reqPressure
            );
            const wrongColor = Boolean(st && !st.overload && st.color && st.color !== tile.color);
            const lowPressure = Boolean(
              st && !st.overload && st.color === tile.color && st.pressure < tile.reqPressure
            );
            if (active) poweredCores++;
            coreStates.push({
              r,
              c,
              color: tile.color,
              reqPressure: tile.reqPressure,
              received: st ? st.pressure : 0,
              active,
              wrongColor,
              lowPressure,
              overload: Boolean(st && st.overload)
            });
          }
        }
      }

      const allSatisfied =
        coreStates.length > 0 &&
        poweredCores === coreStates.length &&
        result.overloads.size === 0;

      this.sim = {
        channels: result.channels,
        overloads: result.overloads,
        coreStates,
        poweredCores,
        totalCores: coreStates.length,
        allSatisfied,
        maxPressure
      };

      if (emitSounds) {
        if (result.overloads.size > 0 && !prevOverload) {
          this.sfx.playOverload();
        } else if (poweredCores > prevCores && poweredCores > 0) {
          this.sfx.playCoreLock();
        }
      }
    }

    // -----------------------------------------------------------------------
    // INTERACTION
    // -----------------------------------------------------------------------
    canvasPoint(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * CANVAS_W,
        y: ((clientY - rect.top) / rect.height) * CANVAS_H
      };
    }

    cellFromPoint(px, py) {
      const { tileSize, originX, originY } = this.layout;
      const c = Math.floor((px - originX) / tileSize);
      const r = Math.floor((py - originY) / tileSize);
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
      return { r, c };
    }

    handleBoardClick(r, c, ccw = false) {
      if (this.screen !== "playing") return;

      const rail = this.getRailSlotInfo(r, c);
      if (rail) {
        if (rail.role === "carriage" && rail.tile) {
          const ct = rail.tile;
          if (!ct.fixed && BASE_PORTS[ct.type]) {
            this.pushHistory();
            ct.rot = (ct.rot + (ccw ? 3 : 1)) % 4;
            this.moves++;
            this.sfx.playRotate();
            this.spawnSparks(r, c, "#7ad7ff", 7);
            this.simulate(true);
            this.syncHUD();
            return;
          }
        }
        // Clicking arm or carriage of a manual actuator toggles the actuator!
        if (rail.actuator && rail.actuator.mode === "manual") {
          this.toggleManualActuator(rail.actuator);
        }
        return;
      }

      const tile = this.grid[r][c];
      if (!tile) return;

      if (tile.type === "actuator" && tile.mode === "manual") {
        this.toggleManualActuator(tile);
        return;
      }

      if (tile.type === "emitter") {
        this.triggerSurge(r, c);
        return;
      }

      if (tile.fixed || !BASE_PORTS[tile.type]) return;

      this.pushHistory();
      tile.rot = (tile.rot + (ccw ? 3 : 1)) % 4;
      this.moves++;
      this.sfx.playRotate();
      this.spawnSparks(r, c, "#8be8ff", 6);
      this.simulate(true);
      this.syncHUD();
    }

    toggleManualActuator(act) {
      if (this.surgeTimer > 0) {
        this.sfx.playOverload();
        return;
      }
      this.pushHistory();
      act.expanded = !act.expanded;
      this.moves++;
      this.sfx.playBellows(act.expanded);
      this.spawnSteam(act.r, act.c, act.dir);
      this.simulate(true);
      this.syncHUD();
    }

    triggerSurge(sourceR = null, sourceC = null) {
      this.sfx.playSurge();
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (
            (t.type === "emitter" && (sourceR === null || (r === sourceR && c === sourceC))) ||
            t.type === "booster"
          ) {
            this.spawnSparks(r, c, t.color === "amber" ? "#ffb057" : "#4cf0ff", 10);
          }
        }
      }
    }

    beginVoltageSurge() {
      this.surgeTimer = 2.2;
      this.surgeElapsed = 0;
      this.surgeWarningTimer = 0;
      this.sfx.playSurge();
      for (const hearth of this.forgeHearths) {
        this.spawnSparks(0, 0, "#42bfff", 1);
        this.particles[this.particles.length - 1].x = hearth.x;
        this.particles[this.particles.length - 1].y = 26;
      }
    }

    updateVoltageSurge(dt) {
      if (this.surgeTimer > 0) {
        this.surgeElapsed += dt;
        this.surgeTimer = Math.max(0, this.surgeTimer - dt);
        if (this.surgeTimer === 0) {
          this.nextSurgeTimer = LEVELS[this.levelIndex].surgeInterval;
        }
      } else {
        this.nextSurgeTimer = Math.max(0, this.nextSurgeTimer - dt);
        const warningDuration = 3;
        this.surgeWarningTimer = this.nextSurgeTimer <= warningDuration
          ? warningDuration - this.nextSurgeTimer
          : 0;
        if (this.nextSurgeTimer === 0) {
          this.beginVoltageSurge();
        }
      }
    }

    bindEvents() {
      for (const button of this.dom.touchControls.querySelectorAll("[data-key]")) {
        const key = button.dataset.key;
        button.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          button.setPointerCapture(e.pointerId);
          this.canvas.focus();
          this.keys.add(key);
        });
        const releaseKey = () => this.keys.delete(key);
        button.addEventListener("pointerup", releaseKey);
        button.addEventListener("pointercancel", releaseKey);
        button.addEventListener("lostpointercapture", releaseKey);
      }

      this.dom.touchInteract.addEventListener("click", () => {
        this.sfx.ensure();
        if (this.gameState === "START") {
          this.startGame();
        } else if (this.gameState === "PLAYING" && this.screen === "playing") {
          if (this.isNearBellowsAssembly()) {
            this.activateBellowsAssembly();
          } else {
            const near = this.getNearestInteractiveCell();
            if (near) this.handleBoardClick(near.r, near.c);
          }
        } else if (this.gameState === "PAUSED") {
          this.resumeGame();
        } else if (this.gameState === "WON") {
          if (this.levelIndex < LEVELS.length - 1) this.restartLevel(this.levelIndex + 1);
          else this.openMenu("sectors");
        } else if (this.gameState === "LOST") {
          this.restartLevel();
        }
        this.canvas.focus();
      });

      this.canvas.addEventListener("mousemove", (e) => {
        const pt = this.canvasPoint(e.clientX, e.clientY);
        this.mousePos = pt;
        if (this.screen === "playing") {
          this.hoverCell = this.cellFromPoint(pt.x, pt.y);
          this.canvas.style.cursor = this.hoverCell ? "pointer" : "default";
        } else {
          this.hoverCell = null;
          const overBtn = this.uiButtons.some(
            (b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
          );
          this.canvas.style.cursor = overBtn ? "pointer" : "default";
        }
      });

      this.canvas.addEventListener("mouseleave", () => {
        this.hoverCell = null;
        this.mousePos = { x: -1, y: -1 };
      });

      this.canvas.addEventListener("click", (e) => {
        const pt = this.canvasPoint(e.clientX, e.clientY);
        if (this.screen !== "playing") {
          for (const b of this.uiButtons) {
            if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
              this.sfx.playButton();
              b.onClick();
              return;
            }
          }
          return;
        }
        const cell = this.cellFromPoint(pt.x, pt.y);
        if (cell) {
          this.handleBoardClick(cell.r, cell.c, e.shiftKey);
        }
      });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.screen !== "playing") return;
        const pt = this.canvasPoint(e.clientX, e.clientY);
        const cell = this.cellFromPoint(pt.x, pt.y);
        if (cell) {
          this.handleBoardClick(cell.r, cell.c, true);
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.key.toLowerCase());
        this.keys.delete(e.key);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this.gameState === "PLAYING") this.pauseGame();
      });

      window.addEventListener("keydown", (e) => {
        const target = e.target;
        if (
          target instanceof Element &&
          target.closest("input, textarea, select, button, a, [contenteditable='true']")
        ) {
          return;
        }

        if (this.screen === "sectors" && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          const rowOffset = e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0;
          const colOffset = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          this.selectedSectorIndex = Math.max(
            0,
            Math.min(LEVELS.length - 1, this.selectedSectorIndex + rowOffset + colOffset)
          );
          return;
        }
        if (this.screen === "sectors" && e.key === "Enter") {
          this.restartLevel(this.selectedSectorIndex);
          return;
        }
        if (this.gameState === "START" && e.key === "Enter") {
          this.startGame();
          return;
        }

        const movementKeys = ["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
        const isMovementKey = movementKeys.includes(e.key);
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
        if (e.code === "Space") e.preventDefault();
        if (e.repeat && !isMovementKey) return;

        this.keys.add(e.key.toLowerCase());
        this.keys.add(e.key);

        if (e.key === "e" || e.key === "E") {
          if (this.screen === "playing") {
            if (this.isNearBellowsAssembly()) {
              this.activateBellowsAssembly();
            } else {
              const near = this.getNearestInteractiveCell();
              if (near) this.handleBoardClick(near.r, near.c, e.shiftKey);
            }
          }
        } else if (e.key === " ") {
          if (this.gameState === "START") {
            this.startGame();
          } else if (this.gameState === "PLAYING" && this.screen === "playing") {
            if (this.isNearBellowsAssembly()) {
              this.activateBellowsAssembly();
            }
          } else if (this.gameState === "PAUSED" && this.screen === "paused") {
            this.resumeGame();
          } else if (this.gameState === "WON") {
            if (this.levelIndex < LEVELS.length - 1) {
              this.restartLevel(this.levelIndex + 1);
            } else {
              this.openMenu("sectors");
            }
          } else if (this.gameState === "LOST") {
            this.restartLevel();
          }
        } else if (e.key === "r" || e.key === "R") {
          this.restartLevel();
        } else if (e.key === "z" || e.key === "Z") {
          this.undo();
        } else if (e.key === "m" || e.key === "M") {
          this.toggleAudio();
        } else if (e.key === "h" || e.key === "H") {
          if (this.screen === "manual") this.closeMenu();
          else this.openMenu("manual");
        } else if (e.key === "[") {
          if (this.levelIndex > 0) {
            this.restartLevel(this.levelIndex - 1);
          }
        } else if (e.key === "]") {
          if (this.levelIndex < LEVELS.length - 1) {
            this.restartLevel(this.levelIndex + 1);
          }
        } else if (e.key === "p" || e.key === "P") {
          if (this.gameState === "PLAYING") this.pauseGame();
          else if (this.gameState === "PAUSED") this.resumeGame();
        } else if (e.key === "Escape") {
          if (this.screen === "sectors" || this.screen === "manual") {
            this.closeMenu();
          } else if (this.gameState === "PLAYING") this.pauseGame();
          else if (this.gameState === "PAUSED") this.resumeGame();
        }
      });

      this.dom.btnPrev.addEventListener("click", () => {
        if (this.levelIndex > 0) {
          this.restartLevel(this.levelIndex - 1);
        }
      });

      this.dom.btnNext.addEventListener("click", () => {
        if (this.levelIndex < LEVELS.length - 1) {
          this.restartLevel(this.levelIndex + 1);
        }
      });

      this.dom.btnSectors.addEventListener("click", () => {
        if (this.screen === "sectors") this.closeMenu();
        else this.openMenu("sectors");
      });

      this.dom.btnUndo.addEventListener("click", () => this.undo());
      this.dom.btnReset.addEventListener("click", () => this.restartLevel());
      this.dom.btnAudio.addEventListener("click", () => this.toggleAudio());
      document.querySelector(".control-deck").addEventListener("click", (e) => {
        if (e.target.closest(".ind-btn") && e.target.closest(".ind-btn") !== this.dom.btnAudio) {
          this.sfx.playButton();
        }
      }, true);
      this.dom.audioVolume.addEventListener("input", () => {
        const volume = Number(this.dom.audioVolume.value);
        this.sfx.setVolume(volume / 100);
        this.dom.audioVolumeValue.value = `${volume}%`;
        this.dom.audioVolumeValue.textContent = `${volume}%`;
      });
      this.dom.audioVolume.addEventListener("change", () => this.saveAudioSettings());
      this.dom.btnHelp.addEventListener("click", () => {
        if (this.screen === "manual") this.closeMenu();
        else this.openMenu("manual");
      });
    }

    toggleAudio() {
      const enabled = !this.sfx.enabled;
      if (!enabled) this.sfx.playButton();
      this.sfx.setEnabled(enabled);
      if (enabled) this.sfx.playButton();
      if (this.sfx.enabled) {
        this.dom.btnAudio.innerHTML = `<span class="btn-led active"></span>AUDIO: ON`;
      } else {
        this.dom.btnAudio.innerHTML = `<span class="btn-led"></span>AUDIO: OFF`;
      }
      this.dom.btnAudio.setAttribute("aria-pressed", String(this.sfx.enabled));
      this.saveAudioSettings();
    }

    syncHUD() {
      const lvl = LEVELS[this.levelIndex];
      this.dom.sector.textContent = String(lvl.id).padStart(2, "0");
      this.dom.levelName.textContent = lvl.name;
      this.dom.moves.textContent = String(this.moves);
      this.dom.par.textContent = String(lvl.par);
      this.dom.cores.textContent = `${this.sim.poweredCores} / ${this.sim.totalCores}`;

      this.dom.btnPrev.disabled = this.levelIndex === 0;
      this.dom.btnNext.disabled = this.levelIndex === LEVELS.length - 1;
      this.dom.btnUndo.disabled = this.history.length === 0 || this.screen !== "playing";

      const progress = this.sim.totalCores > 0
        ? Math.max(this.chargeProgress, (this.sim.poweredCores / this.sim.totalCores) * 0.65)
        : 0;
      this.dom.progress.textContent = `${Math.round(Math.min(100, progress * 100))}%`;
      this.dom.progressFill.style.width = `${Math.min(100, progress * 100)}%`;
      this.dom.cores.textContent = `${this.sim.poweredCores} / ${this.sim.totalCores} CORES`;
      this.dom.temps.textContent = Array.from(
        { length: Math.ceil(this.forgeHearths.length / 2) },
        (_, row) => this.forgeHearths
          .slice(row * 2, row * 2 + 2)
          .map((hearth) => `H${hearth.id} ${Math.round(hearth.temp)}°`)
          .join("  ")
      ).join("\n");
      this.dom.pressure.textContent = this.bellowsAssemblies
        .map((assembly) => `${assembly.id} ${Math.round(assembly.airPressure)}`)
        .join("  ");
      const secondsLeft = Math.ceil(this.timeRemaining);
      this.dom.time.textContent = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
      this.dom.time.className = `telemetry-value${secondsLeft <= 20 ? " status-warning" : ""}`;
      const nearbyBellows = this.getNearbyBellows();
      this.dom.playerStatus.textContent = this.gameState === "START"
        ? "READY"
        : this.gameState === "PAUSED"
          ? "PAUSED"
          : this.gameState === "WON"
            ? "STABILIZED"
        : this.gameState === "LOST"
          ? this.failureReason === "cold" ? "HEARTH COLD" : "TIME EXPIRED"
          : this.surgeTimer > 0
            ? "SURGE LOCK"
            : nearbyBellows
              ? `NEAR PUMP ${nearbyBellows.id}`
              : this.player.moving
                ? "MOVING"
                : "IN TRENCH";
      this.dom.playerStatus.className = `telemetry-value${this.gameState === "LOST" || this.surgeTimer > 0 ? " status-overload" : this.gameState === "PAUSED" || this.gameState === "WON" || nearbyBellows ? " status-charging" : " status-nominal"}`;
      this.dom.deckHint.textContent = this.getDeckInstruction();
      this.dom.touchInteract.textContent = this.gameState === "START"
        ? "START"
        : this.gameState === "PAUSED"
          ? "RESUME"
          : this.gameState === "WON"
            ? this.levelIndex < LEVELS.length - 1 ? "NEXT SECTOR" : "SECTORS"
            : this.gameState === "LOST"
              ? "RETRY"
              : "PUMP / INTERACT";

      this.dom.status.className = "telemetry-value";
      this.dom.statusLamp.className = "brand-lamp";
      if (this.gameState === "LOST") {
        this.dom.status.textContent = this.failureReason === "cold" ? "HEARTH COLD" : "TIME EXPIRED";
        this.dom.status.classList.add("status-overload");
        this.dom.statusLamp.classList.add("warn");
      } else if (this.gameState === "WON") {
        this.dom.status.textContent = "STABILIZED";
        this.dom.status.classList.add("status-charging");
        this.dom.statusLamp.classList.add("ready");
      } else if (this.gameState === "PAUSED") {
        this.dom.status.textContent = "PAUSED";
        this.dom.status.classList.add("status-warning");
      } else if (this.gameState === "START") {
        this.dom.status.textContent = "STANDBY";
        this.dom.status.classList.add("status-nominal");
      } else if (this.surgeTimer > 0) {
        this.dom.status.textContent = "GRID SURGE";
        this.dom.status.classList.add("status-overload");
        this.dom.statusLamp.classList.add("warn");
      } else if (this.surgeWarningTimer > 0) {
        this.dom.status.textContent = "VOLTAGE WARN";
        this.dom.status.classList.add("status-warning");
        this.dom.statusLamp.classList.add("warn");
      } else if (this.sim.overloads.size > 0) {
        this.dom.status.textContent = "OVERLOAD";
        this.dom.status.classList.add("status-overload");
        this.dom.statusLamp.classList.add("warn");
      } else if (this.sim.allSatisfied) {
        this.dom.status.textContent = "STABILIZING";
        this.dom.status.classList.add("status-charging");
        this.dom.statusLamp.classList.add("ready");
      } else {
        this.dom.status.textContent = "ROUTING";
        this.dom.status.classList.add("status-nominal");
      }
      this.syncSurgeHUD();
    }

    getDeckInstruction() {
      const lvl = LEVELS[this.levelIndex];
      if (this.gameState === "PLAYING" && this.sim.allSatisfied && this.allHearthsWarm()) {
        const stabilizationTime = lvl.stabilizationTime || 8;
        const remaining = Math.ceil(stabilizationTime * (1 - this.chargeProgress));
        return `STABILIZING: ${remaining}s. Keep every linked hearth above its temperature threshold.`;
      }
      if (this.gameState === "PLAYING" && this.screen === "playing" && lvl.tutorial) {
        return lvl.tutorial[Math.min(this.tutorialStep, lvl.tutorial.length - 1)];
      }
      return lvl.subtitle;
    }

    syncSurgeHUD() {
      const surge = this.dom.surge;
      if (this.surgeTimer > 0) {
        surge.textContent = `ACTIVE ${this.surgeTimer.toFixed(1)}s`;
        surge.className = "telemetry-value status-overload";
      } else if (this.surgeWarningTimer > 0) {
        surge.textContent = `WARN ${Math.ceil(this.nextSurgeTimer)}s`;
        surge.className = "telemetry-value status-warning";
      } else {
        surge.textContent = `NEXT ${Math.ceil(this.nextSurgeTimer)}s`;
        surge.className = "telemetry-value status-nominal";
      }
    }

    // -----------------------------------------------------------------------
    // PARTICLES
    // -----------------------------------------------------------------------
    spawnSparks(r, c, color, count = 8) {
      if (this.reducedMotion) return;
      const { tileSize, originX, originY } = this.layout;
      const cx = originX + (c + 0.5) * tileSize;
      const cy = originY + (r + 0.5) * tileSize;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 115;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          size: 1.8 + Math.random() * 2.2,
          color,
          kind: "spark"
        });
      }
    }

    spawnSteam(r, c, dir) {
      if (this.reducedMotion) return;
      const { tileSize, originX, originY } = this.layout;
      const cx = originX + (c + 0.5 + DC[dir] * 0.45) * tileSize;
      const cy = originY + (r + 0.5 + DR[dir] * 0.45) * tileSize;
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 18 + Math.random() * 52;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 15,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          size: 4 + Math.random() * 6,
          color: "#a8c6df",
          kind: "steam"
        });
      }
    }

    // -----------------------------------------------------------------------
    // MAIN UPDATE & RENDER LOOP
    // -----------------------------------------------------------------------
    loop(ts) {
      const dt = Math.min(0.05, (ts - (this.lastTs || ts)) / 1000);
      this.lastTs = ts;
      if (!this.reducedMotion) this.time += dt;

      this.update(dt);
      this.render();

      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }

    update(dt) {
      const rotationStep = this.reducedMotion ? 1 : Math.min(1, dt * 18);
      const expansionStep = this.reducedMotion ? 1 : Math.min(1, dt * 13);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          const targetAngle = (t.rot || 0) * (Math.PI / 2);
          let diff = targetAngle - t.visualRot;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          t.visualRot += diff * rotationStep;

          if (t.type === "actuator") {
            const targetExp = t.expanded ? 1 : 0;
            t.animExpand += (targetExp - t.animExpand) * expansionStep;
            if (t.carriage) {
              const cTarget = (t.carriage.rot || 0) * (Math.PI / 2);
              let cDiff = cTarget - t.carriage.visualRot;
              while (cDiff > Math.PI) cDiff -= Math.PI * 2;
              while (cDiff < -Math.PI) cDiff += Math.PI * 2;
              t.carriage.visualRot += cDiff * rotationStep;
            }
          }
        }
      }

      if (this.gameState === "PLAYING" && this.screen === "playing") {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        if (this.timeRemaining <= 0) {
          this.onSectorFailure("time");
        } else {
          if (!this.reducedMotion) this.spotlightAngle += dt * 0.48;
          this.updateVoltageSurge(dt);
          this.updatePlayer(dt);
          for (const assembly of this.bellowsAssemblies) {
            this.updateBellowsAssembly(assembly, dt);
          }
          this.updateHearths(dt);
          if (!this.allHearthsWarm()) this.onSectorFailure("cold");
          if (this.levelIndex === 0 && this.sim.allSatisfied) {
            this.tutorialStep = Math.max(this.tutorialStep, 2);
          }
        }
        this.syncHUD();
      }

      // Stabilization charge meter (requires all cores powered AND all hearths >= minTemp)
      if (this.gameState === "PLAYING" && this.screen === "playing") {
        if (this.sim.allSatisfied && this.allHearthsWarm()) {
          const stabilizationTime = LEVELS[this.levelIndex].stabilizationTime || 8;
          this.chargeProgress = Math.min(1, this.chargeProgress + dt / stabilizationTime);
          if (this.chargeProgress >= 1) {
            this.onSectorVictory();
          }
        } else {
          this.chargeProgress = 0;
        }
      }

      // Particles
      if (this.particles.length > 240) {
        this.particles.splice(0, this.particles.length - 240);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 - (p.kind === "ember" ? 9 * dt : 0);
      }

      // Smooth hover animation lerps for canvas UI buttons
      for (const [id, val] of this.buttonHover.entries()) {
        const hovered = this.uiButtons.some(
          (b) =>
            b.id === id &&
            this.mousePos.x >= b.x &&
            this.mousePos.x <= b.x + b.w &&
            this.mousePos.y >= b.y &&
            this.mousePos.y <= b.y + b.h
        );
        const target = hovered ? 1 : 0;
        const hoverStep = this.reducedMotion ? 1 : Math.min(1, dt * 14);
        this.buttonHover.set(id, val + (target - val) * hoverStep);
      }
    }

    updatePlayer(dt) {
      const p = this.player;
      let ix = 0;
      let iy = 0;
      if (this.keys.has("w") || this.keys.has("ArrowUp")) iy -= 1;
      if (this.keys.has("s") || this.keys.has("ArrowDown")) iy += 1;
      if (this.keys.has("a") || this.keys.has("ArrowLeft")) ix -= 1;
      if (this.keys.has("d") || this.keys.has("ArrowRight")) ix += 1;

      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
        p.moving = true;
        if (this.reducedMotion) p.walkPhase = 0;
        else p.walkPhase += dt * 11;
        if (Math.abs(ix) >= Math.abs(iy)) {
          p.dir = ix > 0 ? DIR.E : DIR.W;
        } else {
          p.dir = iy > 0 ? DIR.S : DIR.N;
        }
      } else {
        p.moving = false;
        p.walkPhase = 0;
      }

      const accel = 16;
      p.vx += (ix * p.speed - p.vx) * Math.min(1, dt * accel);
      p.vy += (iy * p.speed - p.vy) * Math.min(1, dt * accel);

      const nextX = p.x + p.vx * dt;
      if (this.playerCollidesAt(nextX, p.y)) p.vx = 0;
      else p.x = nextX;

      const nextY = p.y + p.vy * dt;
      if (this.playerCollidesAt(p.x, nextY)) p.vy = 0;
      else p.y = nextY;
    }

    playerCollidesAt(x, y) {
      const p = this.player;
      if (
        x < 88 + p.radius ||
        x > CANVAS_W - 88 - p.radius ||
        y < 44 + p.radius ||
        y > CANVAS_H - 48 - p.radius
      ) {
        return true;
      }

      for (const assembly of this.bellowsAssemblies) {
        if (circleCircleCollide(x, y, p.radius, assembly.x, assembly.y, assembly.radius)) {
          return true;
        }
      }

      for (const hearth of this.forgeHearths) {
        if (
          circleRectCollide(x, y, p.radius, hearth.x - 28, 15, 56, 26) ||
          circleRectCollide(x, y, p.radius, hearth.x - 22, CANVAS_H - 46, 44, 20)
        ) {
          return true;
        }
      }

      const { tileSize, originX, originY } = this.layout;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c].type !== "block") continue;
          const rx = originX + c * tileSize + 4;
          const ry = originY + r * tileSize + 4;
          if (circleRectCollide(x, y, p.radius, rx, ry, tileSize - 8, tileSize - 8)) {
            return true;
          }
        }
      }
      return false;
    }

    isNearBellowsAssembly() {
      return Boolean(this.getNearbyBellows());
    }

    getNearbyBellows() {
      const p = this.player;
      let nearest = null;
      let nearestDistance = Infinity;
      for (const ba of this.bellowsAssemblies) {
        const distance = Math.hypot(p.x - ba.x, p.y - ba.y);
        if (
          distance < nearestDistance &&
          circleCircleCollide(p.x, p.y, p.radius + 34, ba.x, ba.y, ba.radius)
        ) {
          nearest = ba;
          nearestDistance = distance;
        }
      }
      return nearest;
    }

    getBellowsHearths(assembly) {
      return assembly.hearthIds
        .map((id) => this.forgeHearths.find((hearth) => hearth.id === id))
        .filter(Boolean);
    }

    allHearthsWarm() {
      const requiredIds = new Set();
      for (const assembly of this.bellowsAssemblies) {
        for (const id of assembly.hearthIds) requiredIds.add(id);
      }
      const requiredHearths = this.forgeHearths.filter((hearth) => requiredIds.has(hearth.id));
      return requiredHearths.length > 0 && requiredHearths.every((hearth) => hearth.temp >= hearth.minTemp);
    }

    isBellowsReady(assembly) {
      const hearths = this.getBellowsHearths(assembly);
      const requiredDelivery = hearths.reduce(
        (max, hearth, index) => Math.max(max, hearth.minPressure + index * 3),
        0
      );
      return assembly.airPressure >= Math.max(
        assembly.minFirePressure,
        assembly.fireCost + requiredDelivery
      );
    }

    activateBellowsAssembly(assembly = this.getNearbyBellows()) {
      const ba = assembly;
      if (!ba) return;
      if (this.surgeTimer > 0) {
        this.sfx.playOverload();
        return;
      }
      if (ba.state !== "idle") return;
      if (!this.isBellowsReady(ba)) {
        this.sfx.playOverload();
        return;
      }
      ba.airPressure = Math.max(0, ba.airPressure - ba.fireCost);
      ba.state = "compressing";
      this.sfx.playBellows(true);
      if (this.levelIndex === 0) this.tutorialStep = Math.max(this.tutorialStep, 1);
    }

    updateBellowsAssembly(ba, dt) {
      if (ba.state === "idle" && ba.airPressure < ba.maxPressure) {
        ba.airPressure = Math.min(ba.maxPressure, ba.airPressure + ba.rechargeRate * dt);
      } else if (ba.state === "compressing") {
        ba.compression = Math.min(1, ba.compression + dt * 4.5);
        if (ba.compression >= 1) {
          ba.state = "releasing";
          ba.releaseGlow = 1.0;
          ba.energyFlow = 0;
          this.sfx.playSurge();
          // Each manifold branch loses a small amount of pressure before delivery.
          const connectedHearths = this.getBellowsHearths(ba);
          for (let index = 0; index < connectedHearths.length; index++) {
            const h = connectedHearths[index];
            const deliveredPressure = Math.max(0, ba.airPressure - index * 3);
            h.pressure = deliveredPressure;
            h.temp = Math.min(h.maxTemp, h.temp + Math.round(deliveredPressure * 0.48));
            if (!this.reducedMotion) {
              for (let i = 0; i < 10; i++) {
                const ang = -Math.PI * Math.random();
                const spd = 40 + Math.random() * 90;
                this.particles.push({
                  x: h.x + (Math.random() - 0.5) * 20,
                  y: CANVAS_H - 40,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  life: 0.45 + Math.random() * 0.25,
                  maxLife: 0.7,
                  size: 2.2 + Math.random() * 2.4,
                  color: i % 2 === 0 ? "#ff9526" : "#00e5ff",
                  kind: "spark"
                });
              }
            }
          }
          if (connectedHearths.length > 0) this.sfx.playFire();
        }
      } else if (ba.state === "releasing") {
        ba.compression = Math.max(0, ba.compression - dt * 2.4);
        if (ba.compression <= 0) {
          ba.state = "idle";
        }
      }
      if (ba.releaseGlow > 0) {
        ba.releaseGlow = Math.max(0, ba.releaseGlow - dt * 0.9);
        ba.energyFlow = Math.min(1, ba.energyFlow + dt * 0.9);
      }

    }

    updateHearths(dt) {
      for (const hearth of this.forgeHearths) {
        hearth.temp = Math.max(0, hearth.temp - hearth.coolRate * dt);
        hearth.pressure = Math.max(0, hearth.pressure - 7 * dt);
        if (!this.reducedMotion && hearth.temp > 35) {
          hearth.emberTimer = (hearth.emberTimer || 0) + dt;
          if (hearth.emberTimer >= 0.28) {
            hearth.emberTimer %= 0.28;
            this.particles.push({
              x: hearth.x + (Math.random() - 0.5) * 24,
              y: CANVAS_H - 42,
              vx: (Math.random() - 0.5) * 18,
              vy: -24 - Math.random() * 26,
              life: 0.42 + Math.random() * 0.28,
              maxLife: 0.7,
              size: 1 + Math.random() * 1.8,
              color: Math.random() > 0.5 ? "#ffb347" : "#ff6d2e",
              kind: "ember"
            });
          }
        }
      }
    }

    getNearestInteractiveCell() {
      const { tileSize, originX, originY } = this.layout;
      const p = this.player;
      let best = null;
      let bestDist = tileSize * 0.95;

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const eff = this.getEffectiveTile(r, c);
          const interactive =
            eff &&
            ((!eff.fixed && BASE_PORTS[eff.type]) ||
              (eff.type === "actuator" && eff.mode === "manual") ||
              eff.type === "emitter" ||
              (eff._actuator && eff._actuator.mode === "manual"));
          if (!interactive) continue;
          const cx = originX + (c + 0.5) * tileSize;
          const cy = originY + (r + 0.5) * tileSize;
          const d = Math.hypot(p.x - cx, p.y - cy);
          if (d < bestDist) {
            bestDist = d;
            best = { r, c };
          }
        }
      }
      return best;
    }

    onSectorVictory() {
      if (this.gameState !== "PLAYING") return;
      const lvl = LEVELS[this.levelIndex];
      const stars = this.moves <= lvl.par ? 3 : this.moves <= lvl.par + 4 ? 2 : 1;
      const prev = this.progress.completed[lvl.id];
      this.progress.completed[lvl.id] = {
        bestMoves: prev ? Math.min(prev.bestMoves, this.moves) : this.moves,
        stars: prev ? Math.max(prev.stars, stars) : stars
      };
      this.saveProgress();
      this.sfx.playVictory();
      for (const cs of this.sim.coreStates) {
        this.spawnSparks(
          cs.r,
          cs.c,
          cs.color === "amber" ? "#ffb057" : "#2cff9e",
          18
        );
      }
      this.setGameState("WON");
      this.syncHUD();
    }

    onSectorFailure(reason) {
      if (this.gameState !== "PLAYING") return;
      this.failureReason = reason;
      this.sfx.playOverload();
      this.setGameState("LOST");
      this.syncHUD();
    }

    // -----------------------------------------------------------------------
    // RENDERING
    // -----------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      this.uiButtons = [];

      this.drawIndustrialBackdrop(ctx);
      this.drawSubstationTrench(ctx);
      for (const assembly of this.bellowsAssemblies) {
        this.drawBellowsAssembly(ctx, assembly);
      }
      this.drawSideManifolds(ctx);
      this.drawGridBoard(ctx);
      this.drawPlayer(ctx);
      this.drawParticles(ctx);
      if (this.screen === "playing") {
        this.drawSpotlight(ctx);
        if (this.surgeTimer > 0) this.drawElectricalEffects(ctx);
      }
      this.drawBottomDirective(ctx);

      if (this.screen === "title") {
        this.drawTitleOverlay(ctx);
      } else if (this.screen === "sectors") {
        this.drawSectorsOverlay(ctx);
      } else if (this.screen === "manual") {
        this.drawManualOverlay(ctx);
      } else if (this.screen === "victory") {
        this.drawVictoryOverlay(ctx);
      } else if (this.screen === "failure") {
        this.drawFailureOverlay(ctx);
      } else if (this.screen === "paused") {
        this.drawPauseOverlay(ctx);
      }
    }

    drawSpotlight(ctx) {
      const mask = this.spotlightCtx;
      const px = this.player.x;
      const py = this.player.y;
      const radius = 470;
      const halfAngle = 0.62;
      mask.setTransform(1, 0, 0, 1, 0, 0);
      mask.clearRect(0, 0, this.spotlightCanvas.width, this.spotlightCanvas.height);
      mask.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
      mask.globalCompositeOperation = "source-over";
      mask.globalAlpha = 1;
      mask.fillStyle = "rgba(2, 5, 10, 0.82)";
      mask.fillRect(0, 0, CANVAS_W, CANVAS_H);
      mask.globalCompositeOperation = "destination-out";

      for (let layer = 0; layer < 8; layer++) {
        const spread = 0.52 + layer * 0.07;
        const start = this.spotlightAngle - halfAngle * spread;
        const end = this.spotlightAngle + halfAngle * spread;
        mask.save();
        mask.beginPath();
        mask.moveTo(px, py);
        mask.arc(px, py, radius, start, end);
        mask.closePath();
        mask.clip();
        const falloff = mask.createRadialGradient(px, py, 12, px, py, radius);
        falloff.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        falloff.addColorStop(0.82, "rgba(255, 255, 255, 0.94)");
        falloff.addColorStop(1, "rgba(255, 255, 255, 0)");
        mask.globalAlpha = layer === 0 ? 1 : 0.22;
        mask.fillStyle = falloff;
        mask.fillRect(px - radius, py - radius, radius * 2, radius * 2);
        mask.restore();
      }

      mask.globalAlpha = 1;
      mask.globalCompositeOperation = "source-over";
      ctx.drawImage(this.spotlightCanvas, 0, 0, CANVAS_W, CANVAS_H);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, radius, this.spotlightAngle - halfAngle, this.spotlightAngle + halfAngle);
      ctx.closePath();
      ctx.clip();
      const beam = ctx.createRadialGradient(px, py, 8, px, py, radius);
      beam.addColorStop(0, "rgba(65, 190, 255, 0.055)");
      beam.addColorStop(0.78, "rgba(65, 190, 255, 0.025)");
      beam.addColorStop(1, "rgba(65, 190, 255, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
      ctx.restore();
    }

    drawElectricalEffects(ctx) {
      const pulse = 0.035 + (Math.sin(this.surgeElapsed * 19) * 0.5 + 0.5) * 0.07;
      ctx.fillStyle = `rgba(20, 105, 255, ${pulse})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const arcs = this.forgeHearths.map((hearth) => [
        [hearth.x, 26],
        [hearth.x, CANVAS_H - 46]
      ]);
      for (const assembly of this.bellowsAssemblies) {
        arcs.push([[assembly.x, assembly.y], [assembly.x, CANVAS_H - 54]]);
      }
      const flicker = Math.floor(this.time * 24);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let arcIndex = 0; arcIndex < arcs.length; arcIndex++) {
        const [from, to] = arcs[arcIndex];
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];
        const segments = 9;
        ctx.beginPath();
        ctx.moveTo(from[0], from[1]);
        for (let step = 1; step < segments; step++) {
          const progress = step / segments;
          const jitter = Math.sin((flicker + 1) * 12.9898 + arcIndex * 78.233 + step * 37.719) * 13;
          ctx.lineTo(from[0] + dx * progress - (dy / Math.hypot(dx, dy)) * jitter,
            from[1] + dy * progress + (dx / Math.hypot(dx, dy)) * jitter);
        }
        ctx.lineTo(to[0], to[1]);
        ctx.strokeStyle = "#168aff";
        ctx.lineWidth = 3.2;
        ctx.shadowColor = "#168aff";
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.strokeStyle = "rgba(210, 245, 255, 0.92)";
        ctx.lineWidth = 1;
        ctx.shadowBlur = 6;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawIndustrialBackdrop(ctx) {
      // Deep metallic gradient
      const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bg.addColorStop(0, "#0b1017");
      bg.addColorStop(0.5, "#0d141d");
      bg.addColorStop(1, "#070a0f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle blueprint micro-grid
      ctx.strokeStyle = "rgba(0, 229, 255, 0.035)";
      ctx.lineWidth = 1;
      for (let x = 24; x < CANVAS_W; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_H);
        ctx.stroke();
      }
      for (let y = 24; y < CANVAS_H; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.stroke();
      }

      // Outer industrial recessed bulkhead frame
      ctx.strokeStyle = "#1d293a";
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, CANVAS_W - 20, CANVAS_H - 20);

      // Hazard corner accent bars
      ctx.fillStyle = "rgba(255, 149, 38, 0.22)";
      ctx.fillRect(14, 14, 52, 4);
      ctx.fillRect(CANVAS_W - 66, 14, 52, 4);
      ctx.fillRect(14, CANVAS_H - 18, 52, 4);
      ctx.fillRect(CANVAS_W - 66, CANVAS_H - 18, 52, 4);
    }

    drawSideManifolds(ctx) {
      // Left Gauge: Peak Pressure & Surge Indicator
      const lx = 20;
      const ly = 54;
      const lw = 56;
      const lh = 492;

      ctx.fillStyle = "#0a1017";
      ctx.strokeStyle = "#233246";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, lx, ly, lw, lh, 6, true, true);

      ctx.fillStyle = "#6c829e";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("PSI", lx + lw / 2, ly + 18);
      ctx.fillText("OUTPUT", lx + lw / 2, ly + 29);

      const maxBars = 8;
      const barAreaTop = ly + 42;
      const barAreaH = lh - 84;
      const segGap = 6;
      const segH = (barAreaH - segGap * (maxBars - 1)) / maxBars;

      for (let i = 0; i < maxBars; i++) {
        const level = maxBars - i;
        const sy = barAreaTop + i * (segH + segGap);
        const lit = level <= this.sim.maxPressure || (this.surgeTimer > 0 && level <= 8);
        ctx.fillStyle = lit
          ? level >= 6
            ? "#00e5ff"
            : level >= 3
              ? "#00a6c7"
              : "#ff9526"
          : "#151f2d";
        if (lit) {
          ctx.shadowColor = level >= 3 ? "#00e5ff" : "#ff9526";
          ctx.shadowBlur = 8;
        }
        this.roundRect(ctx, lx + 12, sy, lw - 24, segH, 3, true, false);
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = this.sim.maxPressure > 0 ? "#b8f4ff" : "#51637a";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.fillText(`P${this.sim.maxPressure}`, lx + lw / 2, ly + lh - 16);

      // Right Gauge: Core Stabilization Progress
      const rx = CANVAS_W - 76;
      const ry = 54;
      ctx.fillStyle = "#0a1017";
      ctx.strokeStyle = "#233246";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, rx, ry, lw, lh, 6, true, true);

      ctx.fillStyle = "#6c829e";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.fillText("REACTOR", rx + lw / 2, ry + 18);
      ctx.fillText("SYNC", rx + lw / 2, ry + 29);

      const meterX = rx + 18;
      const meterW = lw - 36;
      const meterY = ry + 42;
      const meterH = lh - 84;

      ctx.fillStyle = "#121a26";
      this.roundRect(ctx, meterX, meterY, meterW, meterH, 4, true, false);

      const fillPct =
        this.sim.totalCores > 0
          ? Math.max(
              this.chargeProgress,
              (this.sim.poweredCores / this.sim.totalCores) * 0.65
            )
          : 0;
      if (fillPct > 0) {
        const fh = meterH * Math.min(1, fillPct);
        const fy = meterY + meterH - fh;
        const grad = ctx.createLinearGradient(0, fy, 0, meterY + meterH);
        if (this.sim.allSatisfied) {
          grad.addColorStop(0, "#7affc6");
          grad.addColorStop(1, "#00c87a");
          ctx.shadowColor = "#2cff9e";
          ctx.shadowBlur = 14;
        } else {
          grad.addColorStop(0, "#00e5ff");
          grad.addColorStop(1, "#005b7a");
        }
        ctx.fillStyle = grad;
        this.roundRect(ctx, meterX + 2, fy + 2, meterW - 4, Math.max(4, fh - 4), 3, true, false);
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = this.sim.allSatisfied ? "#2cff9e" : "#8ba2be";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.fillText(
        `${Math.round(Math.min(100, fillPct * 100))}%`,
        rx + lw / 2,
        ry + lh - 16
      );
    }

    drawBottomDirective(ctx) {
      const lvl = LEVELS[this.levelIndex];
      ctx.fillStyle = "#0b111a";
      ctx.strokeStyle = "#1d293a";
      ctx.lineWidth = 1;
      this.roundRect(ctx, 90, CANVAS_H - 36, CANVAS_W - 180, 22, 4, true, true);

      ctx.textAlign = "center";
      ctx.font = "11px Consolas, monospace";
      if (this.sim.overloads.size > 0) {
        ctx.fillStyle = "#ff5c74";
        ctx.fillText(
          "ALERT: CROSS-CONTAMINATION DETECTED — SEPARATE CYAN & AMBER STREAMS",
          CANVAS_W / 2,
          CANVAS_H - 21
        );
      } else if (this.surgeTimer > 0) {
        ctx.fillStyle = "#71cfff";
        ctx.fillText("VOLTAGE SURGE // BELLOWS OFFLINE", CANVAS_W / 2, CANVAS_H - 21);
      } else if (this.surgeWarningTimer > 0) {
        ctx.fillStyle = Math.sin(this.time * 12) > 0 ? "#ffb14d" : "#ffdfad";
        ctx.fillText(
          `VOLTAGE WARNING // SURGE IN ${Math.ceil(this.nextSurgeTimer)}s`,
          CANVAS_W / 2,
          CANVAS_H - 21
        );
      } else {
        ctx.fillStyle = "#8aa4c4";
        ctx.fillText(
          this.getDeckInstruction().toUpperCase(),
          CANVAS_W / 2,
          CANVAS_H - 21,
          CANVAS_W - 190
        );
      }
    }

    drawGridBoard(ctx) {
      const { tileSize, originX, originY, boardW, boardH } = this.layout;

      // Chassis plate under grid
      ctx.fillStyle = "#0e151f";
      ctx.strokeStyle = "#27374d";
      ctx.lineWidth = 2;
      this.roundRect(ctx, originX - 10, originY - 10, boardW + 20, boardH + 20, 8, true, true);

      // Draw each cell floor & grid lines
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const x = originX + c * tileSize;
          const y = originY + r * tileSize;
          ctx.fillStyle = (r + c) % 2 === 0 ? "#0a1018" : "#0c121b";
          ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
          ctx.strokeStyle = "#172231";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
        }
      }

      // Draw rails for all actuators first (underneath carriages & bellows arms)
      for (const act of this.actuators) {
        this.drawActuatorRail(ctx, act);
      }

      // Draw base tiles (excluding rail slots occupied by arms/carriages)
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const rail = this.getRailSlotInfo(r, c);
          if (rail) continue;
          const tile = this.grid[r][c];
          if (tile.type === "empty") continue;
          this.drawTile(ctx, tile, r, c);
        }
      }

      // Draw animated bellows arms & sliding carriages smoothly interpolated
      for (const act of this.actuators) {
        this.drawActuatorPistonAndCarriage(ctx, act);
      }

      // Hover highlight
      if (this.hoverCell && this.screen === "playing") {
        const { r, c } = this.hoverCell;
        const x = originX + c * tileSize;
        const y = originY + r * tileSize;
        const eff = this.getEffectiveTile(r, c);
        const interactive =
          eff &&
          ((!eff.fixed && BASE_PORTS[eff.type]) ||
            (eff.type === "actuator" && eff.mode === "manual") ||
            eff.type === "emitter" ||
            (eff._actuator && eff._actuator.mode === "manual"));

        if (interactive) {
          ctx.strokeStyle = "rgba(0, 229, 255, 0.65)";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 3, y + 3, tileSize - 6, tileSize - 6);
        }
      }
    }

    drawActuatorRail(ctx, act) {
      const { tileSize, originX, originY } = this.layout;
      const dr = DR[act.dir];
      const dc = DC[act.dir];
      const x1 = originX + (act.c + 0.5 + dc * 0.45) * tileSize;
      const y1 = originY + (act.r + 0.5 + dr * 0.45) * tileSize;
      const x2 = originX + (act.c + 0.5 + dc * 2.35) * tileSize;
      const y2 = originY + (act.r + 0.5 + dr * 2.35) * tileSize;

      ctx.save();
      // Recessed rail channel
      ctx.strokeStyle = "#192434";
      ctx.lineWidth = tileSize * 0.34;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Twin steel guide rails
      const perpX = -dr * tileSize * 0.12;
      const perpY = dc * tileSize * 0.12;
      ctx.strokeStyle = "#3f536e";
      ctx.lineWidth = 2.5;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x1 + perpX * s, y1 + perpY * s);
        ctx.lineTo(x2 + perpX * s, y2 + perpY * s);
        ctx.stroke();
      }

      // Rail end bumper
      const bx = originX + (act.c + 0.5 + dc * 2.42) * tileSize;
      const by = originY + (act.r + 0.5 + dr * 2.42) * tileSize;
      ctx.strokeStyle = "#ff9526";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - perpX * 1.4, by - perpY * 1.4);
      ctx.lineTo(bx + perpX * 1.4, by + perpY * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    drawActuatorPistonAndCarriage(ctx, act) {
      const { tileSize, originX, originY } = this.layout;
      const dr = DR[act.dir];
      const dc = DC[act.dir];

      // Interpolated carriage center
      const dist = 1 + act.animExpand;
      const cx = originX + (act.c + 0.5 + dc * dist) * tileSize;
      const cy = originY + (act.r + 0.5 + dr * dist) * tileSize;

      // Base anchor edge at actuator face
      const ax = originX + (act.c + 0.5 + dc * 0.38) * tileSize;
      const ay = originY + (act.r + 0.5 + dr * 0.38) * tileSize;
      const tx = cx - dc * tileSize * 0.38;
      const ty = cy - dr * tileSize * 0.38;

      // Draw Accordion Bellows Pleats between (ax, ay) and (tx, ty)
      const len = Math.hypot(tx - ax, ty - ay);
      if (len > 2) {
        ctx.save();
        const ang = Math.atan2(ty - ay, tx - ax);
        ctx.translate(ax, ay);
        ctx.rotate(ang);

        const ribs = 6;
        const step = len / ribs;
        const halfH = tileSize * 0.2;
        const innerH = tileSize * 0.11;

        const st = this.sim.channels.get(`${act.r},${act.c},0`);
        const lit = act.mode === "pneumatic" ? Boolean(st && st.color && !st.overload) : act.expanded;
        const glowCol =
          act.mode === "pneumatic"
            ? st && st.color === "amber"
              ? "#ff9526"
              : "#00e5ff"
            : "#ff9526";

        // Inner bellows core glow
        ctx.fillStyle = lit ? glowCol : "#1d2a3b";
        ctx.globalAlpha = lit ? 0.32 : 0.7;
        ctx.fillRect(0, -innerH, len, innerH * 2);
        ctx.globalAlpha = 1;

        // Pleated metallic accordion zig-zag
        ctx.fillStyle = "#2b394d";
        ctx.strokeStyle = lit ? glowCol : "#597191";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -innerH);
        for (let i = 0; i < ribs; i++) {
          ctx.lineTo(i * step + step * 0.5, -halfH);
          ctx.lineTo((i + 1) * step, -innerH);
        }
        for (let i = ribs - 1; i >= 0; i--) {
          ctx.lineTo((i + 1) * step, innerH);
          ctx.lineTo(i * step + step * 0.5, halfH);
        }
        ctx.lineTo(0, innerH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }

      // Draw Carriage platform & its conduit
      if (act.carriage) {
        const cr = act.r + dr * dist;
        const cc = act.c + dc * dist;
        const logicR = act.r + dr * (act.expanded ? 2 : 1);
        const logicC = act.c + dc * (act.expanded ? 2 : 1);

        // Trolley chassis plate
        const plateSize = tileSize * 0.82;
        ctx.save();
        ctx.fillStyle = "#1d2838";
        ctx.strokeStyle = "#4d6482";
        ctx.lineWidth = 2;
        this.roundRect(
          ctx,
          cx - plateSize / 2,
          cy - plateSize / 2,
          plateSize,
          plateSize,
          6,
          true,
          true
        );

        // Corner rollers
        ctx.fillStyle = "#c9853b";
        const off = plateSize * 0.38;
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(cx + sx * off, cy + sy * off, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // Draw the carried conduit centered at animated (cr, cc), reading flow from (logicR, logicC)
        this.drawTileAt(ctx, act.carriage, cr, cc, logicR, logicC, true);
      }
    }

    drawTile(ctx, tile, r, c) {
      this.drawTileAt(ctx, tile, r, c, r, c, false);
    }

    drawTileAt(ctx, tile, drawR, drawC, flowR, flowC, isCarriage) {
      const { tileSize, originX, originY } = this.layout;
      const cx = originX + (drawC + 0.5) * tileSize;
      const cy = originY + (drawR + 0.5) * tileSize;
      const half = tileSize / 2;

      if (tile.type === "block") {
        const pad = 4;
        ctx.save();
        ctx.fillStyle = "#161f2c";
        ctx.strokeStyle = "#2b394d";
        ctx.lineWidth = 2;
        this.roundRect(ctx, cx - half + pad, cy - half + pad, tileSize - pad * 2, tileSize - pad * 2, 5, true, true);

        // Diagonal hazard stripes
        ctx.beginPath();
        ctx.rect(cx - half + pad + 4, cy - half + pad + 4, tileSize - pad * 2 - 8, tileSize - pad * 2 - 8);
        ctx.clip();
        ctx.strokeStyle = "rgba(255, 149, 38, 0.16)";
        ctx.lineWidth = 5;
        for (let k = -tileSize; k < tileSize * 2; k += 14) {
          ctx.beginPath();
          ctx.moveTo(cx - half + k, cy - half);
          ctx.lineTo(cx - half + k - tileSize, cy + half);
          ctx.stroke();
        }
        ctx.restore();

        // Center rivets
        ctx.fillStyle = "#394b63";
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(cx + sx * half * 0.55, cy + sy * half * 0.55, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }

      if (tile.type === "emitter") {
        this.drawEmitter(ctx, tile, cx, cy, tileSize, flowR, flowC);
        return;
      }

      if (tile.type === "core") {
        this.drawCore(ctx, tile, cx, cy, tileSize, flowR, flowC);
        return;
      }

      if (tile.type === "actuator") {
        this.drawActuatorBase(ctx, tile, cx, cy, tileSize, flowR, flowC);
        return;
      }

      if (tile.type === "cross") {
        this.drawOverpass(ctx, cx, cy, tileSize, flowR, flowC);
        return;
      }

      // Rotatable Conduits (straight, elbow, tee, booster)
      const st = this.sim.channels.get(`${flowR},${flowC},0`);
      const ports = this.getPortsForTile(tile);

      // Background tile plate if not on a carriage
      if (!isCarriage) {
        ctx.fillStyle = "#111924";
        ctx.strokeStyle = tile.fixed ? "#46392c" : "#223044";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, cx - half + 4, cy - half + 4, tileSize - 8, tileSize - 8, 5, true, true);
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tile.visualRot);

      const outerW = tileSize * 0.34;
      const boreW = tileSize * 0.19;

      // Draw pipe housing in local space (rot = 0 orientation)
      const localPorts = BASE_PORTS[tile.type] || [];
      this.drawPipeBody(ctx, localPorts, half - 3, outerW, boreW, tile.type === "tee");

      // Socket collars
      for (const d of localPorts) {
        ctx.save();
        ctx.rotate(d * (Math.PI / 2));
        ctx.fillStyle = "#34465e";
        ctx.strokeStyle = "#526a8a";
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, -outerW * 0.62, -half + 3, outerW * 1.24, 6, 2, true, true);
        ctx.restore();
      }

      // Booster Inline Accordion Bellows
      if (tile.type === "booster") {
        const powered = Boolean(st && st.color && !st.overload);
        const pCol = st && st.color === "amber" ? COLORS.amber : COLORS.cyan;
        const pulse = powered ? Math.sin(this.time * 7 + flowR + flowC) * 0.5 + 0.5 : 0;
        const surgeBoost = this.surgeTimer > 0 ? this.surgeTimer * 0.25 : 0;
        const bW = tileSize * (0.28 + pulse * 0.04 + surgeBoost * 0.05);
        const bH = tileSize * 0.44;

        ctx.fillStyle = powered ? `rgba(${pCol.rgba}, 0.2)` : "#141d29";
        ctx.strokeStyle = powered ? pCol.glow : "#4f6785";
        ctx.lineWidth = 1.8;
        this.roundRect(ctx, -bW, -bH / 2, bW * 2, bH, 4, true, true);

        // 4 pleated ribs
        for (let i = -1.5; i <= 1.5; i += 1) {
          const ry = i * (bH * 0.22);
          ctx.strokeStyle = powered ? pCol.core : "#637d9e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-bW * 0.85, ry);
          ctx.lineTo(bW * 0.85, ry);
          ctx.stroke();
        }
      }

      ctx.restore();

      // Draw live plasma stream in world space aligned to current ports
      if (st && st.color) {
        this.drawPlasmaFlow(ctx, cx, cy, half - 3, ports, st, tileSize);
      }

      // Fixed clamps or Pressure badge for booster
      if (tile.fixed && !isCarriage) {
        this.drawFixedBolts(ctx, cx, cy, half);
      }
      if (tile.type === "booster") {
        ctx.fillStyle = "#0b121b";
        ctx.strokeStyle = "#3e5775";
        ctx.lineWidth = 1;
        this.roundRect(ctx, cx - 13, cy + half - 18, 26, 13, 3, true, true);
        ctx.fillStyle = "#9fefff";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`+${tile.boostTo}`, cx, cy + half - 8.5);
      }
    }

    drawPipeBody(ctx, dirs, reach, outerW, boreW, hasHub) {
      // Metallic outer casing
      ctx.strokeStyle = "#364860";
      ctx.lineWidth = outerW;
      ctx.lineCap = "butt";
      for (const d of dirs) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(DC[d] * reach, DR[d] * reach);
        ctx.stroke();
      }
      if (hasHub || dirs.length >= 2) {
        ctx.fillStyle = "#364860";
        ctx.beginPath();
        ctx.arc(0, 0, outerW * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark inner channel bore
      ctx.strokeStyle = "#0b1119";
      ctx.lineWidth = boreW;
      for (const d of dirs) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(DC[d] * reach, DR[d] * reach);
        ctx.stroke();
      }
      ctx.fillStyle = "#0b1119";
      ctx.beginPath();
      ctx.arc(0, 0, boreW * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPlasmaFlow(ctx, cx, cy, reach, ports, st, tileSize) {
      const palette = st.overload ? COLORS.overload : COLORS[st.color];
      const intensity = Math.min(1, 0.45 + st.pressure * 0.1);
      const streamW = tileSize * (st.overload ? 0.13 : 0.11);

      ctx.save();
      ctx.translate(cx, cy);

      if (st.overload) {
        // Crackling overload arc
        ctx.strokeStyle = palette.glow;
        ctx.shadowColor = palette.glow;
        ctx.shadowBlur = 14;
        ctx.lineWidth = streamW;
        for (const d of ports) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          const jitter = this.reducedMotion ? 0 : (Math.random() - 0.5) * 8;
          const midX = DC[d] * reach * 0.5 + jitter;
          const midY = DR[d] * reach * 0.5 + jitter;
          ctx.lineTo(midX, midY);
          ctx.lineTo(DC[d] * reach, DR[d] * reach);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // Outer plasma glow
      ctx.strokeStyle = `rgba(${palette.rgba}, ${0.42 * intensity})`;
      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = 14 + (this.surgeTimer > 0 ? 10 : 0);
      ctx.lineWidth = streamW * 1.45;
      ctx.lineCap = "round";
      for (const d of ports) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(DC[d] * reach, DR[d] * reach);
        ctx.stroke();
      }

      // Inner bright core
      ctx.strokeStyle = palette.core;
      ctx.lineWidth = streamW * 0.55;
      for (const d of ports) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(DC[d] * reach, DR[d] * reach);
        ctx.stroke();
      }

      // Animated traveling flow pulses along in/out directions
      const phase = (this.time * (2.6 + this.surgeTimer * 2.5)) % 1;
      ctx.fillStyle = "#ffffff";
      for (const d of st.outDirs) {
        if (!ports.includes(d)) continue;
        const px = DC[d] * reach * phase;
        const py = DR[d] * reach * phase;
        ctx.beginPath();
        ctx.arc(px, py, streamW * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const d of st.inDirs) {
        if (!ports.includes(d)) continue;
        const px = DC[d] * reach * (1 - phase);
        const py = DR[d] * reach * (1 - phase);
        ctx.beginPath();
        ctx.arc(px, py, streamW * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    drawOverpass(ctx, cx, cy, tileSize, flowR, flowC) {
      const half = tileSize / 2;
      const reach = half - 3;
      const outerW = tileSize * 0.34;
      const boreW = tileSize * 0.19;

      ctx.fillStyle = "#111924";
      ctx.strokeStyle = "#314257";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, cx - half + 4, cy - half + 4, tileSize - 8, tileSize - 8, 5, true, true);

      // Lower E-W Channel (1)
      ctx.save();
      ctx.translate(cx, cy);
      this.drawPipeBody(ctx, [DIR.E, DIR.W], reach, outerW, boreW, false);
      ctx.restore();

      const stEW = this.sim.channels.get(`${flowR},${flowC},1`);
      if (stEW && stEW.color) {
        this.drawPlasmaFlow(ctx, cx, cy, reach, [DIR.E, DIR.W], stEW, tileSize);
      }

      // Bridge Shadow Band
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(cx - outerW * 0.72, cy - half + 4, outerW * 1.44, tileSize - 8);

      // Upper N-S Overpass Arch (0)
      ctx.save();
      ctx.translate(cx, cy);
      this.drawPipeBody(ctx, [DIR.N, DIR.S], reach, outerW * 1.04, boreW, false);
      // Overpass guardrail plates
      ctx.strokeStyle = "#6c86a8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-outerW * 0.55, -reach * 0.65);
      ctx.lineTo(-outerW * 0.55, reach * 0.65);
      ctx.moveTo(outerW * 0.55, -reach * 0.65);
      ctx.lineTo(outerW * 0.55, reach * 0.65);
      ctx.stroke();
      ctx.restore();

      const stNS = this.sim.channels.get(`${flowR},${flowC},0`);
      if (stNS && stNS.color) {
        this.drawPlasmaFlow(ctx, cx, cy, reach, [DIR.N, DIR.S], stNS, tileSize);
      }

      this.drawFixedBolts(ctx, cx, cy, half);
    }

    drawEmitter(ctx, tile, cx, cy, tileSize, flowR, flowC) {
      const half = tileSize / 2;
      const pal = COLORS[tile.color];
      const pulse = Math.sin(this.time * 4.2) * 0.5 + 0.5;
      const surge = this.surgeTimer > 0 ? this.surgeTimer * 5 : 0;

      // Output nozzle pipe
      ctx.save();
      ctx.translate(cx, cy);
      this.drawPipeBody(ctx, tile.dirs, half - 3, tileSize * 0.36, tileSize * 0.2, true);
      ctx.restore();

      const st = this.sim.channels.get(`${flowR},${flowC},0`);
      if (st && st.color) {
        this.drawPlasmaFlow(ctx, cx, cy, half - 3, tile.dirs, st, tileSize);
      }

      // Emitter Bellows Reactor Body
      const bodyR = tileSize * 0.34;
      ctx.save();
      ctx.fillStyle = "#182231";
      ctx.strokeStyle = pal.glow;
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = 10 + pulse * 6 + surge;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, bodyR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Mini bellows compression rings inside emitter
      const ringR = bodyR * (0.62 + pulse * 0.08 + (this.surgeTimer > 0 ? 0.1 : 0));
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Pressure readout
      ctx.fillStyle = "#080e16";
      ctx.beginPath();
      ctx.arc(cx, cy, bodyR * 0.48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.core;
      ctx.font = `bold ${Math.max(11, Math.floor(tileSize * 0.16))}px Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`P${tile.pressure}`, cx, cy + 0.5);
      ctx.restore();
    }

    drawCore(ctx, tile, cx, cy, tileSize, flowR, flowC) {
      const half = tileSize / 2;
      const pal = COLORS[tile.color];
      const st = this.sim.channels.get(`${flowR},${flowC},0`);
      const active = Boolean(
        st && !st.overload && st.color === tile.color && st.pressure >= tile.reqPressure
      );
      const lowP = Boolean(
        st && !st.overload && st.color === tile.color && st.pressure < tile.reqPressure
      );

      // Intake ports
      ctx.save();
      ctx.translate(cx, cy);
      this.drawPipeBody(ctx, tile.dirs, half - 3, tileSize * 0.34, tileSize * 0.18, true);
      ctx.restore();

      if (st && st.color) {
        this.drawPlasmaFlow(ctx, cx, cy, half - 3, tile.dirs, st, tileSize);
      }

      const outerR = tileSize * 0.36;
      ctx.save();
      ctx.fillStyle = active ? "#112822" : "#121a26";
      ctx.strokeStyle = active ? "#2cff9e" : st && st.overload ? "#ff3d5a" : pal.glow;
      ctx.shadowColor = active ? "#2cff9e" : pal.glow;
      ctx.shadowBlur = active ? 18 : 6;
      ctx.lineWidth = active ? 2.8 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Rotating inner turbine segments
      const spin = this.time * (active ? 3.5 : 0.45);
      ctx.strokeStyle = active ? "#a8ffd8" : pal.mid;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        const a0 = spin + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR * 0.72, a0, a0 + 1.15);
        ctx.stroke();
      }

      // Pressure requirement label
      ctx.fillStyle = "#080e16";
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = active ? "#2cff9e" : lowP ? "#ff5c74" : pal.core;
      ctx.font = `bold ${Math.max(10, Math.floor(tileSize * 0.15))}px Consolas, monospace`;
      ctx.fillText(`${tile.reqPressure}+`, cx, cy + 0.5);
      ctx.restore();
    }

    drawActuatorBase(ctx, tile, cx, cy, tileSize, flowR, flowC) {
      const half = tileSize / 2;
      const isPneumatic = tile.mode === "pneumatic";
      const st = this.sim.channels.get(`${flowR},${flowC},0`);

      if (isPneumatic) {
        ctx.save();
        ctx.translate(cx, cy);
        this.drawPipeBody(ctx, tile.portDirs, half - 3, tileSize * 0.32, tileSize * 0.17, true);
        ctx.restore();
        if (st && st.color) {
          this.drawPlasmaFlow(ctx, cx, cy, half - 3, tile.portDirs, st, tileSize);
        }
      }

      const w = tileSize * 0.72;
      const h = tileSize * 0.72;
      ctx.save();
      ctx.fillStyle = isPneumatic ? "#162232" : "#221d18";
      ctx.strokeStyle = isPneumatic
        ? tile.expanded
          ? "#00e5ff"
          : "#3d6285"
        : tile.expanded
          ? "#ff9526"
          : "#7c572e";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 7, true, true);

      // Direction arrow indicator
      ctx.translate(cx, cy);
      ctx.rotate(tile.dir * (Math.PI / 2));
      ctx.fillStyle = isPneumatic
        ? tile.expanded
          ? "#8ef3ff"
          : "#6695bf"
        : tile.expanded
          ? "#ffd194"
          : "#d18f43";

      const sz = tileSize * 0.14;
      ctx.beginPath();
      ctx.moveTo(0, -sz * 1.2);
      ctx.lineTo(sz, sz * 0.3);
      ctx.lineTo(-sz, sz * 0.3);
      ctx.closePath();
      ctx.fill();

      // Badge: AUTO vs PUSH
      ctx.rotate(-tile.dir * (Math.PI / 2));
      ctx.fillStyle = isPneumatic ? "#7fe9ff" : "#ffbe73";
      ctx.font = `bold ${Math.max(8, Math.floor(tileSize * 0.11))}px Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.fillText(isPneumatic ? "AUTO" : "PUMP", 0, h * 0.34);
      ctx.restore();
    }

    drawFixedBolts(ctx, cx, cy, half) {
      ctx.fillStyle = "#8a6842";
      const off = half - 10;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + sx * off, cy + sy * off, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawParticles(ctx) {
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = p.kind === "steam" ? alpha * 0.35 : alpha;
        ctx.fillStyle = p.color;
        if (p.kind === "spark" || p.kind === "ember") {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.kind === "ember" ? 5 : 8;
        }
        ctx.beginPath();
        const size = p.kind === "steam" ? 1.5 - alpha * 0.5 : p.kind === "ember" ? 0.65 + alpha * 0.5 : 1;
        ctx.arc(p.x, p.y, p.size * size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawSubstationTrench(ctx) {
      // Metallic grated trench floor
      ctx.save();
      ctx.fillStyle = "#0b1119";
      ctx.fillRect(84, 38, CANVAS_W - 168, CANVAS_H - 80);

      // Grated steel floor tiles
      ctx.strokeStyle = "rgba(58, 82, 112, 0.16)";
      ctx.lineWidth = 1;
      for (let x = 96; x < CANVAS_W - 96; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 40);
        ctx.lineTo(x, CANVAS_H - 44);
        ctx.stroke();
      }
      for (let y = 52; y < CANVAS_H - 48; y += 48) {
        ctx.beginPath();
        ctx.moveTo(86, y);
        ctx.lineTo(CANVAS_W - 86, y);
        ctx.stroke();
      }

      // Top & bottom industrial trench walls
      const wallGrad = ctx.createLinearGradient(0, 14, 0, 42);
      wallGrad.addColorStop(0, "#1c2736");
      wallGrad.addColorStop(1, "#0f1620");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(84, 14, CANVAS_W - 168, 26);
      ctx.fillRect(84, CANVAS_H - 44, CANVAS_W - 168, 22);

      // Overhead & lower glowing blue plasma pipes
      ctx.strokeStyle = "#00e5ff";
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(94, 26);
      ctx.lineTo(CANVAS_W - 94, 26);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const pipeLength = CANVAS_W - 188;
      ctx.fillStyle = "#b9faff";
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 9;
      for (let i = 0; i < 5; i++) {
        const x = 94 + ((this.time * 64 + i * pipeLength / 5) % pipeLength);
        ctx.beginPath();
        ctx.arc(x, 26, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Forge hearths (orange molten vents) along trench walls
      const pulse = Math.sin(this.time * 3.4) * 0.15 + 0.85;
      for (const hearth of this.forgeHearths) {
        const hx = hearth.x;
        const hearthHeat = Math.max(0, Math.min(1, hearth.temp / hearth.maxTemp));
        // Upper electrical relay cabinet
        ctx.fillStyle = "#16202e";
        ctx.strokeStyle = "#31455f";
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, hx - 28, 15, 56, 20, 3, true, true);
        ctx.fillStyle = Math.sin(this.time * 5 + hx) > 0 ? "#00e5ff" : "#0b4354";
        ctx.fillRect(hx - 18, 21, 6, 4);
        ctx.fillStyle = "#ff9526";
        ctx.fillRect(hx + 10, 21, 6, 4);
        if (hearth.pressure > 0) {
          ctx.fillStyle = "#9eefff";
          ctx.font = "bold 8px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(`P${Math.round(hearth.pressure)}`, hx, 49);
        }

        // Lower forge hearth glow
        const fg = ctx.createRadialGradient(hx, CANVAS_H - 36, 2, hx, CANVAS_H - 36, 56);
        fg.addColorStop(0, `rgba(255, 149, 38, ${0.42 * pulse * hearthHeat})`);
        fg.addColorStop(1, "rgba(255, 149, 38, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(hx - 56, CANVAS_H - 92, 112, 60);

        ctx.fillStyle = "#2b1c12";
        ctx.strokeStyle = "#ff9526";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, hx - 22, CANVAS_H - 42, 44, 14, 3, true, true);
        ctx.fillStyle = `rgba(255, 178, 77, ${0.12 + 0.73 * pulse * hearthHeat})`;
        ctx.fillRect(hx - 14, CANVAS_H - 38, 28, 6);

        const heat = hearthHeat;
        if (heat > 0.06) {
          for (let flame = 0; flame < 3; flame++) {
            const flicker = Math.sin(this.time * 11 + hx * 0.04 + flame * 2.1);
            const fx = hx - 8 + flame * 8;
            const fy = CANVAS_H - 38;
            const flameHeight = (7 + heat * 9) * (0.78 + (flicker + 1) * 0.16);
            const flameGradient = ctx.createLinearGradient(fx, fy, fx, fy - flameHeight);
            flameGradient.addColorStop(0, "rgba(255, 111, 32, 0.92)");
            flameGradient.addColorStop(0.55, "rgba(255, 190, 64, 0.88)");
            flameGradient.addColorStop(1, "rgba(255, 246, 184, 0.08)");
            ctx.fillStyle = flameGradient;
            ctx.shadowColor = "#ff9526";
            ctx.shadowBlur = 7 * heat;
            ctx.beginPath();
            ctx.moveTo(fx - 3, fy);
            ctx.bezierCurveTo(fx - 5, fy - flameHeight * 0.35, fx + 4 + flicker * 2, fy - flameHeight * 0.65, fx, fy - flameHeight);
            ctx.bezierCurveTo(fx + 5, fy - flameHeight * 0.6, fx + 5, fy - flameHeight * 0.3, fx + 3, fy);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.shadowBlur = 0;
      }

      // Blue & orange ambient corner lighting
      const blueAmb = ctx.createRadialGradient(120, 80, 10, 120, 80, 220);
      blueAmb.addColorStop(0, "rgba(0, 229, 255, 0.08)");
      blueAmb.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = blueAmb;
      ctx.fillRect(84, 38, 260, 220);
      ctx.restore();
    }

    drawBellowsAssembly(ctx, ba) {
      const hearths = this.getBellowsHearths(ba);
      if (hearths.length === 0) return;
      const glow = ba.releaseGlow;
      const pipeY = CANVAS_H - 54;
      const minHearthX = Math.min(...hearths.map((hearth) => hearth.x));
      const maxHearthX = Math.max(...hearths.map((hearth) => hearth.x));
      const trunkEndX = ba.x < minHearthX ? maxHearthX : minHearthX;
      ctx.save();
      ctx.strokeStyle = glow > 0.05 ? "#ff9526" : "#2b3b52";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ba.x, ba.y + 8);
      ctx.lineTo(ba.x, pipeY);
      ctx.lineTo(trunkEndX, pipeY);
      ctx.stroke();

      for (const hearth of hearths) {
        ctx.beginPath();
        ctx.moveTo(hearth.x, pipeY);
        ctx.lineTo(hearth.x, CANVAS_H - 42);
        ctx.stroke();
      }

      if (glow > 0.02) {
        ctx.strokeStyle = `rgba(0, 229, 255, ${glow})`;
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 14 * glow;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ba.x, ba.y + 8);
        ctx.lineTo(ba.x, pipeY);
        ctx.lineTo(trunkEndX, pipeY);
        ctx.stroke();

        for (const hearth of hearths) {
          ctx.beginPath();
          ctx.moveTo(hearth.x, pipeY);
          ctx.lineTo(hearth.x, CANVAS_H - 42);
          ctx.stroke();

          const fg = ctx.createRadialGradient(
            hearth.x, CANVAS_H - 38, 2, hearth.x, CANVAS_H - 38, 48 * glow + 12
          );
          fg.addColorStop(0, `rgba(255, 210, 120, ${0.85 * glow})`);
          fg.addColorStop(0.5, `rgba(255, 149, 38, ${0.5 * glow})`);
          fg.addColorStop(1, "rgba(0, 229, 255, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(hearth.x, CANVAS_H - 38, 48 * glow + 12, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let index = 0; index < hearths.length; index++) {
          const hearth = hearths[index];
          const points = [
            [ba.x, ba.y + 8],
            [ba.x, pipeY],
            [hearth.x, pipeY],
            [hearth.x, CANVAS_H - 42]
          ];
          const totalLength = points.slice(1).reduce((sum, point, i) =>
            sum + Math.hypot(point[0] - points[i][0], point[1] - points[i][1]), 0);
          for (let trail = 0; trail < 3; trail++) {
            const progress = Math.min(1, ba.energyFlow + index * 0.025 - trail * 0.075);
            if (progress <= 0) continue;
            const distance = totalLength * progress;
            let travelled = 0;
            let position = points[points.length - 1];
            for (let i = 1; i < points.length; i++) {
              const segmentLength = Math.hypot(
                points[i][0] - points[i - 1][0],
                points[i][1] - points[i - 1][1]
              );
              if (travelled + segmentLength >= distance) {
                const along = segmentLength ? (distance - travelled) / segmentLength : 0;
                position = [
                  points[i - 1][0] + (points[i][0] - points[i - 1][0]) * along,
                  points[i - 1][1] + (points[i][1] - points[i - 1][1]) * along
                ];
                break;
              }
              travelled += segmentLength;
            }
            ctx.globalAlpha = glow * (1 - trail * 0.22);
            ctx.fillStyle = "#e9fdff";
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 12 - trail * 2;
            ctx.beginPath();
            ctx.arc(position[0], position[1], 3.5 - trail * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      const comp = ba.compression;
      const bH = 26 - comp * 12;
      const bW = 28 + comp * 5;

      ctx.fillStyle = "#141d29";
      ctx.strokeStyle = glow > 0.1 ? "#00e5ff" : "#ff9526";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ba.x, ba.y, ba.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = glow > 0.1 ? "#9ef6ff" : "#ffbe73";
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        const ry = ba.y + (i / 2) * (bH * 0.45);
        ctx.beginPath();
        ctx.moveTo(ba.x - bW * 0.42, ry);
        ctx.lineTo(ba.x + bW * 0.42, ry);
        ctx.stroke();
      }

      const pRatio = ba.airPressure / ba.maxPressure;
      const canFire = this.isBellowsReady(ba) && this.surgeTimer <= 0;
      ctx.strokeStyle = "#1b2838";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ba.x, ba.y, ba.radius + 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = canFire ? "#00e5ff" : "#ff5c74";
      ctx.beginPath();
      ctx.arc(
        ba.x,
        ba.y,
        ba.radius + 5,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * pRatio
      );
      ctx.stroke();

      ctx.fillStyle = canFire ? "#b8f6ff" : "#ff8a9c";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#dbe6f2";
      ctx.fillText(`PUMP ${ba.id}`, ba.x, ba.y + 3);
      ctx.fillStyle = canFire ? "#b8f6ff" : "#ff8a9c";
      ctx.fillText(`${Math.round(ba.airPressure)} PSI`, ba.x, ba.y + ba.radius + 16);

      for (const h of hearths) {
        const bw = 54;
        const bh = 8;
        const bx = h.x - bw / 2;
        const by = CANVAS_H - 68;
        const tRatio = Math.max(0, Math.min(1, h.temp / h.maxTemp));
        const minRatio = h.minTemp / h.maxTemp;
        const cold = h.temp < h.minTemp;
        const warnPulse = cold ? 0.55 + Math.sin(this.time * 10) * 0.45 : 1;

        ctx.fillStyle = "rgba(8, 13, 20, 0.88)";
        ctx.strokeStyle = cold ? `rgba(255, 61, 90, ${warnPulse})` : "#31455f";
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, bx, by, bw, bh, 3, true, true);

        ctx.fillStyle = cold ? "#ff3d5a" : h.temp > 70 ? "#ff9526" : "#ffbe59";
        if (tRatio > 0.02) {
          this.roundRect(ctx, bx + 1.5, by + 1.5, (bw - 3) * tRatio, bh - 3, 2, true, false);
        }

        // Minimum temperature threshold tick
        const mx = bx + 1.5 + (bw - 3) * minRatio;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(mx, by - 1);
        ctx.lineTo(mx, by + bh + 1);
        ctx.stroke();

        ctx.fillStyle = cold ? "#ff7a8e" : "#ffd69e";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(h.temp)}°`, h.x, by - 5);
      }

      if (this.screen === "playing" && this.getNearbyBellows() === ba) {
        ctx.fillStyle = "rgba(8, 16, 26, 0.9)";
        ctx.strokeStyle = this.surgeTimer > 0 ? "#168aff" : canFire ? "#ff9526" : "#ff3d5a";
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, ba.x - 42, ba.y - 44, 84, 16, 3, true, true);
        ctx.fillStyle = this.surgeTimer > 0 ? "#8ccfff" : canFire ? "#ffe0b2" : "#ff9aa8";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          this.surgeTimer > 0 ? "GRID SURGE" : canFire ? "[E / SPACE]" : "RECHARGING",
          ba.x,
          ba.y - 36
        );
      }
      ctx.restore();
    }

    drawPlayer(ctx) {
      if (this.screen !== "playing") return;
      const p = this.player;
      const { canvas: sheet, fw, fh } = this.playerSprites;
      const dirRow = p.dir === DIR.S ? 0 : p.dir === DIR.W ? 1 : p.dir === DIR.E ? 2 : 3;
      const frameCol = p.moving ? Math.floor(p.walkPhase) % 4 : 0;

      ctx.save();
      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 14, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw sprite frame
      ctx.drawImage(
        sheet,
        frameCol * fw,
        dirRow * fh,
        fw,
        fh,
        Math.round(p.x - fw / 2),
        Math.round(p.y - fh / 2),
        fw,
        fh
      );

      // Proximity interaction prompt
      const near = this.getNearestInteractiveCell();
      if (near) {
        ctx.fillStyle = "rgba(8, 16, 26, 0.88)";
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 1.2;
        this.roundRect(ctx, p.x - 14, p.y - 34, 28, 15, 3, true, true);
        ctx.fillStyle = "#e0fcff";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("[E]", p.x, p.y - 26.5);
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // IN-CANVAS OVERLAYS
    // -----------------------------------------------------------------------
    addCanvasButton(x, y, w, h, label, accent, onClick, id = label) {
      if (!this.buttonHover.has(id)) {
        this.buttonHover.set(id, 0);
      }
      const hv = this.buttonHover.get(id) || 0;
      const lift = hv * -2.5;

      const ctx = this.ctx;
      ctx.save();
      ctx.translate(0, lift);
      ctx.fillStyle = accent
        ? hv > 0.2
          ? "#174256"
          : "#133242"
        : hv > 0.2
          ? "#213044"
          : "#182230";
      ctx.strokeStyle = accent
        ? "#00e5ff"
        : hv > 0.2
          ? "#72d8ff"
          : "#3a4f6b";
      ctx.lineWidth = 1.8 + hv * 0.8;
      if (accent || hv > 0.05) {
        ctx.shadowColor = accent
          ? `rgba(0, 229, 255, ${0.32 + hv * 0.45})`
          : `rgba(114, 216, 255, ${hv * 0.35})`;
        ctx.shadowBlur = 10 + hv * 10;
      }
      this.roundRect(ctx, x, y, w, h, 6, true, true);
      ctx.shadowBlur = 0;

      // Subtle top highlight sweep on hover
      if (hv > 0.05) {
        ctx.fillStyle = `rgba(255, 255, 255, ${hv * 0.08})`;
        this.roundRect(ctx, x + 2, y + 2, w - 4, h * 0.42, 4, true, false);
      }

      ctx.fillStyle = accent || hv > 0.4 ? "#e8fcff" : "#dbe6f2";
      ctx.font = "bold 13px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + w / 2, y + h / 2 + 1);
      ctx.restore();

      this.uiButtons.push({ id, x, y, w, h, onClick });
    }

    drawTitleOverlay(ctx) {
      // Futuristic industrial background with glowing plasma pipes & forge lighting
      ctx.fillStyle = "rgba(5, 8, 13, 0.88)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const pulse = Math.sin(this.time * 2.6) * 0.5 + 0.5;
      // Left cyan plasma pipe & right amber forge glow
      const leftGlow = ctx.createRadialGradient(120, 300, 10, 120, 300, 260);
      leftGlow.addColorStop(0, `rgba(0, 229, 255, ${0.14 + pulse * 0.06})`);
      leftGlow.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 0, 420, CANVAS_H);

      const rightGlow = ctx.createRadialGradient(CANVAS_W - 120, 340, 10, CANVAS_W - 120, 340, 260);
      rightGlow.addColorStop(0, `rgba(255, 149, 38, ${0.14 + (1 - pulse) * 0.06})`);
      rightGlow.addColorStop(1, "rgba(255, 149, 38, 0)");
      ctx.fillStyle = rightGlow;
      ctx.fillRect(CANVAS_W - 420, 0, 420, CANVAS_H);

      // Decorative glowing plasma pipes framing the menu
      ctx.save();
      ctx.strokeStyle = "#00e5ff";
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 80);
      ctx.lineTo(140, 80);
      ctx.lineTo(140, 520);
      ctx.lineTo(40, 520);
      ctx.stroke();

      ctx.strokeStyle = "#ff9526";
      ctx.shadowColor = "#ff9526";
      ctx.beginPath();
      ctx.moveTo(CANVAS_W - 40, 80);
      ctx.lineTo(CANVAS_W - 140, 80);
      ctx.lineTo(CANVAS_W - 140, 520);
      ctx.lineTo(CANVAS_W - 40, 520);
      ctx.stroke();
      ctx.restore();

      const pw = 560;
      const ph = 400;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;

      ctx.fillStyle = "#0d141f";
      ctx.strokeStyle = "#2d435e";
      ctx.lineWidth = 2;
      this.roundRect(ctx, px, py, pw, ph, 12, true, true);

      ctx.textAlign = "center";
      ctx.fillStyle = "#00e5ff";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.fillText("SUBSTATION RELAY TRENCH // 10 SECTORS", CANVAS_W / 2, py + 40);

      ctx.fillStyle = "#f2f8ff";
      ctx.font = "bold 30px Consolas, monospace";
      ctx.fillText("PLASMA-CONDUIT BELLOWS", CANVAS_W / 2, py + 80);

      ctx.fillStyle = "#95abc7";
      ctx.font = "13px Segoe UI, sans-serif";
      ctx.fillText(
        "Enter / Space starts. Move with WASD / Arrows; press E near a pump. P / ESC pauses, R restarts.",
        CANVAS_W / 2,
        py + 114
      );

      const bw = 260;
      const bh = 42;
      const bx = CANVAS_W / 2 - bw / 2;

      this.addCanvasButton(bx, py + 148, bw, bh, "START GAME", true, () => {
        this.sfx.ensure();
        this.sfx.playSurge();
        this.startGame();
      }, "menu_start");

      this.addCanvasButton(bx, py + 204, bw, bh, "LEVEL SELECTION", false, () => {
        this.sfx.ensure();
        this.openMenu("sectors");
      }, "menu_levels");

      this.addCanvasButton(bx, py + 260, bw, bh, "INSTRUCTIONS", false, () => {
        this.sfx.ensure();
        this.openMenu("manual");
      }, "menu_instructions");

      this.addCanvasButton(bx, py + 316, bw, bh, "RESTART", false, () => {
        this.sfx.ensure();
        this.restartLevel(0);
      }, "menu_restart");
    }

    drawSectorsOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 8, 13, 0.88)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const pw = 760;
      const ph = 490;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;

      ctx.fillStyle = "#0e1520";
      ctx.strokeStyle = "#2d435e";
      ctx.lineWidth = 2;
      this.roundRect(ctx, px, py, pw, ph, 10, true, true);

      ctx.textAlign = "center";
      ctx.fillStyle = "#f0f7ff";
      ctx.font = "bold 20px Consolas, monospace";
      ctx.fillText("SECTOR DIRECTORY", CANVAS_W / 2, py + 38);

      const cols = 5;
      const cardW = 132;
      const cardH = 112;
      const gap = 14;
      const startX = px + (pw - (cols * cardW + (cols - 1) * gap)) / 2;
      const startY = py + 68;

      LEVELS.forEach((lvl, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = startX + col * (cardW + gap);
        const cy = startY + row * (cardH + gap);
        const done = this.progress.completed[lvl.id];
        const current = idx === this.levelIndex;
        const selected = idx === this.selectedSectorIndex;

        ctx.fillStyle = current ? "#152538" : "#111926";
        ctx.strokeStyle = selected ? "#ff9526" : done ? "#2cff9e" : current ? "#00e5ff" : "#2a3b52";
        ctx.lineWidth = selected || done ? 2 : 1.2;
        this.roundRect(ctx, cx, cy, cardW, cardH, 6, true, true);

        ctx.textAlign = "left";
        ctx.fillStyle = done ? "#2cff9e" : "#00e5ff";
        ctx.font = "bold 11px Consolas, monospace";
        ctx.fillText(`SEC ${String(lvl.id).padStart(2, "0")}`, cx + 10, cy + 20);

        ctx.fillStyle = "#e6f0fa";
        ctx.font = "bold 11px Consolas, monospace";
        const words = lvl.name.split(" ");
        words.forEach((w, wi) => {
          ctx.fillText(w, cx + 10, cy + 42 + wi * 14);
        });

        ctx.fillStyle = "#7a91ad";
        ctx.font = "10px Consolas, monospace";
        if (done) {
          ctx.fillStyle = "#ffbe59";
          ctx.fillText("★".repeat(done.stars) + "☆".repeat(3 - done.stars), cx + 10, cy + 82);
          ctx.fillStyle = "#95b5d4";
          ctx.fillText(`BEST ${done.bestMoves} / PAR ${lvl.par}`, cx + 10, cy + 98);
        } else {
          ctx.fillText(`PAR ${lvl.par}`, cx + 10, cy + 98);
        }

        this.uiButtons.push({
          x: cx,
          y: cy,
          w: cardW,
          h: cardH,
          onClick: () => {
            this.restartLevel(idx);
          }
        });
      });

      this.addCanvasButton(CANVAS_W / 2 - 90, py + ph - 62, 180, 38, "RETURN TO CONSOLE", false, () => {
        this.closeMenu();
      });
    }

    drawManualOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 8, 13, 0.88)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const pw = 700;
      const ph = 490;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;

      ctx.fillStyle = "#0e1520";
      ctx.strokeStyle = "#2d435e";
      ctx.lineWidth = 2;
      this.roundRect(ctx, px, py, pw, ph, 10, true, true);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ff9526";
      ctx.font = "bold 20px Consolas, monospace";
      ctx.fillText("OPERATOR MANUAL // PLASMA-CONDUIT BELLOWS", CANVAS_W / 2, py + 38);

      const items = [
        ["ROTATABLE CONDUITS", "Left-click rotates CW; right-click rotates CCW. Fixed tiles are locked."],
        ["PRESSURE DECAY", "Pressure drops along pipes; each hearth branch receives a distinct delivered PSI."],
        ["INLINE BELLOWS (+P)", "Animated bellows compressor pipes boost passing plasma back up to full pressure."],
        ["MANUAL BELLOWS (PUMP)", "Press E / SPACE near Pump A or B to feed its linked hearths; actuators shift carriages."],
        ["PNEUMATIC BELLOWS (AUTO)", "Automatically inflates when energized by plasma, shifting its carriage along the rail."],
        ["OVERPASS & SURGES", "Cross-bridges isolate streams. Surges lock both pumps briefly; watch the warning."],
        ["ROTATING SPOTLIGHT", "The moving cone reveals the playfield; objects outside its beam are darkened."],
        ["STABILIZE & SURVIVE", "Keep linked hearths above threshold until the stabilization bar completes. Cold hearths end the run."],
        ["SHORTCUTS & TOUCH", "P / ESC pauses; R restarts; Z undo; M audio. Touch devices use the D-pad and action button."]
      ];

      ctx.textAlign = "left";
      items.forEach(([title, desc], i) => {
        const iy = py + 70 + i * 40;
        ctx.fillStyle = "#141e2c";
        ctx.strokeStyle = "#243449";
        this.roundRect(ctx, px + 28, iy, pw - 56, 38, 5, true, true);

        ctx.fillStyle = "#00e5ff";
        ctx.font = "bold 11px Consolas, monospace";
        ctx.fillText(title, px + 42, iy + 15);

        ctx.fillStyle = "#bfd1e6";
        ctx.font = "12px Segoe UI, sans-serif";
        ctx.fillText(desc, px + 42, iy + 30);
      });

      this.addCanvasButton(CANVAS_W / 2 - 90, py + ph - 54, 180, 36, "CLOSE MANUAL", true, () => {
        this.closeMenu();
      });
    }

    drawPauseOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 8, 13, 0.84)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      const pw = 400;
      const ph = 250;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;
      ctx.fillStyle = "#0e1722";
      ctx.strokeStyle = "#00e5ff";
      ctx.lineWidth = 2;
      this.roundRect(ctx, px, py, pw, ph, 10, true, true);
      ctx.textAlign = "center";
      ctx.fillStyle = "#eaf7ff";
      ctx.font = "bold 26px Consolas, monospace";
      ctx.fillText("SYSTEM PAUSED", CANVAS_W / 2, py + 54);
      ctx.fillStyle = "#9bb2cb";
      ctx.font = "13px Segoe UI, sans-serif";
      ctx.fillText("Simulation and surge timers are on hold.", CANVAS_W / 2, py + 84);
      this.addCanvasButton(px + 32, py + 112, 160, 42, "RESUME", true, () => this.resumeGame());
      this.addCanvasButton(px + 208, py + 112, 160, 42, "RESTART", false, () => this.restartLevel());
      this.addCanvasButton(px + 120, py + 172, 160, 42, "MAIN MENU", false, () => this.setGameState("START"));
    }

    drawVictoryOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 10, 14, 0.78)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const lvl = LEVELS[this.levelIndex];
      const stars = this.moves <= lvl.par ? 3 : this.moves <= lvl.par + 4 ? 2 : 1;
      const isFinal = this.levelIndex === LEVELS.length - 1;

      const pw = 480;
      const ph = 280;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;

      ctx.fillStyle = "#0e1722";
      ctx.strokeStyle = "#2cff9e";
      ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(44, 255, 158, 0.28)";
      ctx.shadowBlur = 22;
      this.roundRect(ctx, px, py, pw, ph, 10, true, true);
      ctx.shadowBlur = 0;

      ctx.textAlign = "center";
      ctx.fillStyle = "#2cff9e";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.fillText(
        isFinal ? "ALL REACTOR SECTORS STABILIZED" : `SECTOR ${String(lvl.id).padStart(2, "0")} STABILIZED`,
        CANVAS_W / 2,
        py + 38
      );

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px Consolas, monospace";
      ctx.fillText(lvl.name, CANVAS_W / 2, py + 72);

      ctx.fillStyle = "#ffbe59";
      ctx.font = "28px Consolas, monospace";
      ctx.fillText("★".repeat(stars) + "☆".repeat(3 - stars), CANVAS_W / 2, py + 118);

      ctx.fillStyle = "#b7cce3";
      ctx.font = "14px Consolas, monospace";
      ctx.fillText(`CYCLES: ${this.moves}   //   PAR: ${lvl.par}`, CANVAS_W / 2, py + 158);

      this.addCanvasButton(px + 44, py + 196, 178, 42, "REPLAY SECTOR", false, () => {
        this.restartLevel();
      });

      if (isFinal) {
        this.addCanvasButton(px + 258, py + 196, 178, 42, "SECTOR SELECT", true, () => {
          this.openMenu("sectors");
        });
      } else {
        this.addCanvasButton(px + 258, py + 196, 178, 42, "NEXT SECTOR", true, () => {
          this.restartLevel(this.levelIndex + 1);
        });
      }
    }

    drawFailureOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 8, 13, 0.88)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const pw = 440;
      const ph = 220;
      const px = (CANVAS_W - pw) / 2;
      const py = (CANVAS_H - ph) / 2;
      ctx.fillStyle = "#101925";
      ctx.strokeStyle = "#ff3d5a";
      ctx.lineWidth = 2;
      this.roundRect(ctx, px, py, pw, ph, 10, true, true);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ff6d82";
      ctx.font = "bold 18px Consolas, monospace";
      ctx.fillText(this.failureReason === "cold" ? "HEARTH TEMPERATURE LOST" : "TIME LIMIT REACHED", CANVAS_W / 2, py + 54);
      ctx.fillStyle = "#b7cce3";
      ctx.font = "13px Segoe UI, sans-serif";
      ctx.fillText(
        this.failureReason === "cold"
          ? "A required hearth fell below its safe temperature."
          : "Reset the relay and balance the hearths sooner.",
        CANVAS_W / 2,
        py + 86
      );
      this.addCanvasButton(px + 38, py + 132, 170, 42, "RETRY LEVEL", true, () => {
        this.restartLevel();
      });
      this.addCanvasButton(px + 232, py + 132, 170, 42, "LEVEL DIRECTORY", false, () => {
        this.openMenu("sectors");
      });
    }

    roundRect(ctx, x, y, w, h, r, fill, stroke) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      if (fill) ctx.fill();
      if (stroke) ctx.stroke();
    }
  }

  // Expose Levels & Engine for inspection/testing if needed, and boot game
  window.PlasmaConduitGame = PlasmaConduitGame;
  window.PCB_LEVELS = LEVELS;

  window.addEventListener("DOMContentLoaded", () => {
    window.__pcbGame = new PlasmaConduitGame();
  });
})();
