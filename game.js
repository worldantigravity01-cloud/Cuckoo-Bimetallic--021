(() => {
  'use strict';

  // =========================================================================
  // CUCKOO BIMETALLIC (G0961)
  // Pure HTML5 Canvas & Vanilla JavaScript — No external assets or libraries.
  // =========================================================================

  const VIRTUAL_W = 900;
  const VIRTUAL_H = 600;

  // Grid geometry inside the carved clock cabinet
  const COLS = 7;
  const ROWS = 5;
  const CELL = 70;
  const GRID_W = COLS * CELL; // 490
  const GRID_H = ROWS * CELL; // 350
  const GRID_X = 64;
  const GRID_Y = 160;

  // Directions: 0=Up, 1=Right, 2=Down, 3=Left
  const DX = [0, 1, 0, -1];
  const DY = [-1, 0, 1, 0];

  const TEMP_COLD = -1;
  const TEMP_NEUTRAL = 0;
  const TEMP_HOT = 1;

  // =========================================================================
  // HANDCRAFTED LEVELS (Verified solvable)
  // Cell types:
  //   'source' : Mainspring power source
  //   'goal'   : Cuckoo Latch (all goals must be powered to win)
  //   'peg'    : Static brass conductor peg
  //   'wood'   : Carved walnut blocker
  //   'strip'  : Bimetallic strip
  //              dir: 0..3, side: 1 (brass right/CW) or -1 (brass left/CCW)
  //              locked: true if screwed down (cannot rotate)
  // =========================================================================
  const LEVELS = [
    {
      name: 'I. First Warmth',
      hint: 'Tutorial: Select strip 1 or 2 (click or 1/2). Hold W/↑ to heat, S/↓ to cool. No time limit!',
      par: 2,
      startTemp: TEMP_NEUTRAL,
      cells: [
        { c: 1, r: 2, type: 'source' },
        { c: 2, r: 2, type: 'strip', dir: 1, side: 1, locked: true, targetDeg: 82 }, // Node 1: HOT -> dir 0 (Up) to (2,1)
        { c: 2, r: 1, type: 'peg' },
        { c: 3, r: 1, type: 'strip', dir: 0, side: -1, locked: false, targetDeg: 82 }, // Node 2: HOT -> dir 1 (Right) to (4,1)
        { c: 4, r: 1, type: 'peg' },
        { c: 5, r: 1, type: 'goal' }
      ]
    },
    {
      name: 'II. Brass & Frost',
      hint: '4 nodes, 4 targets, 90s timer! Watch for warning icons before cuckoo weights drop.',
      par: 4,
      timeLimit: 90,
      weights: [
        { nodeIdx: 0, warnAt: 11, dropAt: 14, duration: 5 },
        { nodeIdx: 2, warnAt: 29, dropAt: 32, duration: 5 },
        { nodeIdx: 3, warnAt: 49, dropAt: 52, duration: 5 }
      ],
      startTemp: TEMP_NEUTRAL,
      cells: [
        { c: 0, r: 2, type: 'source' },
        { c: 1, r: 2, type: 'strip', dir: 1, side: -1, locked: false, targetDeg: 20 },
        { c: 1, r: 1, type: 'peg' },
        { c: 2, r: 1, type: 'strip', dir: 0, side: 1, locked: false, targetDeg: 80 },
        { c: 3, r: 1, type: 'peg' },
        { c: 3, r: 2, type: 'strip', dir: 2, side: -1, locked: false, targetDeg: 32 },
        { c: 4, r: 2, type: 'peg' },
        { c: 4, r: 1, type: 'strip', dir: 0, side: -1, locked: false, targetDeg: 76 },
        { c: 5, r: 1, type: 'goal' }
      ]
    },
    {
      name: 'III. Twin Escapements',
      hint: 'Power BOTH Cuckoo Latches at the same time using one temperature setting.',
      par: 3,
      startTemp: TEMP_NEUTRAL,
      cells: [
        { c: 3, r: 4, type: 'source' },
        { c: 3, r: 3, type: 'peg' },
        { c: 2, r: 3, type: 'strip', dir: 3, side: 1, locked: false },  // HOT -> dir 2 (Down)? Rotate to dir 2 (Down), HOT->dir 1; or dir 3, HOT->dir 2; or dir 0, HOT->dir 3!
        { c: 1, r: 3, type: 'peg' },
        { c: 1, r: 2, type: 'peg' },
        { c: 1, r: 1, type: 'goal' },
        { c: 4, r: 3, type: 'strip', dir: 2, side: -1, locked: false }, // Rotate to dir 0 (Up), HOT->dir 1 (Right) -> (5,3)
        { c: 5, r: 3, type: 'peg' },
        { c: 5, r: 2, type: 'peg' },
        { c: 5, r: 1, type: 'goal' },
        { c: 3, r: 1, type: 'wood' },
        { c: 3, r: 2, type: 'wood' }
      ]
    },
    {
      name: 'IV. Counter-Coil',
      hint: 'One strip bends with HOT, the other with the opposite angle. Find the shared setting.',
      par: 4,
      startTemp: TEMP_COLD,
      cells: [
        { c: 0, r: 4, type: 'source' },
        { c: 1, r: 4, type: 'peg' },
        { c: 2, r: 4, type: 'strip', dir: 2, side: 1, locked: false }, // Need tip at (2,3) -> dir 3 (Left), HOT -> dir 2; or dir 1 (Right), HOT -> dir 0 (Up)!
        { c: 2, r: 3, type: 'peg' },
        { c: 2, r: 2, type: 'peg' },
        { c: 3, r: 2, type: 'strip', dir: 0, side: -1, locked: false }, // Need tip at (4,2) -> dir 0 (Up), HOT -> dir 1 (Right)
        { c: 4, r: 2, type: 'peg' },
        { c: 5, r: 2, type: 'peg' },
        { c: 5, r: 1, type: 'peg' },
        { c: 6, r: 1, type: 'goal' },
        { c: 1, r: 2, type: 'wood' },
        { c: 4, r: 3, type: 'wood' },
        { c: 4, r: 1, type: 'wood' }
      ]
    },
    {
      name: 'V. Attic Relay',
      hint: 'Chain three bimetallic strips to thread power around the walnut blocks.',
      par: 5,
      startTemp: TEMP_NEUTRAL,
      cells: [
        { c: 0, r: 0, type: 'source' },
        { c: 1, r: 0, type: 'strip', dir: 1, side: 1, locked: false }, // Need tip (1,1): dir 2 (Down), HOT->1; or dir 0, COLD->1; or dir 1, COLD->2!
        { c: 1, r: 1, type: 'peg' },
        { c: 1, r: 2, type: 'peg' },
        { c: 2, r: 2, type: 'strip', dir: 2, side: -1, locked: false }, // Need tip (3,2): dir 1, COLD->0; dir 2, COLD->1; dir 3, HOT->2. With COLD: dir 2 -> (3,2)
        { c: 3, r: 2, type: 'peg' },
        { c: 4, r: 2, type: 'peg' },
        { c: 4, r: 3, type: 'strip', dir: 0, side: 1, locked: false }, // Need tip (5,3): dir 0, COLD->1 (Right)
        { c: 5, r: 3, type: 'peg' },
        { c: 5, r: 4, type: 'peg' },
        { c: 6, r: 4, type: 'goal' },
        { c: 2, r: 0, type: 'wood' },
        { c: 3, r: 1, type: 'wood' },
        { c: 5, r: 2, type: 'wood' },
        { c: 3, r: 4, type: 'wood' }
      ]
    },
    {
      name: 'VI. Master Chronometer',
      hint: 'The final timepiece: energize both top chimes simultaneously.',
      par: 5,
      startTemp: TEMP_NEUTRAL,
      cells: [
        { c: 3, r: 2, type: 'source' },
        { c: 3, r: 1, type: 'strip', dir: 2, side: 1, locked: false }, // HOT-> dir 1? Need (2,1): dir 3, COLD->0; dir 0, COLD->1; dir 2, HOT->1; dir 0, HOT->3!
        { c: 2, r: 1, type: 'peg' },
        { c: 1, r: 1, type: 'peg' },
        { c: 1, r: 0, type: 'goal' },
        { c: 3, r: 3, type: 'peg' },
        { c: 4, r: 3, type: 'strip', dir: 1, side: -1, locked: false }, // Need (5,3): dir 2, HOT->1 (Right)
        { c: 5, r: 3, type: 'peg' },
        { c: 5, r: 2, type: 'peg' },
        { c: 5, r: 1, type: 'peg' },
        { c: 5, r: 0, type: 'goal' },
        { c: 2, r: 3, type: 'wood' },
        { c: 3, r: 0, type: 'wood' },
        { c: 4, r: 1, type: 'wood' },
        { c: 1, r: 3, type: 'wood' }
      ]
    }
  ];

  // =========================================================================
  // WEB AUDIO SYNTHESIS (Clock ticks, brass clicks, chimes, cuckoo call)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playTick(pitch = 620) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, t + 0.045);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.055);
    }

    playTempSwitch(temp) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = temp === TEMP_COLD ? 340 : temp === TEMP_NEUTRAL ? 480 : 660;
      osc.frequency.setValueAtTime(base * 0.85, t);
      osc.frequency.exponentialRampToValueAtTime(base, t + 0.11);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    }

    playPowerChime() {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1174.66, t + 0.12);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    }

    playCuckoo() {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = [
        { f: 659.25, start: 0.0, dur: 0.16 }, // E5 "Cuck-"
        { f: 523.25, start: 0.2, dur: 0.24 }, // C5 "-oo!"
        { f: 659.25, start: 0.56, dur: 0.16 },
        { f: 523.25, start: 0.76, dur: 0.28 }
      ];
      notes.forEach(n => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, t + n.start);
        gain.gain.setValueAtTime(0.001, t + n.start);
        gain.gain.linearRampToValueAtTime(0.18, t + n.start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.start + n.dur);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + n.start);
        osc.stop(t + n.start + n.dur + 0.02);
      });
    }
  }

  // =========================================================================
  // GAME STATE & INITIALIZATION
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const sound = new SoundEngine();

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  let mode = 'title'; // 'title' | 'playing' | 'won' | 'complete'
  let levelIndex = 0;
  let grid = [];
  let temp = TEMP_NEUTRAL;
  let targetTempVisual = TEMP_NEUTRAL;
  let tempVisual = TEMP_NEUTRAL;
  let moves = 0;
  let starsEarned = new Array(LEVELS.length).fill(0);

  let animTime = 0;
  let winTimer = 0;
  let cuckooOut = 0; // 0 = hidden, 1 = popped out
  let lastPoweredGoals = 0;
  let hoverCell = null;
  let hoverBtn = null;
  let selectedCell = null; // { c, r } for Phase 6 node selection
  let pressure = 0; // Phase 10: central pressure gauge (0..100)
  let levelTime = 0; // Phase 12: elapsed level time in seconds
  let loseReason = ''; // Phase 18: explains why the level was lost
  const heldKeys = new Set();

  function getStripNodes() {
    const nodes = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] && grid[r][c].type === 'strip') nodes.push(grid[r][c]);
      }
    }
    return nodes;
  }

  // Ambient dust motes in the attic light beams
  const dustMotes = Array.from({ length: 44 }, () => ({
    x: Math.random() * VIRTUAL_W,
    y: Math.random() * VIRTUAL_H,
    r: 1 + Math.random() * 2.2,
    vx: 4 + Math.random() * 10,
    vy: -3 + Math.random() * 6,
    alpha: 0.15 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2
  }));

  // Spark particles when latches energize or strips rotate
  const sparks = [];

  // UI buttons (in 900x600 virtual coordinates)
  const BUTTONS = {
    start: { x: 320, y: 486, w: 260, h: 56, label: 'PLAY' },
    cold: { x: 616, y: 214, w: 78, h: 46, label: 'COLD' },
    neutral: { x: 702, y: 214, w: 78, h: 46, label: 'WARM' },
    hot: { x: 788, y: 214, w: 78, h: 46, label: 'HOT' },
    reset: { x: 616, y: 422, w: 120, h: 42, label: 'RESTART' },
    mute: { x: 746, y: 422, w: 120, h: 42, label: 'SOUND' },
    prevLvl: { x: 616, y: 474, w: 120, h: 42, label: '< PREV' },
    nextLvl: { x: 746, y: 474, w: 120, h: 42, label: 'NEXT >' },
    winNext: { x: 308, y: 356, w: 284, h: 52, label: 'NEXT LEVEL' },
    retryLost: { x: 308, y: 356, w: 284, h: 52, label: 'TRY AGAIN' },
    replayAll: { x: 308, y: 372, w: 284, h: 52, label: 'PLAY AGAIN' }
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    scale = Math.min(vw / VIRTUAL_W, vh / VIRTUAL_H);
    const cssW = Math.floor(VIRTUAL_W * scale);
    const cssH = Math.floor(VIRTUAL_H * scale);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    offsetX = 0;
    offsetY = 0;
  }
  window.addEventListener('resize', resize);
  resize();

  function loadLevel(idx) {
    levelIndex = ((idx % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const def = LEVELS[levelIndex];
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    def.cells.forEach(item => {
      const cell = {
        c: item.c,
        r: item.r,
        type: item.type,
        powered: false,
        powerPulse: 0
      };
      if (item.type === 'strip') {
        cell.dir = item.dir;
        cell.side = item.side;
        cell.locked = !!item.locked;
        cell.visualDir = item.dir;
        cell.bendVisual = 0;
        cell.localTemp = def.startTemp;
        cell.discreteTemp = def.startTemp;
        cell.targetDeg = item.targetDeg !== undefined ? item.targetDeg : (item.side === 1 ? 82 : 18);
        cell.holdTimer = 0;
        cell.latched = false;
      }
      grid[item.r][item.c] = cell;
    });
    temp = def.startTemp;
    targetTempVisual = temp;
    tempVisual = temp;
    moves = 0;
    winTimer = 0;
    cuckooOut = 0;
    lastPoweredGoals = 0;
    selectedCell = null;
    pressure = 0;
    levelTime = 0;
    mode = 'playing';
    evaluatePower(true);
  }

  function getStripTipDir(cell, t) {
    if (t === TEMP_NEUTRAL) return cell.dir;
    // side = 1: brass on CW (right) side of strip
    //   HOT (+1): brass expands -> bends AWAY from brass -> CCW (+3)
    //   COLD (-1): brass contracts -> bends TOWARD brass -> CW (+1)
    if (t === TEMP_HOT) {
      return cell.side === 1 ? (cell.dir + 3) % 4 : (cell.dir + 1) % 4;
    } else {
      return cell.side === 1 ? (cell.dir + 1) % 4 : (cell.dir + 3) % 4;
    }
  }

  function spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 95;
      sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        r: 2 + Math.random() * 2.5,
        color
      });
    }
  }

  function evaluatePower(silent = false) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c]) grid[r][c].powered = false;
      }
    }

    const queue = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (cell && cell.type === 'source') {
          cell.powered = true;
          queue.push(cell);
        }
      }
    }

    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur.type === 'source' || cur.type === 'peg') {
        for (let d = 0; d < 4; d++) {
          const nc = cur.c + DX[d];
          const nr = cur.r + DY[d];
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
          const next = grid[nr][nc];
          if (!next || next.powered || next.type === 'wood') continue;
          next.powered = true;
          queue.push(next);
        }
      } else if (cur.type === 'strip') {
        const effTemp = cur.discreteTemp !== undefined ? cur.discreteTemp : temp;
        const tipDir = getStripTipDir(cur, effTemp);
        const nc = cur.c + DX[tipDir];
        const nr = cur.r + DY[tipDir];
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS) {
          const next = grid[nr][nc];
          if (next && !next.powered && next.type !== 'wood') {
            next.powered = true;
            queue.push(next);
          }
        }
      }
    }

    let totalGoals = 0;
    let poweredGoals = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (cell && cell.type === 'goal') {
          totalGoals++;
          if (cell.powered) poweredGoals++;
        }
      }
    }

    if (!silent && poweredGoals > lastPoweredGoals) {
      sound.playPowerChime();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (cell && cell.type === 'goal' && cell.powered) {
            spawnSparks(GRID_X + (c + 0.5) * CELL, GRID_Y + (r + 0.5) * CELL, '#ffd76a', 14);
          }
        }
      }
    }
    lastPoweredGoals = poweredGoals;

    if (!silent && mode === 'playing' && totalGoals > 0 && poweredGoals === totalGoals) {
      mode = 'won';
      winTimer = 0;
      const par = LEVELS[levelIndex].par;
      const stars = moves <= par ? 3 : moves <= par + 2 ? 2 : 1;
      starsEarned[levelIndex] = Math.max(starsEarned[levelIndex], stars);
      sound.playCuckoo();
      spawnSparks(GRID_X + GRID_W / 2, 108, '#ffe07a', 26);
    }
  }

  function setTemp(newTemp) {
    if (mode !== 'playing' || temp === newTemp) return;
    temp = newTemp;
    targetTempVisual = newTemp;
    // Sync all strip local temperatures with the attic thermostat
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (cell && cell.type === 'strip') {
          cell.localTemp = newTemp;
          cell.discreteTemp = newTemp;
        }
      }
    }
    moves++;
    sound.playTempSwitch(newTemp);
    evaluatePower(false);
  }

  // =========================================================================
  // INPUT HANDLING
  // =========================================================================
  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;
    return { x, y };
  }

  function hitBtn(p, btn) {
    return p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h;
  }

  function handlePointerMove(e) {
    const p = getPointerPos(e);
    hoverBtn = null;
    hoverCell = null;

    if (mode === 'title') {
      if (hitBtn(p, BUTTONS.start)) hoverBtn = 'start';
      return;
    }
    if (mode === 'playing' && selectedCell) {
      const sel = grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      if (sel && sel.type === 'strip' && !sel.latched && !isNodeBlockedByWeight(sel)) {
        const heat = heldKeys.has('w') || heldKeys.has('ArrowUp');
        const cool = heldKeys.has('s') || heldKeys.has('ArrowDown');
        if (heat !== cool) {
          const dir = heat ? 1 : -1;
          sel.localTemp = Math.max(-1, Math.min(1, (sel.localTemp || 0) + dir * dt * 1.2));
          const nextDiscrete = sel.localTemp >= 0.45 ? TEMP_HOT : sel.localTemp <= -0.45 ? TEMP_COLD : TEMP_NEUTRAL;
          if (nextDiscrete !== sel.discreteTemp) {
            sel.discreteTemp = nextDiscrete;
            sound.playTempSwitch(nextDiscrete);
            evaluatePower(false);
          }
        }
      }
    }

    // Phase 9: Update hold timers for bimetallic strip latches (within 3°C for 1s)
    if (mode === 'playing') {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell || cell.type !== 'strip' || cell.latched) continue;
          const curDeg = Math.round(((cell.localTemp !== undefined ? cell.localTemp : temp) + 1) * 50);
          if (Math.abs(curDeg - cell.targetDeg) <= 3) {
            cell.holdTimer = Math.min(1, cell.holdTimer + dt);
            if (cell.holdTimer >= 1) {
              cell.latched = true;
              sound.playPowerChime();
              spawnSparks(GRID_X + (c + 0.5) * CELL, GRID_Y + (r + 0.5) * CELL, '#6ef299', 16);
            }
          } else {
            cell.holdTimer = Math.max(0, cell.holdTimer - dt * 0.6);
          }
        }
      }
    }

    // Phase 10: Central pressure gauge rises while heating and slowly falls otherwise
    if (mode === 'playing') {
      levelTime += dt;
      const lvl = LEVELS[levelIndex];
      if (lvl.timeLimit && levelTime >= lvl.timeLimit) {
        mode = 'lost';
        loseReason = 'time';
        sound.playTick(160);
      }
      const sel = selectedCell && grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      const heatingStrip = sel && sel.type === 'strip' && !sel.latched && (heldKeys.has('w') || heldKeys.has('ArrowUp')) && !(heldKeys.has('s') || heldKeys.has('ArrowDown'));
      const heating = heatingStrip || temp === TEMP_HOT;
      if (heating) {
        pressure = Math.min(100, pressure + dt * 22);
      } else {
        pressure = Math.max(0, pressure - dt * 10);
      }
      // Phase 11: Lose level if pressure hits redline at 85
      if (pressure >= 85) {
        mode = 'lost';
        loseReason = 'pressure';
        sound.playTick(160);
        spawnSparks(GRID_X + GRID_W / 2, 148, '#ff6b4a', 26);
      }
    }

    if (mode === 'won') {
      if (hitBtn(p, BUTTONS.winNext)) hoverBtn = 'winNext';
      return;
    }
    if (mode === 'lost') {
      if (hitBtn(p, BUTTONS.retryLost)) hoverBtn = 'retryLost';
      return;
    }
    if (mode === 'complete') {
      if (hitBtn(p, BUTTONS.replayAll)) hoverBtn = 'replayAll';
      return;
    }

    for (const key of ['cold', 'neutral', 'hot', 'reset', 'mute', 'prevLvl', 'nextLvl']) {
      if (hitBtn(p, BUTTONS[key])) {
        hoverBtn = key;
        return;
      }
    }

    if (p.x >= GRID_X && p.x < GRID_X + GRID_W && p.y >= GRID_Y && p.y < GRID_Y + GRID_H) {
      const c = Math.floor((p.x - GRID_X) / CELL);
      const r = Math.floor((p.y - GRID_Y) / CELL);
      hoverCell = { c, r };
    }
  }

  function handlePointerDown(e) {
    sound.unlock();
    const p = getPointerPos(e);

    if (mode === 'title') {
      if (hitBtn(p, BUTTONS.start)) {
        sound.playTick(740);
        loadLevel(0);
      }
      return;
    }

    if (mode === 'playing' && selectedCell) {
      const sel = grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      if (sel && sel.type === 'strip' && !sel.latched && !isNodeBlockedByWeight(sel)) {
        const heat = heldKeys.has('w') || heldKeys.has('ArrowUp');
        const cool = heldKeys.has('s') || heldKeys.has('ArrowDown');
        if (heat !== cool) {
          const dir = heat ? 1 : -1;
          sel.localTemp = Math.max(-1, Math.min(1, (sel.localTemp || 0) + dir * dt * 1.2));
          const nextDiscrete = sel.localTemp >= 0.45 ? TEMP_HOT : sel.localTemp <= -0.45 ? TEMP_COLD : TEMP_NEUTRAL;
          if (nextDiscrete !== sel.discreteTemp) {
            sel.discreteTemp = nextDiscrete;
            sound.playTempSwitch(nextDiscrete);
            evaluatePower(false);
          }
        }
      }
    }

    // Phase 9: Update hold timers for bimetallic strip latches (within 3°C for 1s)
    if (mode === 'playing') {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell || cell.type !== 'strip' || cell.latched) continue;
          const curDeg = Math.round(((cell.localTemp !== undefined ? cell.localTemp : temp) + 1) * 50);
          if (Math.abs(curDeg - cell.targetDeg) <= 3) {
            cell.holdTimer = Math.min(1, cell.holdTimer + dt);
            if (cell.holdTimer >= 1) {
              cell.latched = true;
              sound.playPowerChime();
              spawnSparks(GRID_X + (c + 0.5) * CELL, GRID_Y + (r + 0.5) * CELL, '#6ef299', 16);
            }
          } else {
            cell.holdTimer = Math.max(0, cell.holdTimer - dt * 0.6);
          }
        }
      }
    }

    // Phase 10: Central pressure gauge rises while heating and slowly falls otherwise
    if (mode === 'playing') {
      levelTime += dt;
      const lvl = LEVELS[levelIndex];
      if (lvl.timeLimit && levelTime >= lvl.timeLimit) {
        mode = 'lost';
        loseReason = 'time';
        sound.playTick(160);
      }
      const sel = selectedCell && grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      const heatingStrip = sel && sel.type === 'strip' && !sel.latched && (heldKeys.has('w') || heldKeys.has('ArrowUp')) && !(heldKeys.has('s') || heldKeys.has('ArrowDown'));
      const heating = heatingStrip || temp === TEMP_HOT;
      if (heating) {
        pressure = Math.min(100, pressure + dt * 22);
      } else {
        pressure = Math.max(0, pressure - dt * 10);
      }
      // Phase 11: Lose level if pressure hits redline at 85
      if (pressure >= 85) {
        mode = 'lost';
        loseReason = 'pressure';
        sound.playTick(160);
        spawnSparks(GRID_X + GRID_W / 2, 148, '#ff6b4a', 26);
      }
    }

    if (mode === 'won') {
      if (hitBtn(p, BUTTONS.winNext)) {
        sound.playTick(760);
        if (levelIndex + 1 < LEVELS.length) {
          loadLevel(levelIndex + 1);
        } else {
          mode = 'complete';
          sound.playCuckoo();
        }
      }
      return;
    }

    if (mode === 'lost') {
      if (hitBtn(p, BUTTONS.retryLost)) {
        sound.playTick(540);
        loadLevel(levelIndex);
      }
      return;
    }

    if (mode === 'complete') {
      if (hitBtn(p, BUTTONS.replayAll)) {
        sound.playTick(760);
        loadLevel(0);
      }
      return;
    }

    if (hitBtn(p, BUTTONS.cold)) { setTemp(TEMP_COLD); return; }
    if (hitBtn(p, BUTTONS.neutral)) { setTemp(TEMP_NEUTRAL); return; }
    if (hitBtn(p, BUTTONS.hot)) { setTemp(TEMP_HOT); return; }
    if (hitBtn(p, BUTTONS.reset)) { sound.playTick(500); loadLevel(levelIndex); return; }
    if (hitBtn(p, BUTTONS.mute)) { sound.muted = !sound.muted; if (!sound.muted) sound.playTick(680); return; }
    if (hitBtn(p, BUTTONS.prevLvl)) { sound.playTick(540); loadLevel(levelIndex - 1); return; }
    if (hitBtn(p, BUTTONS.nextLvl)) { sound.playTick(640); loadLevel(levelIndex + 1); return; }

    if (p.x >= GRID_X && p.x < GRID_X + GRID_W && p.y >= GRID_Y && p.y < GRID_Y + GRID_H) {
      const c = Math.floor((p.x - GRID_X) / CELL);
      const r = Math.floor((p.y - GRID_Y) / CELL);
      const cell = grid[r][c];
      if (cell && cell.type === 'strip' && !cell.locked) {
        selectedCell = { c, r };
        cell.dir = (cell.dir + 1) % 4;
        moves++;
        sound.playTick(660);
        spawnSparks(GRID_X + (c + 0.5) * CELL, GRID_Y + (r + 0.5) * CELL, '#d6a452', 7);
        evaluatePower(false);
      } else if (cell && cell.type === 'strip' && cell.locked) {
        selectedCell = { c, r };
        sound.playTick(240);
      }
    }
  }

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerDown);

  window.addEventListener('keyup', e => {
    heldKeys.delete(e.key);
    heldKeys.delete(e.key.toLowerCase());
  });

  window.addEventListener('keydown', e => {
    sound.unlock();
    heldKeys.add(e.key);
    heldKeys.add(e.key.toLowerCase());
    if (mode === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      loadLevel(0);
      return;
    }
    if (mode === 'won' && (e.key === 'Enter' || e.key === ' ')) {
      if (levelIndex + 1 < LEVELS.length) loadLevel(levelIndex + 1);
      else mode = 'complete';
      return;
    }
    if (mode === 'lost' && (e.key === 'Enter' || e.key === ' ' || e.key === 'r' || e.key === 'R')) {
      loadLevel(levelIndex);
      return;
    }
    if (mode !== 'playing') return;
    if (e.key >= '1' && e.key <= '4') {
      const nodes = getStripNodes();
      const idx = parseInt(e.key, 10) - 1;
      if (nodes[idx]) {
        selectedCell = { c: nodes[idx].c, r: nodes[idx].r };
        sound.playTick(nodes[idx].locked ? 300 : 720);
      }
      return;
    }
    if ((e.key === ' ' || e.key === 'Enter') && selectedCell) {
      const cell = grid[selectedCell.r][selectedCell.c];
      if (cell && cell.type === 'strip' && !cell.locked) {
        cell.dir = (cell.dir + 1) % 4;
        moves++;
        sound.playTick(660);
        spawnSparks(GRID_X + (cell.c + 0.5) * CELL, GRID_Y + (cell.r + 0.5) * CELL, '#d6a452', 7);
        evaluatePower(false);
      }
      return;
    }
    if (e.key === 'q' || e.key === 'Q') setTemp(TEMP_COLD);
    if (e.key === 'e' || e.key === 'E') setTemp(TEMP_HOT);
    if (e.key === 'r' || e.key === 'R') loadLevel(levelIndex);
  });

  // =========================================================================
  // DRAWING HELPERS (100% Canvas shapes — carved clockmaker attic)
  // =========================================================================
  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawGear(cx, cy, outerR, teeth, rot, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    const innerR = outerR * 0.78;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = a0 + (0.2 / teeth) * Math.PI * 2;
      const a2 = a0 + (0.5 / teeth) * Math.PI * 2;
      const a3 = a0 + (0.7 / teeth) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = '#241810';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAtticBackground() {
    // Warm timber wall gradient
    const bg = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
    bg.addColorStop(0, '#1c130d');
    bg.addColorStop(0.55, '#2b1d13');
    bg.addColorStop(1, '#19100a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // Subtle vertical wood planks
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIRTUAL_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIRTUAL_H);
      ctx.stroke();
    }

    // Arched leaded-glass attic window (far right background)
    const wx = 752;
    const wy = 88;
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, wy, 72, Math.PI, 0);
    ctx.lineTo(wx + 72, wy + 70);
    ctx.lineTo(wx - 72, wy + 70);
    ctx.closePath();
    const sky = ctx.createRadialGradient(wx, wy, 8, wx, wy, 110);
    if (temp === TEMP_COLD) {
      sky.addColorStop(0, '#9bd0ff');
      sky.addColorStop(1, '#26456b');
    } else if (temp === TEMP_HOT) {
      sky.addColorStop(0, '#ffd485');
      sky.addColorStop(1, '#6b2f1c');
    } else {
      sky.addColorStop(0, '#c8d7ea');
      sky.addColorStop(1, '#2b394e');
    }
    ctx.fillStyle = sky;
    ctx.fill();
    ctx.strokeStyle = '#3b2618';
    ctx.lineWidth = 8;
    ctx.stroke();
    // Window crossbars
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 72);
    ctx.lineTo(wx, wy + 70);
    ctx.moveTo(wx - 72, wy);
    ctx.lineTo(wx + 72, wy);
    ctx.stroke();
    ctx.restore();

    // Diagonal light beam from window
    ctx.save();
    const beam = ctx.createLinearGradient(wx, wy, 480, 560);
    beam.addColorStop(0, 'rgba(255, 232, 180, 0.11)');
    beam.addColorStop(1, 'rgba(255, 232, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(wx - 66, wy - 10);
    ctx.lineTo(wx + 66, wy + 10);
    ctx.lineTo(680, VIRTUAL_H);
    ctx.lineTo(300, VIRTUAL_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Slanted attic roof rafters
    ctx.fillStyle = '#23160e';
    ctx.strokeStyle = '#120b06';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(250, 0);
    ctx.lineTo(0, 175);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(VIRTUAL_W, 0);
    ctx.lineTo(VIRTUAL_W - 250, 0);
    ctx.lineTo(VIRTUAL_W, 175);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Decorative background gears slowly turning
    drawGear(88, 600, 62, 14, animTime * 0.15, '#3b2819', '#24170d');
    drawGear(174, 650, 44, 10, -animTime * 0.21, '#49311e', '#24170d');

    // Dust motes
    for (const m of dustMotes) {
      const tw = 0.65 + 0.35 * Math.sin(animTime * 1.4 + m.phase);
      ctx.fillStyle = `rgba(255, 224, 160, ${(m.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCuckooCabinet() {
    const cx = GRID_X + GRID_W / 2;
    const cabX = GRID_X - 28;
    const cabY = 128;
    const cabW = GRID_W + 56;
    const cabH = GRID_H + 86;

    // Swinging pendulum underneath
    const swing = Math.sin(animTime * 2.2) * 0.18;
    ctx.save();
    ctx.translate(cx, cabY + cabH - 6);
    ctx.rotate(swing);
    ctx.strokeStyle = '#a87c3c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 56);
    ctx.stroke();
    ctx.fillStyle = '#e0b052';
    ctx.strokeStyle = '#6e4918';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 56, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Cabinet shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    roundRectPath(cabX + 10, cabY + 12, cabW, cabH, 16);
    ctx.fill();

    // Main carved walnut cabinet
    const wood = ctx.createLinearGradient(cabX, cabY, cabX + cabW, cabY + cabH);
    wood.addColorStop(0, '#5a3820');
    wood.addColorStop(0.5, '#462a16');
    wood.addColorStop(1, '#311c0e');
    ctx.fillStyle = wood;
    roundRectPath(cabX, cabY, cabW, cabH, 16);
    ctx.fill();
    ctx.strokeStyle = '#8b5e34';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Peaked chalet roof with carved eaves
    ctx.fillStyle = '#3b2312';
    ctx.strokeStyle = '#8b5e34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cabX - 24, cabY + 16);
    ctx.lineTo(cx, 22);
    ctx.lineTo(cabX + cabW + 24, cabY + 16);
    ctx.lineTo(cabX + cabW, cabY + 34);
    ctx.lineTo(cx, 48);
    ctx.lineTo(cabX, cabY + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof finial ornament
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(cx, 20, 8, 0, Math.PI * 2);
    ctx.fill();

    // Cuckoo Door Arch
    const dx = cx;
    const dy = 114;
    ctx.fillStyle = '#180f09';
    ctx.strokeStyle = '#c9933c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dx, dy, 34, Math.PI, 0);
    ctx.lineTo(dx + 34, dy + 28);
    ctx.lineTo(dx - 34, dy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hinged doors opening outward when cuckooOut > 0
    const open = cuckooOut;
    const doorW = 34 * (1 - open * 0.72);
    ctx.fillStyle = '#6e4526';
    ctx.strokeStyle = '#2d1a0d';
    ctx.lineWidth = 2;
    // Left door
    ctx.fillRect(dx - 34, dy - 30, doorW, 56);
    ctx.strokeRect(dx - 34, dy - 30, doorW, 56);
    // Right door
    ctx.fillRect(dx + 34 - doorW, dy - 30, doorW, 56);
    ctx.strokeRect(dx + 34 - doorW, dy - 30, doorW, 56);

    // Animated Cuckoo Bird!
    if (open > 0.05) {
      const bob = Math.sin(animTime * 9) * 4 * open;
      ctx.save();
      ctx.translate(dx, dy + 4 + bob);
      ctx.scale(open, open);
      // Bird body
      ctx.fillStyle = '#d9a441';
      ctx.strokeStyle = '#5c3b14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing
      ctx.fillStyle = '#8b5a2b';
      ctx.beginPath();
      ctx.ellipse(-6, 6, 10, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#e5b85c';
      ctx.beginPath();
      ctx.arc(8, -10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Beak (opens slightly while singing)
      ctx.fillStyle = '#f28c28';
      ctx.beginPath();
      ctx.moveTo(17, -12);
      ctx.lineTo(28, -9);
      ctx.lineTo(17, -6);
      ctx.closePath();
      ctx.fill();
      // Eye
      ctx.fillStyle = '#140c06';
      ctx.beginPath();
      ctx.arc(11, -12, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Inner recessed brass-framed clockplate
    const plateGrad = ctx.createLinearGradient(GRID_X, GRID_Y, GRID_X, GRID_Y + GRID_H);
    if (temp === TEMP_COLD) {
      plateGrad.addColorStop(0, '#1e2c38');
      plateGrad.addColorStop(1, '#141e27');
    } else if (temp === TEMP_HOT) {
      plateGrad.addColorStop(0, '#362118');
      plateGrad.addColorStop(1, '#22130d');
    } else {
      plateGrad.addColorStop(0, '#2b2017');
      plateGrad.addColorStop(1, '#1b140e');
    }
    ctx.fillStyle = plateGrad;
    roundRectPath(GRID_X, GRID_Y, GRID_W, GRID_H, 8);
    ctx.fill();
    ctx.strokeStyle = '#c4923e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Subtle brass grid lines & corner rivets
    ctx.strokeStyle = 'rgba(204, 158, 84, 0.16)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(GRID_X + c * CELL, GRID_Y);
      ctx.lineTo(GRID_X + c * CELL, GRID_Y + GRID_H);
      ctx.stroke();
    }
    for (let r = 1; r < ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(GRID_X, GRID_Y + r * CELL);
      ctx.lineTo(GRID_X + GRID_W, GRID_Y + r * CELL);
      ctx.stroke();
    }
  }

  function drawBimetallicStrip(cell, cx, cy) {
    // Smoothly interpolate direction and bend
    let diff = cell.dir - cell.visualDir;
    while (diff > 2) diff -= 4;
    while (diff < -2) diff += 4;
    cell.visualDir += diff * 0.22;

    const stripTemp = cell.localTemp !== undefined ? cell.localTemp : tempVisual;
    const targetBend = stripTemp * (-cell.side); // +1 HOT & side=1 -> CCW (-1); -1 COLD & side=1 -> CW (+1)
    cell.bendVisual += (targetBend - cell.bendVisual) * 0.18;

    const baseAngle = (cell.visualDir - 1) * (Math.PI / 2); // dir 1=Right is angle 0
    const len = CELL * 0.62;
    const bendOffset = cell.bendVisual * (CELL * 0.56);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(baseAngle);

    // Highlight ring on hover if rotatable
    if (hoverCell && hoverCell.c === cell.c && hoverCell.r === cell.r && !cell.locked) {
      ctx.strokeStyle = 'rgba(255, 224, 122, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, CELL * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Pulsing selection ring when node is selected (click or keys 1-4)
    if (selectedCell && selectedCell.c === cell.c && selectedCell.r === cell.r) {
      const pulse = 0.72 + 0.28 * Math.sin(animTime * 6);
      ctx.strokeStyle = `rgba(255, 232, 130, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, CELL * 0.46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Power glow along the curved strip
    if (cell.powered) {
      ctx.strokeStyle = 'rgba(255, 212, 92, 0.48)';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.55, 0, len, bendOffset);
      ctx.stroke();
    }

    // Two-layer ribbon: Brass (gold) on `cell.side`, Steel (cool silver-blue) on `-cell.side`
    const off = 3.2;
    const brassOff = cell.side * off;
    const steelOff = -cell.side * off;

    // Steel layer
    ctx.strokeStyle = cell.powered ? '#9ad1ff' : '#7b8fa3';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, steelOff);
    ctx.quadraticCurveTo(len * 0.55, steelOff, len, bendOffset + steelOff * 0.8);
    ctx.stroke();

    // Brass layer
    ctx.strokeStyle = cell.powered ? '#ffe066' : '#d69e3a';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, brassOff);
    ctx.quadraticCurveTo(len * 0.55, brassOff, len, bendOffset + brassOff * 0.8);
    ctx.stroke();

    // Tip contact ball
    ctx.fillStyle = cell.powered ? '#fff2a6' : '#d8b46e';
    ctx.strokeStyle = '#3b2610';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(len, bendOffset, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Anchor hub (wingnut if rotatable, dark iron screw if locked)
    ctx.fillStyle = cell.locked ? '#4d4640' : '#c9933c';
    ctx.strokeStyle = '#1e140c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!cell.locked) {
      // Brass wingnut slot
      ctx.strokeStyle = '#ffe59c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    } else {
      // Locked X screw
      ctx.strokeStyle = '#1c1815';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(5, 5);
      ctx.moveTo(5, -5);
      ctx.lineTo(-5, 5);
      ctx.stroke();
    }

    ctx.restore();

    // Phase 9: Temperature readout, target °C, and latch hold progress ring
    const curDeg = Math.round(((cell.localTemp !== undefined ? cell.localTemp : temp) + 1) * 50);
    if (cell.holdTimer > 0 && !cell.latched) {
      ctx.save();
      ctx.strokeStyle = '#6ef299';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cell.holdTimer);
      ctx.stroke();
      ctx.restore();
    }
    if (cell.latched) {
      ctx.save();
      ctx.strokeStyle = '#6ef299';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelY = cy + CELL * 0.42;
    ctx.fillStyle = cell.latched ? '#6ef299' : (Math.abs(curDeg - cell.targetDeg) <= 3 ? '#ffe07a' : '#e0cba4');
    ctx.fillText(cell.latched ? `LOCK ${cell.targetDeg}°` : `${curDeg}° / ${cell.targetDeg}°`, cx, labelY);
    ctx.restore();
  }

  function drawGridCells() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (!cell) continue;
        const cx = GRID_X + (c + 0.5) * CELL;
        const cy = GRID_Y + (r + 0.5) * CELL;

        if (cell.type === 'wood') {
          ctx.fillStyle = '#4e301a';
          ctx.strokeStyle = '#28170b';
          ctx.lineWidth = 3;
          roundRectPath(GRID_X + c * CELL + 10, GRID_Y + r * CELL + 10, CELL - 20, CELL - 20, 8);
          ctx.fill();
          ctx.stroke();
          // Small carved X detail
          ctx.strokeStyle = 'rgba(204, 152, 92, 0.25)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 14, cy - 14);
          ctx.lineTo(cx + 14, cy + 14);
          ctx.moveTo(cx + 14, cy - 14);
          ctx.lineTo(cx - 14, cy + 14);
          ctx.stroke();
        } else if (cell.type === 'source') {
          // Mainspring glowing gear
          const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 40);
          glow.addColorStop(0, 'rgba(255, 210, 86, 0.65)');
          glow.addColorStop(1, 'rgba(255, 160, 40, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy, 40, 0, Math.PI * 2);
          ctx.fill();

          drawGear(cx, cy, 29, 10, animTime * 1.1, '#f2bd46', '#5e3c11');
          ctx.fillStyle = '#fff5c2';
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell.type === 'peg') {
          if (cell.powered) {
            const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
            g.addColorStop(0, 'rgba(255, 224, 112, 0.55)');
            g.addColorStop(1, 'rgba(255, 200, 70, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, 28, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = cell.powered ? '#ffdf6b' : '#8d6e3f';
          ctx.strokeStyle = cell.powered ? '#fff4c2' : '#3a2815';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (cell.type === 'goal') {
          // Cuckoo Latch bell terminal
          if (cell.powered) {
            const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 38);
            g.addColorStop(0, 'rgba(130, 255, 160, 0.6)');
            g.addColorStop(1, 'rgba(80, 220, 120, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, 38, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = cell.powered ? '#6ef299' : '#6e472b';
          ctx.strokeStyle = cell.powered ? '#e2ffeb' : '#d6a452';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = cell.powered ? '#0f3d20' : '#f0d5a0';
          ctx.font = 'bold 14px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cell.powered ? 'ON' : 'BELL', cx, cy + 1);
        } else if (cell.type === 'strip') {
          drawBimetallicStrip(cell, cx, cy);
        }
      }
    }
  }

  function drawButton(btn, key, active = false, accent = '#c9933c') {
    const hovered = hoverBtn === key;
    ctx.save();
    ctx.fillStyle = active ? accent : hovered ? '#5a3a22' : '#3a2415';
    ctx.strokeStyle = active ? '#fff0bd' : hovered ? '#f0c46c' : '#8b6232';
    ctx.lineWidth = 2.5;
    roundRectPath(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#1e1209' : '#f5e2ba';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = key === 'mute' ? (sound.muted ? 'MUTED' : 'SOUND') : btn.label;
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
    ctx.restore();
  }

  function drawSidePanel() {
    const px = 600;
    const py = 108;
    const pw = 282;
    const ph = 442;

    // Carved side plaque
    ctx.fillStyle = 'rgba(34, 22, 14, 0.92)';
    ctx.strokeStyle = '#9c6e38';
    ctx.lineWidth = 3;
    roundRectPath(px, py, pw, ph, 14);
    ctx.fill();
    ctx.stroke();

    const lvl = LEVELS[levelIndex];
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#d9a441';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(`TIMEPIECE ${levelIndex + 1} / ${LEVELS.length}`, px + 18, py + 16);

    ctx.fillStyle = '#f8e9c8';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(lvl.name, px + 18, py + 34);

    // Moves & Par
    ctx.fillStyle = '#c8aa7e';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`Moves: ${moves}   (Par: ${lvl.par})`, px + 18, py + 62);

    // Thermostat section
    ctx.fillStyle = '#e6c07b';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('ATTIC THERMOSTAT', px + 18, py + 86);

    drawButton(BUTTONS.cold, 'cold', temp === TEMP_COLD, '#73b9ff');
    drawButton(BUTTONS.neutral, 'neutral', temp === TEMP_NEUTRAL, '#e6b85c');
    drawButton(BUTTONS.hot, 'hot', temp === TEMP_HOT, '#ff8547');

    // Strip bending legend
    const ly = py + 166;
    ctx.fillStyle = '#24170e';
    roundRectPath(px + 14, ly, pw - 28, 134, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(204, 158, 84, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f0d5a0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('HOW IT WORKS', px + 24, ly + 12);

    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#e8c166';
    ctx.fillText('• Brass expands more than steel.', px + 24, ly + 34);
    ctx.fillStyle = '#ff9d66';
    ctx.fillText('• HOT: bends AWAY from brass.', px + 24, ly + 54);
    ctx.fillStyle = '#8cc7ff';
    ctx.fillText('• COLD: bends TOWARD brass.', px + 24, ly + 74);
    ctx.fillStyle = '#d6c3a5';
    ctx.fillText('• Click wingnut strips to rotate.', px + 24, ly + 94);
    ctx.fillStyle = '#a89276';
    ctx.fillText('1-4=Select W/↑=Heat S/↓=Cool R=Reset', px + 24, ly + 114);

    // Control buttons
    drawButton(BUTTONS.reset, 'reset');
    drawButton(BUTTONS.mute, 'mute');
    drawButton(BUTTONS.prevLvl, 'prevLvl');
    drawButton(BUTTONS.nextLvl, 'nextLvl');

    // Progress dots
    const dotY = py + ph - 16;
    for (let i = 0; i < LEVELS.length; i++) {
      const dx = px + pw / 2 + (i - (LEVELS.length - 1) / 2) * 22;
      ctx.beginPath();
      ctx.arc(dx, dotY, i === levelIndex ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = starsEarned[i] > 0 ? '#ffd45c' : i === levelIndex ? '#d99b3d' : '#4a3525';
      ctx.fill();
      ctx.strokeStyle = '#9c6e38';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function drawTitleScreen() {
    drawAtticBackground();
    drawGear(450, 265, 118, 18, animTime * 0.2, 'rgba(92, 62, 34, 0.35)', '#6e4921');
    drawGear(450, 265, 76, 12, -animTime * 0.35, 'rgba(138, 92, 42, 0.4)', '#a67432');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5b85c';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText('Cuckoo Bimetallic', VIRTUAL_W / 2, 108);

    ctx.fillStyle = '#c8aa7e';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('A Carved Clockmaker Attic Puzzle  •  G0961', VIRTUAL_W / 2, 150);

    // Controls card (left)
    ctx.fillStyle = 'rgba(30, 20, 12, 0.88)';
    ctx.strokeStyle = '#9c6e38';
    ctx.lineWidth = 2.5;
    roundRectPath(106, 198, 326, 246, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe07a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('CONTROLS', 132, 232);
    ctx.fillStyle = '#e8d8bc';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('• Click a strip or press 1–4 to select', 132, 268);
    ctx.fillText('• Space / Enter rotates unlocked strips', 132, 298);
    ctx.fillText('• Hold W / ↑ to heat selected strip', 132, 328);
    ctx.fillText('• Hold S / ↓ to cool selected strip', 132, 358);
    ctx.fillText('• Q / E switches attic Cold / Hot', 132, 388);
    ctx.fillText('• R resets the current level', 132, 418);

    // Rules card (right)
    ctx.fillStyle = 'rgba(30, 20, 12, 0.88)';
    ctx.strokeStyle = '#9c6e38';
    ctx.lineWidth = 2.5;
    roundRectPath(468, 198, 326, 246, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe07a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('RULES', 494, 232);
    ctx.fillStyle = '#e8d8bc';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('• Brass expands more than steel.', 494, 268);
    ctx.fillText('• HOT bends away from the brass side.', 494, 298);
    ctx.fillText('• COLD bends toward the brass side.', 494, 328);
    ctx.fillText('• Hold within ±3°C for 1s to lock latch.', 494, 358);
    ctx.fillText('• Route power to every BELL goal.', 494, 388);
    ctx.fillStyle = '#ff9d7a';
    ctx.fillText('• Keep steam pressure below 85!', 494, 418);

    drawButton(BUTTONS.start, 'start', hoverBtn === 'start', '#d9a441');
  }

  function drawWinOverlay() {
    ctx.fillStyle = 'rgba(18, 11, 6, 0.7)';
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    roundRectPath(240, 165, 420, 270, 18);
    ctx.fillStyle = '#2d1e12';
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe07a';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('Level Complete!', VIRTUAL_W / 2, 218);

    ctx.fillStyle = '#e8d8bc';
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`${LEVELS[levelIndex].name} complete`, VIRTUAL_W / 2, 260);

    const stars = starsEarned[levelIndex] || 1;
    let starStr = '';
    for (let i = 0; i < 3; i++) starStr += i < stars ? '★ ' : '☆ ';
    ctx.fillStyle = '#ffd45c';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText(starStr.trim(), VIRTUAL_W / 2, 306);

    drawButton(BUTTONS.winNext, 'winNext', hoverBtn === 'winNext', '#d9a441');
  }

  function drawCompleteOverlay() {
    drawAtticBackground();
    drawGear(450, 275, 134, 20, animTime * 0.22, 'rgba(130, 88, 38, 0.35)', '#8c6230');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe07a';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('Master Clockmaker!', VIRTUAL_W / 2, 205);

    const totalStars = starsEarned.reduce((a, b) => a + b, 0);
    ctx.fillStyle = '#f5e2ba';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`All ${LEVELS.length} timepieces restored`, VIRTUAL_W / 2, 262);

    ctx.fillStyle = '#ffd45c';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`★ ${totalStars} / ${LEVELS.length * 3}`, VIRTUAL_W / 2, 314);

    drawButton(BUTTONS.replayAll, 'replayAll', hoverBtn === 'replayAll', '#d9a441');
  }

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  let lastTs = performance.now();

  function update(dt) {
    animTime += dt;
    tempVisual += (targetTempVisual - tempVisual) * Math.min(1, dt * 7);

    // Update dust motes
    for (const m of dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > VIRTUAL_W + 10) m.x = -10;
      if (m.y > VIRTUAL_H + 10) m.y = -10;
      if (m.y < -10) m.y = VIRTUAL_H + 10;
    }

    // Update sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    if (mode === 'playing' && selectedCell) {
      const sel = grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      if (sel && sel.type === 'strip' && !sel.latched && !isNodeBlockedByWeight(sel)) {
        const heat = heldKeys.has('w') || heldKeys.has('ArrowUp');
        const cool = heldKeys.has('s') || heldKeys.has('ArrowDown');
        if (heat !== cool) {
          const dir = heat ? 1 : -1;
          sel.localTemp = Math.max(-1, Math.min(1, (sel.localTemp || 0) + dir * dt * 1.2));
          const nextDiscrete = sel.localTemp >= 0.45 ? TEMP_HOT : sel.localTemp <= -0.45 ? TEMP_COLD : TEMP_NEUTRAL;
          if (nextDiscrete !== sel.discreteTemp) {
            sel.discreteTemp = nextDiscrete;
            sound.playTempSwitch(nextDiscrete);
            evaluatePower(false);
          }
        }
      }
    }

    // Phase 9: Update hold timers for bimetallic strip latches (within 3°C for 1s)
    if (mode === 'playing') {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell || cell.type !== 'strip' || cell.latched) continue;
          const curDeg = Math.round(((cell.localTemp !== undefined ? cell.localTemp : temp) + 1) * 50);
          if (Math.abs(curDeg - cell.targetDeg) <= 3) {
            cell.holdTimer = Math.min(1, cell.holdTimer + dt);
            if (cell.holdTimer >= 1) {
              cell.latched = true;
              sound.playPowerChime();
              spawnSparks(GRID_X + (c + 0.5) * CELL, GRID_Y + (r + 0.5) * CELL, '#6ef299', 16);
            }
          } else {
            cell.holdTimer = Math.max(0, cell.holdTimer - dt * 0.6);
          }
        }
      }
    }

    // Phase 10: Central pressure gauge rises while heating and slowly falls otherwise
    if (mode === 'playing') {
      levelTime += dt;
      const lvl = LEVELS[levelIndex];
      if (lvl.timeLimit && levelTime >= lvl.timeLimit) {
        mode = 'lost';
        loseReason = 'time';
        sound.playTick(160);
      }
      const sel = selectedCell && grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
      const heatingStrip = sel && sel.type === 'strip' && !sel.latched && (heldKeys.has('w') || heldKeys.has('ArrowUp')) && !(heldKeys.has('s') || heldKeys.has('ArrowDown'));
      const heating = heatingStrip || temp === TEMP_HOT;
      if (heating) {
        pressure = Math.min(100, pressure + dt * 22);
      } else {
        pressure = Math.max(0, pressure - dt * 10);
      }
      // Phase 11: Lose level if pressure hits redline at 85
      if (pressure >= 85) {
        mode = 'lost';
        loseReason = 'pressure';
        sound.playTick(160);
        spawnSparks(GRID_X + GRID_W / 2, 148, '#ff6b4a', 26);
      }
    }

    if (mode === 'won') {
      winTimer += dt;
      cuckooOut += (1 - cuckooOut) * Math.min(1, dt * 8);
    } else {
      cuckooOut += (0 - cuckooOut) * Math.min(1, dt * 6);
    }
  }

  function drawPressureGauge() {
    const gx = GRID_X + GRID_W / 2;
    const gy = 148;
    const gr = 26;
    ctx.save();
    // Outer brass bezel
    ctx.fillStyle = '#1e140c';
    ctx.strokeStyle = '#c9933c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red danger arc (85..100)
    const startA = Math.PI * 0.75;
    const endA = Math.PI * 2.25;
    const redStart = startA + (endA - startA) * 0.85;
    ctx.strokeStyle = '#e05a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(gx, gy, gr - 6, redStart, endA);
    ctx.stroke();

    // Needle
    const pct = Math.max(0, Math.min(100, pressure)) / 100;
    const na = startA + (endA - startA) * pct;
    ctx.strokeStyle = pct > 0.75 ? '#ff7b54' : '#ffe07a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(na) * (gr - 6), gy + Math.sin(na) * (gr - 6));
    ctx.stroke();

    ctx.fillStyle = '#c9933c';
    ctx.beginPath();
    ctx.arc(gx, gy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Numeric readout
    ctx.fillStyle = '#f5e2ba';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(pressure), gx, gy + 13);
    ctx.restore();
  }

  function isNodeBlockedByWeight(cell) {
    const weights = LEVELS[levelIndex].weights;
    if (!weights) return false;
    const nodes = getStripNodes();
    const idx = nodes.indexOf(cell);
    if (idx < 0) return false;
    return weights.some(w => w.nodeIdx === idx && levelTime >= w.dropAt && levelTime < w.dropAt + w.duration);
  }

  function drawCuckooWeights() {
    const weights = LEVELS[levelIndex].weights;
    if (!weights || mode !== 'playing') return;
    const nodes = getStripNodes();
    for (const w of weights) {
      const node = nodes[w.nodeIdx];
      if (!node) continue;
      const cx = GRID_X + (node.c + 0.5) * CELL;
      const cy = GRID_Y + (node.r + 0.5) * CELL;
      const warning = levelTime >= w.warnAt && levelTime < w.dropAt;
      const active = levelTime >= w.dropAt && levelTime < w.dropAt + w.duration;
      if (!warning && !active) continue;

      ctx.save();
      if (warning) {
        const blink = 0.5 + 0.5 * Math.sin(animTime * 14);
        ctx.strokeStyle = `rgba(255, 190, 60, ${blink.toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, GRID_Y);
        ctx.lineTo(cx, cy - 22);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(255, 140, 40, ${blink.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy - 28, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a0e06';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', cx, cy - 28);
      } else if (active) {
        ctx.strokeStyle = '#a8844c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, GRID_Y);
        ctx.lineTo(cx, cy - 16);
        ctx.stroke();
        ctx.fillStyle = '#704922';
        ctx.strokeStyle = '#e0a94c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe07a';
        ctx.font = 'bold 8px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BLOCK', cx, cy);
      }
      ctx.restore();
    }
  }

  function drawHudBar() {
    const bx = 24;
    const by = 12;
    const bw = VIRTUAL_W - 48;
    const bh = 36;
    ctx.save();
    ctx.fillStyle = 'rgba(28, 18, 11, 0.92)';
    ctx.strokeStyle = '#9c6e38';
    ctx.lineWidth = 2;
    roundRectPath(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    const nodes = getStripNodes();
    const tripped = nodes.filter(n => n.latched).length;
    const sel = selectedCell && grid[selectedCell.r] && grid[selectedCell.r][selectedCell.c];
    const selTemp = sel && sel.type === 'strip'
      ? `${Math.round(((sel.localTemp !== undefined ? sel.localTemp : temp) + 1) * 50)}°C`
      : `${Math.round((temp + 1) * 50)}°C`;

    const lvlLimit = LEVELS[levelIndex].timeLimit;
    const displaySecs = lvlLimit ? Math.max(0, lvlLimit - levelTime) : levelTime;
    const mins = Math.floor(displaySecs / 60);
    const secs = Math.floor(displaySecs % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const items = [
      { label: 'LEVEL', val: `${levelIndex + 1}/${LEVELS.length}`, color: '#ffe07a' },
      { label: 'LATCHES', val: `${tripped}/${nodes.length}`, color: tripped === nodes.length && nodes.length > 0 ? '#6ef299' : '#f5e2ba' },
      { label: 'TEMP', val: selTemp, color: '#9cd0ff' },
      { label: 'PRESSURE', val: `${Math.round(pressure)}/85`, color: pressure >= 70 ? '#ff7b54' : '#f5e2ba' },
      { label: lvlLimit ? 'TIMER' : 'TIME', val: timeStr, color: lvlLimit && displaySecs <= 15 ? '#ff7b54' : '#e6c07b' }
    ];

    const segW = bw / items.length;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    items.forEach((it, i) => {
      const cx = bx + segW * (i + 0.5);
      ctx.fillStyle = '#a88c66';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText(it.label, cx - 34, by + bh / 2);
      ctx.fillStyle = it.color;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(it.val, cx + 24, by + bh / 2);
    });
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    if (mode === 'title') {
      drawTitleScreen();
      return;
    }
    if (mode === 'complete') {
      drawCompleteOverlay();
      return;
    }

    drawAtticBackground();
    drawCuckooCabinet();
    drawPressureGauge();
    drawGridCells();
    drawCuckooWeights();
    drawSidePanel();
    drawHudBar();

    // Hint bar at bottom of cabinet
    ctx.fillStyle = '#e5cfa2';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(LEVELS[levelIndex].hint, GRID_X + GRID_W / 2, GRID_Y + GRID_H + 22);

    // Render sparks
    for (const s of sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (mode === 'won' && winTimer > 0.75) {
      drawWinOverlay();
    }
    if (mode === 'lost') {
      ctx.fillStyle = 'rgba(28, 10, 8, 0.74)';
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
      roundRectPath(240, 165, 420, 270, 18);
      ctx.fillStyle = '#2b1612';
      ctx.fill();
      ctx.strokeStyle = '#e05a3a';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ff7b54';
      ctx.font = 'bold 32px Georgia, serif';
      ctx.fillText(loseReason === 'time' ? "Time's Up!" : 'Overpressure!', VIRTUAL_W / 2, 224);
      ctx.fillStyle = '#f2d9c9';
      ctx.font = '18px Georgia, serif';
      ctx.fillText(
        loseReason === 'time' ? 'The 90-second timer ran out.' : 'Steam reached the redline (85).',
        VIRTUAL_W / 2, 274
      );
      ctx.fillStyle = '#d4b49c';
      ctx.font = '15px Georgia, serif';
      ctx.fillText(
        loseReason === 'time' ? 'Lock every latch before the clock runs down.' : 'Release heat sooner to keep the clock safe.',
        VIRTUAL_W / 2, 310
      );
      drawButton(BUTTONS.retryLost, 'retryLost', hoverBtn === 'retryLost', '#e05a3a');
    }
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
