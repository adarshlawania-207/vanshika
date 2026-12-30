/* ============================================================
   Star Garden — a cosy star-catching game for Vanshika
   Vanilla JS + Canvas, no dependencies, no build step.
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------ helpers ------------------------------ */
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const chance = (p) => Math.random() < p;

  /* ------------------------------- dom -------------------------------- */
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const ui = {
    score: document.getElementById('score'),
    combo: document.getElementById('combo'),
    level: document.getElementById('level'),
    lives: document.getElementById('lives'),
    startOverlay: document.getElementById('startOverlay'),
    overOverlay: document.getElementById('overOverlay'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    startBtn: document.getElementById('startBtn'),
    againBtn: document.getElementById('againBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    muteBtn: document.getElementById('muteBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    bestStart: document.getElementById('bestStart'),
    finalScore: document.getElementById('finalScore'),
    finalStars: document.getElementById('finalStars'),
    finalBest: document.getElementById('finalBest'),
    overTitle: document.getElementById('overTitle')
  };

  const STORE = {
    best: 'stargarden.best',
    muted: 'stargarden.muted'
  };

  function loadNumber(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const n = raw === null ? NaN : Number(raw);
      return Number.isFinite(n) ? n : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function saveValue(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (err) { /* private mode */ }
  }

  /* ------------------------------- sizes ------------------------------- */
  let W = 0;
  let H = 0;
  let DPR = 1;
  let unit = 1; // relative sizing helper

  const view = {
    playerR: 34,
    objR: 24,
    playerY: 0
  };

  function measure() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, window.innerWidth);
    H = Math.max(360, window.innerHeight);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    unit = clamp(Math.min(W, H) / 760, 0.62, 1.35);
    view.playerR = clamp(Math.min(W, H) * 0.055, 22, 40);
    view.objR = clamp(Math.min(W, H) * 0.036, 15, 27);
    view.playerY = H - clamp(H * 0.13, 78, 132);

    buildSky();
    if (player) {
      player.y = view.playerY;
      player.r = view.playerR;
      player.x = clamp(player.x, player.r, W - player.r);
      player.targetX = clamp(player.targetX, player.r, W - player.r);
    }
  }

  /* ------------------------------ audio -------------------------------- */
  const audio = {
    ctx: null,
    muted: loadNumber(STORE.muted, 0) === 1,
    master: null,

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    },

    tone(opts) {
      if (this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + (opts.delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.from, t0);
      if (opts.to && opts.to !== opts.from) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + opts.dur);
      }
      const peak = (opts.gain == null ? 0.3 : opts.gain);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      osc.connect(gain).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + opts.dur + 0.03);
    },

    noise(opts) {
      if (this.muted || !this.ctx) return;
      const dur = opts.dur || 0.3;
      const frames = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) {
        const decay = 1 - i / frames;
        data[i] = (Math.random() * 2 - 1) * decay * decay;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = opts.cutoff || 900;
      const gain = this.ctx.createGain();
      gain.gain.value = opts.gain == null ? 0.5 : opts.gain;
      src.connect(filter).connect(gain).connect(this.master);
      src.start();
    },

    catchStar() {
      const base = 620 + Math.min(combo, 12) * 42;
      this.tone({ from: base, to: base * 1.5, dur: 0.13, type: 'triangle', gain: 0.24 });
      this.tone({ from: base * 2, to: base * 2.2, dur: 0.09, type: 'sine', gain: 0.1, delay: 0.04 });
    },
    heart() {
      [523, 659, 784, 1046].forEach((f, i) => {
        this.tone({ from: f, to: f, dur: 0.16, type: 'sine', gain: 0.2, delay: i * 0.07 });
      });
    },
    bomb() {
      this.noise({ dur: 0.42, cutoff: 700, gain: 0.55 });
      this.tone({ from: 190, to: 48, dur: 0.38, type: 'sawtooth', gain: 0.28 });
    },
    frenzy() {
      [523, 659, 784, 988, 1175].forEach((f, i) => {
        this.tone({ from: f, to: f * 1.01, dur: 0.22, type: 'triangle', gain: 0.18, delay: i * 0.06 });
      });
    },
    levelUp() {
      this.tone({ from: 440, to: 880, dur: 0.22, type: 'triangle', gain: 0.16 });
      this.tone({ from: 660, to: 1320, dur: 0.26, type: 'sine', gain: 0.12, delay: 0.1 });
    },
    gameOver() {
      [440, 370, 294, 220].forEach((f, i) => {
        this.tone({ from: f, to: f * 0.98, dur: 0.34, type: 'triangle', gain: 0.2, delay: i * 0.16 });
      });
    }
  };

  /* ------------------------------ state -------------------------------- */
  const STATE = { READY: 'ready', PLAYING: 'playing', PAUSED: 'paused', OVER: 'over' };

  let state = STATE.READY;
  let score = 0;
  let best = loadNumber(STORE.best, 0);
  let lives = 3;
  let maxLives = 5;
  let combo = 0;
  let catches = 0;
  let level = 1;
  let frenzy = 0;
  let elapsed = 0;
  let spawnTimer = 0;
  let sinceBomb = 0;

  let objects = [];
  let particles = [];
  let floaters = [];
  let sky = [];
  let shooters = [];
  let shooterTimer = 2.5;

  let shake = 0;
  let flash = 0;
  let frenzyGlow = 0;
  let lastTime = 0;

  const player = {
    x: 0,
    y: 0,
    r: 34,
    targetX: 0,
    vx: 0,
    dir: 1,
    squash: 0,
    t: 0,
    focus: { x: 0, y: -1 },
    usingPointer: false
  };

  /* ----------------------------- background ---------------------------- */
  function buildSky() {
    sky = [];
    const count = Math.round((W * H) / 9000);
    for (let i = 0; i < count; i++) {
      sky.push({
        x: rand(0, W),
        y: rand(0, H * 0.95),
        r: rand(0.5, 1.9) * unit,
        phase: rand(0, TAU),
        speed: rand(0.6, 2.1),
        warm: chance(0.25)
      });
    }
  }

  function updateSky(dt) {
    for (let i = 0; i < sky.length; i++) sky[i].phase += dt * sky[i].speed;

    shooterTimer -= dt;
    if (shooterTimer <= 0) {
      shooterTimer = rand(3.5, 8);
      shooters.push({
        x: rand(W * 0.1, W * 0.9),
        y: rand(-40, H * 0.35),
        vx: rand(-320, -160) * unit,
        vy: rand(180, 320) * unit,
        life: 1
      });
    }
    for (let i = shooters.length - 1; i >= 0; i--) {
      const s = shooters[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.6;
      if (s.life <= 0 || s.y > H) shooters.splice(i, 1);
    }
  }

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#060818');
    g.addColorStop(0.42, '#121436');
    g.addColorStop(0.72, '#221a4d');
    g.addColorStop(1, '#3a2160');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // soft aurora wash
    const aurora = ctx.createRadialGradient(W * 0.25, H * 0.2, 0, W * 0.25, H * 0.2, Math.max(W, H) * 0.6);
    aurora.addColorStop(0, 'rgba(120, 90, 255, 0.20)');
    aurora.addColorStop(0.5, 'rgba(90, 60, 200, 0.08)');
    aurora.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, W, H);

    // stars
    for (let i = 0; i < sky.length; i++) {
      const s = sky[i];
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.globalAlpha = tw * 0.9;
      ctx.fillStyle = s.warm ? '#ffe9b8' : '#dfe6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // moon
    const mx = W - clamp(W * 0.16, 70, 150);
    const my = clamp(H * 0.16, 70, 150);
    const mr = clamp(Math.min(W, H) * 0.062, 24, 54);
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 4.2);
    halo.addColorStop(0, 'rgba(255, 246, 214, 0.30)');
    halo.addColorStop(0.35, 'rgba(255, 236, 190, 0.10)');
    halo.addColorStop(1, 'rgba(255, 236, 190, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 4.2, 0, TAU);
    ctx.fill();

    const moonGrad = ctx.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
    moonGrad.addColorStop(0, '#fffdf0');
    moonGrad.addColorStop(1, '#f2e0ad');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(203, 186, 138, 0.35)';
    [[-0.32, -0.2, 0.26], [0.28, 0.1, 0.19], [0.02, 0.42, 0.14]].forEach(([dx, dy, dr]) => {
      ctx.beginPath();
      ctx.arc(mx + dx * mr, my + dy * mr, dr * mr, 0, TAU);
      ctx.fill();
    });

    // shooting stars
    for (let i = 0; i < shooters.length; i++) {
      const s = shooters[i];
      const len = 90 * unit;
      const norm = Math.hypot(s.vx, s.vy) || 1;
      const tx = s.x - (s.vx / norm) * len;
      const ty = s.y - (s.vy / norm) * len;
      const lg = ctx.createLinearGradient(s.x, s.y, tx, ty);
      lg.addColorStop(0, 'rgba(255, 255, 255, ' + (0.85 * s.life).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(180, 200, 255, 0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2 * unit;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // rolling hills at the horizon
    drawHills();

    // ground glow
    const ground = ctx.createLinearGradient(0, H * 0.78, 0, H);
    ground.addColorStop(0, 'rgba(255, 190, 120, 0)');
    ground.addColorStop(1, 'rgba(255, 170, 90, 0.16)');
    ctx.fillStyle = ground;
    ctx.fillRect(0, H * 0.78, W, H * 0.22);
  }

  function drawHills() {
    const baseY = H * 0.94;
    const layers = [
      { amp: 26, freq: 1.5, off: 0.0, color: 'rgba(64, 40, 110, 0.85)' },
      { amp: 18, freq: 2.3, off: 1.7, color: 'rgba(46, 28, 84, 0.95)' }
    ];
    for (let l = 0; l < layers.length; l++) {
      const { amp, freq, off, color } = layers[l];
      const y0 = baseY + l * 12 * unit;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) {
        const t = x / Math.max(W, 1);
        const y = y0 + Math.sin(t * Math.PI * freq + off) * amp * unit + Math.sin(t * 9 + off) * 5 * unit;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
  }

  /* ------------------------------ drawing ------------------------------ */
  function starPath(x, y, r, points, inner, rot) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? r : r * inner;
      const a = rot + (i * Math.PI) / points;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStarShape(o) {
    const r = o.r;
    const pulse = 1 + Math.sin(o.t * 5) * 0.05;

    const glow = ctx.createRadialGradient(o.x, o.y, r * 0.2, o.x, o.y, r * 3);
    glow.addColorStop(0, 'rgba(255, 226, 140, 0.55)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(o.x, o.y, r * 3, 0, TAU);
    ctx.fill();

    const grad = ctx.createLinearGradient(o.x, o.y - r, o.x, o.y + r);
    grad.addColorStop(0, '#fffbe8');
    grad.addColorStop(0.55, '#ffd977');
    grad.addColorStop(1, '#f0a63a');
    ctx.fillStyle = grad;
    starPath(o.x, o.y, r * pulse, 5, 0.46, -Math.PI / 2 + o.t * 0.6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.stroke();
  }

  function drawGolden(o) {
    const r = o.r * 1.12;
    const hue = (o.t * 90) % 360;

    const glow = ctx.createRadialGradient(o.x, o.y, r * 0.2, o.x, o.y, r * 4);
    glow.addColorStop(0, 'hsla(' + hue + ', 100%, 72%, 0.55)');
    glow.addColorStop(1, 'hsla(' + hue + ', 100%, 70%, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(o.x, o.y, r * 4, 0, TAU);
    ctx.fill();

    const grad = ctx.createLinearGradient(o.x - r, o.y - r, o.x + r, o.y + r);
    grad.addColorStop(0, 'hsl(' + hue + ', 100%, 82%)');
    grad.addColorStop(0.5, 'hsl(' + ((hue + 90) % 360) + ', 100%, 74%)');
    grad.addColorStop(1, 'hsl(' + ((hue + 180) % 360) + ', 100%, 78%)');
    ctx.fillStyle = grad;
    starPath(o.x, o.y, r * (1 + Math.sin(o.t * 6) * 0.07), 5, 0.5, -Math.PI / 2 + o.t * 1.6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.stroke();
  }

  function drawHeart(o) {
    const r = o.r;
    ctx.save();
    ctx.translate(o.x, o.y);

    const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 3);
    glow.addColorStop(0, 'rgba(255, 150, 190, 0.5)');
    glow.addColorStop(1, 'rgba(255, 150, 190, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3, 0, TAU);
    ctx.fill();

    const s = (r / 20) * (1 + Math.sin(o.t * 6) * 0.08);
    ctx.scale(s, s);
    const grad = ctx.createLinearGradient(0, -20, 0, 20);
    grad.addColorStop(0, '#ffc2dc');
    grad.addColorStop(1, '#ff5c9d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-22, -1, -13, -20, 0, -8);
    ctx.bezierCurveTo(13, -20, 22, -1, 0, 15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  function drawBomb(o) {
    const r = o.r;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.spin);

    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.6);
    glow.addColorStop(0, 'rgba(255, 90, 90, 0.4)');
    glow.addColorStop(1, 'rgba(255, 60, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.6, 0, TAU);
    ctx.fill();

    const body = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.15, 0, 0, r);
    body.addColorStop(0, '#5b5b78');
    body.addColorStop(0.6, '#2b2b40');
    body.addColorStop(1, '#14141f');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();

    // fuse
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = Math.max(2, r * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.85, -r * 1.25, r * 0.5, -r * 1.6);
    ctx.stroke();

    // spark
    const sparkR = r * (0.28 + Math.sin(o.t * 22) * 0.08);
    const spark = ctx.createRadialGradient(r * 0.5, -r * 1.62, 0, r * 0.5, -r * 1.62, sparkR * 3);
    spark.addColorStop(0, '#fff6c0');
    spark.addColorStop(0.4, '#ffb03a');
    spark.addColorStop(1, 'rgba(255, 90, 30, 0)');
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(r * 0.5, -r * 1.62, sparkR * 3, 0, TAU);
    ctx.fill();

    // highlight
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.3, r * 0.19, -0.7, 0, TAU);
    ctx.fill();

    // angry little eyes so it reads as "avoid me"
    ctx.fillStyle = '#ff8a8a';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.02, r * 0.11, 0, TAU);
    ctx.arc(r * 0.28, -r * 0.02, r * 0.11, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawPlayer() {
    const p = player;
    const bob = Math.sin(p.t * 2.6) * 3.5 * unit;
    const y = p.y + bob;

    ctx.save();
    ctx.translate(p.x, y);

    // halo
    const auraR = p.r * (frenzy > 0 ? 3.1 : 2.5);
    const aura = ctx.createRadialGradient(0, 0, p.r * 0.3, 0, 0, auraR);
    aura.addColorStop(0, frenzy > 0 ? 'rgba(160, 240, 255, 0.5)' : 'rgba(255, 224, 150, 0.42)');
    aura.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, TAU);
    ctx.fill();

    // squash & stretch
    const sq = 1 + p.squash * 0.22;
    ctx.save();
    ctx.scale(1 / sq, sq);

    const body = ctx.createLinearGradient(0, -p.r, 0, p.r);
    body.addColorStop(0, '#fffbe8');
    body.addColorStop(0.5, '#ffe08a');
    body.addColorStop(1, '#f5a93c');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, TAU);
    ctx.fill();

    // rim light
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = Math.max(1.5, p.r * 0.07);
    ctx.beginPath();
    ctx.arc(0, 0, p.r - ctx.lineWidth, -Math.PI * 0.88, -Math.PI * 0.18);
    ctx.stroke();
    ctx.restore();

    // face
    const f = p.focus;
    const eyeY = -p.r * 0.1;
    const eyeDx = p.r * 0.33;
    const eyeR = p.r * 0.15;

    ctx.fillStyle = '#4a2c1a';
    [-1, 1].forEach((sgn) => {
      const ex = sgn * eyeDx + f.x * p.r * 0.08;
      const ey = eyeY + f.y * p.r * 0.06;
      ctx.beginPath();
      ctx.ellipse(ex, ey, eyeR * 0.85, eyeR, 0, 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    [-1, 1].forEach((sgn) => {
      const ex = sgn * eyeDx + f.x * p.r * 0.08;
      const ey = eyeY + f.y * p.r * 0.06;
      ctx.beginPath();
      ctx.arc(ex - eyeR * 0.25, ey - eyeR * 0.32, eyeR * 0.32, 0, TAU);
      ctx.fill();
    });

    // blush
    ctx.fillStyle = 'rgba(255, 130, 160, 0.35)';
    [-1, 1].forEach((sgn) => {
      ctx.beginPath();
      ctx.ellipse(sgn * p.r * 0.52, p.r * 0.18, p.r * 0.16, p.r * 0.1, 0, 0, TAU);
      ctx.fill();
    });

    // smile
    ctx.strokeStyle = '#4a2c1a';
    ctx.lineWidth = Math.max(1.6, p.r * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, p.r * 0.2, p.r * 0.26, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    // little twinkle crown
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    starPath(0, -p.r * 0.98, p.r * 0.19, 4, 0.34, p.t * 1.4);
    ctx.fill();

    ctx.restore();
  }

  /* ------------------------------ effects ------------------------------ */
  function burst(x, y, count, colorFn, speed, opts) {
    const o = opts || {};
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU);
      const sp = rand(speed * 0.35, speed);
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: rand(1.4, 2.8),
        r: rand(1.8, 4.6) * unit,
        color: colorFn(),
        gravity: o.gravity == null ? 220 : o.gravity,
        drag: o.drag == null ? 1.4 : o.drag
      });
    }
  }

  function addFloater(x, y, text, color, size) {
    floaters.push({
      x: x,
      y: y,
      text: text,
      color: color || '#ffd977',
      size: (size || 20) * unit,
      life: 1,
      vy: -60 * unit
    });
  }

  function updateEffects(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.gravity * dt;
      p.vx -= p.vx * p.drag * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.y += f.vy * dt;
      f.vy += 26 * unit * dt;
      f.life -= dt * 1.15;
      if (f.life <= 0) floaters.splice(i, 1);
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 2.6);
    if (flash > 0) flash = Math.max(0, flash - dt * 2.2);
    frenzyGlow += ((frenzy > 0 ? 1 : 0) - frenzyGlow) * Math.min(1, dt * 4);
  }

  function drawEffects() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * clamp(p.life + 0.3, 0, 1), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < floaters.length; i++) {
      const f = floaters[i];
      const a = clamp(f.life, 0, 1);
      const scale = 1 + (1 - a) * 0.25;
      ctx.globalAlpha = a;
      ctx.font = '800 ' + (f.size * scale).toFixed(1) + 'px "Trebuchet MS", system-ui, sans-serif';
      ctx.lineWidth = Math.max(2, f.size * 0.16);
      ctx.strokeStyle = 'rgba(6, 8, 24, 0.75)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------- HUD -------------------------------- */
  let lastHud = { score: -1, lives: -1, combo: -1, level: -1 };

  function multiplierFor(c) {
    return Math.min(1 + Math.floor(c / 5), 5);
  }

  function renderHud() {
    if (lastHud.score !== score) {
      ui.score.textContent = String(score);
      lastHud.score = score;
    }
    if (lastHud.level !== level) {
      ui.level.textContent = 'Level ' + level;
      popChip(ui.level);
      lastHud.level = level;
    }
    const mult = multiplierFor(combo);
    if (lastHud.combo !== mult) {
      ui.combo.textContent = 'x' + mult;
      ui.combo.classList.toggle('hot', mult > 1);
      popChip(ui.combo);
      lastHud.combo = mult;
    }
    if (lastHud.lives !== lives) {
      const html = [];
      for (let i = 0; i < Math.max(lives, 0); i++) html.push('<span>\u2665</span>');
      for (let i = lives; i < 3; i++) html.push('<span class="lost">\u2665</span>');
      ui.lives.innerHTML = html.join('');
      lastHud.lives = lives;
    }
  }

  let popTimeout = null;
  function popChip(el) {
    el.classList.add('pop');
    clearTimeout(popTimeout);
    popTimeout = setTimeout(() => el.classList.remove('pop'), 140);
  }

  /* ------------------------------ gameplay ----------------------------- */
  function resetGame() {
    score = 0;
    lives = 3;
    combo = 0;
    catches = 0;
    level = 1;
    frenzy = 0;
    elapsed = 0;
    spawnTimer = 0.55;
    sinceBomb = 0;
    objects = [];
    particles = [];
    floaters = [];
    shake = 0;
    flash = 0;
    frenzyGlow = 0;
    lastHud = { score: -1, lives: -1, combo: -1, level: -1 };

    player.x = W / 2;
    player.targetX = W / 2;
    player.vx = 0;
    player.squash = 0;
    player.usingPointer = false;
    player.y = view.playerY;
    player.r = view.playerR;
    renderHud();
  }

  function startGame() {
    audio.unlock();
    resetGame();
    state = STATE.PLAYING;
    ui.startOverlay.classList.add('hidden');
    ui.overOverlay.classList.add('hidden');
    ui.pauseOverlay.classList.add('hidden');
    addFloater(W / 2, H * 0.42, 'Catch the stars!', '#ffe9a8', 24);
    lastTime = performance.now();
  }

  function endGame() {
    state = STATE.OVER;
    const isBest = score > best;
    if (isBest) {
      best = score;
      saveValue(STORE.best, best);
    }
    ui.finalScore.textContent = String(score);
    ui.finalStars.textContent = String(catches);
    ui.finalBest.textContent = String(best);
    ui.overTitle.textContent = isBest ? 'A new best night!' : 'The garden went dark';
    ui.overOverlay.classList.remove('hidden');
    audio.gameOver();
    burst(player.x, player.y, 34, () => (chance(0.5) ? '#ffd977' : '#ff9ecb'), 340 * unit, { gravity: 60 });
  }

  function pauseGame() {
    if (state !== STATE.PLAYING) return;
    state = STATE.PAUSED;
    ui.pauseOverlay.classList.remove('hidden');
  }

  function resumeGame() {
    if (state !== STATE.PAUSED) return;
    state = STATE.PLAYING;
    ui.pauseOverlay.classList.add('hidden');
    lastTime = performance.now();
  }

  function spawn() {
    const r = view.objR;
    const speedBase = (H * 0.115) * (1 + (level - 1) * 0.085);
    const vy = speedBase + rand(0, H * 0.035);

    let type = 'star';
    const roll = Math.random();
    const bombChance = 0.13 + Math.min(level * 0.01, 0.1);
    const heartChance = 0.045;

    if (roll > 0.972) type = 'golden';
    else if (roll < heartChance && lives < maxLives) type = 'heart';
    else if (roll < heartChance + bombChance && sinceBomb > 1.2) type = 'bomb';

    if (type === 'bomb') sinceBomb = 0;

    const padding = r * 2.2;
    objects.push({
      type: type,
      x: rand(padding, W - padding),
      y: -r * 3,
      r: type === 'heart' ? r * 0.95 : r,
      vy: type === 'bomb' ? vy * 1.12 : type === 'heart' ? vy * 0.86 : type === 'golden' ? vy * 0.78 : vy,
      t: rand(0, 10),
      spin: rand(-1.4, 1.4),
      wobble: rand(0.5, 1.6),
      wobbleAmp: rand(6, 20) * unit,
      baseX: 0,
      dead: false
    });
    const o = objects[objects.length - 1];
    o.baseX = o.x;
  }

  function updateSpawner(dt) {
    sinceBomb += dt;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn();
      const base = Math.max(0.36, 0.92 - (level - 1) * 0.055);
      spawnTimer = base * rand(0.75, 1.25);
      if (frenzy > 0) spawnTimer *= 0.7;
    }
  }

  function updatePlayer(dt) {
    const p = player;
    p.t += dt;
    p.squash += (0 - p.squash) * Math.min(1, dt * 8);

    const keySpeed = Math.max(560, W * 0.95);
    if (keyDir !== 0) {
      p.usingPointer = false;
      p.x += keyDir * keySpeed * dt;
      p.targetX = p.x;
      p.dir = keyDir;
    } else if (p.usingPointer) {
      const ease = Math.min(1, dt * 15);
      p.x += (p.targetX - p.x) * ease;
      if (Math.abs(p.targetX - p.x) > 1) p.dir = Math.sign(p.targetX - p.x);
    }

    p.x = clamp(p.x, p.r, W - p.r);
    p.y = view.playerY;

    // eyes follow the closest catchable thing
    let targetObj = null;
    let targetDist = Infinity;
    for (let i = 0; i < objects.length; i++) {
      const o = objects[i];
      if (o.y > p.y - p.r * 2) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < targetDist) {
        targetDist = d;
        targetObj = o;
      }
    }
    if (targetObj) {
      const dx = clamp((targetObj.x - p.x) / 160, -1, 1);
      const dy = clamp((targetObj.y - p.y) / 220, -1, 1);
      p.focus.x += (dx - p.focus.x) * Math.min(1, dt * 6);
      p.focus.y += (dy - p.focus.y) * Math.min(1, dt * 6);
    } else {
      p.focus.x += (p.dir * 0.5 - p.focus.x) * Math.min(1, dt * 4);
      p.focus.y += (-0.2 - p.focus.y) * Math.min(1, dt * 4);
    }
  }

  function updateObjects(dt) {
    const p = player;
    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      o.t += dt;
      o.y += o.vy * dt;
      o.x = o.baseX + Math.sin(o.t * o.wobble) * o.wobbleAmp;
      o.spin += dt * 0.8;

      // star-magnet frenzy pulls everything towards the player
      if (frenzy > 0 && o.type !== 'bomb') {
        const dx = p.x - o.x;
        const dy = p.y - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < Math.min(W, H) * 0.55) {
          const pull = 620 * unit;
          o.x += (dx / dist) * pull * dt;
          o.y += (dy / dist) * pull * dt * 0.85;
          o.baseX = o.x;
        }
      }

      // collision
      const dist = Math.hypot(o.x - p.x, o.y - p.y);
      if (dist < p.r * 0.95 + o.r * 0.8) {
        collect(o);
        objects.splice(i, 1);
        continue;
      }

      if (o.y - o.r > H + 40) {
        objects.splice(i, 1);
        if (o.type === 'star' && combo > 0) {
          combo = 0;
          addFloater(clamp(o.x, 40, W - 40), H - 150 * unit, 'combo lost', '#c9bde8', 15);
        }
      }
    }
  }

  function collect(o) {
    const p = player;
    if (o.type === 'star' || o.type === 'golden') {
      catches += 1;
      combo += 1;
      player.squash = 1;

      if (o.type === 'golden') {
        frenzy = 6;
        score += 50;
        audio.frenzy();
        burst(o.x, o.y, 40, () => 'hsl(' + randInt(0, 360) + ', 100%, 72%)', 360 * unit, { gravity: 40 });
        addFloater(o.x, o.y - 10, 'STAR MAGNET!', '#b5f5ff', 22);
        flash = 0.55;
      } else {
        const mult = multiplierFor(combo);
        let gain = 10 * mult;
        if (frenzy > 0) gain *= 2;
        score += gain;
        audio.catchStar();
        burst(o.x, o.y, 9, () => (chance(0.6) ? '#ffe08a' : '#fff6d0'), 210 * unit, { gravity: 160 });
        addFloater(o.x, o.y - 14, '+' + gain, mult > 1 ? '#ffd977' : '#fff3cd', 18 + Math.min(mult, 5) * 1.6);
      }

      const newLevel = 1 + Math.floor(catches / 12);
      if (newLevel > level) {
        level = newLevel;
        audio.levelUp();
        addFloater(W / 2, H * 0.34, 'Level ' + level + '!', '#9ef2d0', 24);
        flash = 0.32;
      }
    } else if (o.type === 'heart') {
      lives = Math.min(lives + 1, maxLives);
      audio.heart();
      burst(o.x, o.y, 22, () => (chance(0.5) ? '#ff9ecb' : '#ffd6e8'), 240 * unit, { gravity: 60 });
      addFloater(o.x, o.y - 14, '+1 life', '#ff9ecb', 20);
    } else if (o.type === 'bomb') {
      lives -= 1;
      combo = 0;
      shake = 1;
      flash = 0.4;
      audio.bomb();
      burst(o.x, o.y, 30, () => (chance(0.4) ? '#ff7a4d' : chance(0.5) ? '#ffd166' : '#8a8aa8'), 380 * unit, { gravity: 320 });
      addFloater(o.x, o.y - 14, '-1 life', '#ff8a8a', 20);
      if (lives <= 0) {
        lives = 0;
        renderHud();
        endGame();
      }
    }
    renderHud();
  }

  /* -------------------------------- input ------------------------------ */
  let keyDir = 0;
  const keysDown = new Set();

  function setPointerTarget(clientX) {
    player.usingPointer = true;
    player.targetX = clamp(clientX, player.r, W - player.r);
    if (keyDir === 0 && Math.abs(player.targetX - player.x) > 2) {
      player.dir = Math.sign(player.targetX - player.x) || player.dir;
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (state === STATE.READY || state === STATE.OVER) return;
    if (state === STATE.PAUSED) { resumeGame(); return; }
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    setPointerTarget(e.clientX);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (state === STATE.PLAYING) setPointerTarget(e.clientX);
      return;
    }
    if (state === STATE.PLAYING) setPointerTarget(e.clientX);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
      keysDown.add('left');
      keyDir = -1;
      player.usingPointer = false;
      e.preventDefault();
    } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
      keysDown.add('right');
      keyDir = 1;
      player.usingPointer = false;
      e.preventDefault();
    } else if (k === ' ' || k === 'Enter') {
      e.preventDefault();
      if (state === STATE.READY) startGame();
      else if (state === STATE.OVER) startGame();
      else if (state === STATE.PAUSED) resumeGame();
      else if (state === STATE.PLAYING) pauseGame();
    } else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (state === STATE.PLAYING) pauseGame();
      else if (state === STATE.PAUSED) resumeGame();
    } else if (k === 'm' || k === 'M') {
      toggleMute();
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') keysDown.delete('left');
    if (k === 'ArrowRight' || k === 'd' || k === 'D') keysDown.delete('right');
    keyDir = keysDown.has('right') ? 1 : keysDown.has('left') ? -1 : 0;
  });

  window.addEventListener('blur', () => {
    keyDir = 0;
    keysDown.clear();
    if (state === STATE.PLAYING) pauseGame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === STATE.PLAYING) pauseGame();
  });

  ui.startBtn.addEventListener('click', startGame);
  ui.againBtn.addEventListener('click', startGame);
  ui.resumeBtn.addEventListener('click', resumeGame);
  ui.pauseBtn.addEventListener('click', () => {
    if (state === STATE.PLAYING) pauseGame();
    else if (state === STATE.PAUSED) resumeGame();
  });

  function toggleMute() {
    audio.muted = !audio.muted;
    saveValue(STORE.muted, audio.muted ? 1 : 0);
    ui.muteBtn.textContent = audio.muted ? '🔇' : '🔊';
    ui.muteBtn.classList.toggle('off', audio.muted);
    if (!audio.muted) {
      audio.unlock();
      audio.tone({ from: 660, to: 880, dur: 0.12, type: 'sine', gain: 0.18 });
    }
  }

  ui.muteBtn.addEventListener('click', toggleMute);

  /* -------------------------------- loop ------------------------------- */
  function update(dt) {
    updateSky(dt);

    if (state === STATE.PLAYING) {
      elapsed += dt;
      if (frenzy > 0) frenzy = Math.max(0, frenzy - dt);
      updatePlayer(dt);
      updateSpawner(dt);
      updateObjects(dt);
      renderHud();
    } else if (state === STATE.OVER) {
      // let the spirit drift gently after the run ends
      player.t += dt * 0.6;
    } else {
      player.t += dt * 0.5;
      // idle drift so the title screen still feels alive
      for (let i = objects.length - 1; i >= 0; i--) {
        const o = objects[i];
        o.t += dt;
        o.y += o.vy * dt * 0.55;
        o.x = o.baseX + Math.sin(o.t * o.wobble) * o.wobbleAmp;
        if (o.y - o.r > H + 40) {
          o.y = -o.r * 3;
          o.baseX = rand(view.objR * 2, W - view.objR * 2);
          o.x = o.baseX;
        }
      }
    }

    updateEffects(dt);
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    let ox = 0;
    let oy = 0;
    if (shake > 0) {
      const mag = shake * 13 * unit;
      ox = rand(-mag, mag);
      oy = rand(-mag, mag);
    }
    ctx.save();
    ctx.translate(ox, oy);

    drawBackground();

    // frenzy tint
    if (frenzyGlow > 0.01) {
      const hue = (elapsed * 120) % 360;
      const g = ctx.createRadialGradient(W / 2, H * 0.75, 0, W / 2, H * 0.75, Math.max(W, H) * 0.9);
      g.addColorStop(0, 'hsla(' + hue + ', 100%, 70%, ' + (0.16 * frenzyGlow).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    for (let i = 0; i < objects.length; i++) {
      const o = objects[i];
      if (o.type === 'star') drawStarShape(o);
      else if (o.type === 'golden') drawGolden(o);
      else if (o.type === 'heart') drawHeart(o);
      else drawBomb(o);
    }

    if (state !== STATE.READY) drawPlayer();

    drawEffects();

    // combo aura ring under the player while a streak is alive
    if (combo >= 10 && state === STATE.PLAYING) {
      const a = 0.35 + 0.25 * Math.sin(elapsed * 6);
      ctx.strokeStyle = 'rgba(255, 214, 120, ' + a.toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r * (1.35 + 0.06 * Math.sin(elapsed * 4)), 0, TAU);
      ctx.stroke();
    }

    ctx.restore();

    // frenzy timer bar
    if (frenzy > 0 && state === STATE.PLAYING) {
      const w = W * 0.34;
      const x = (W - w) / 2;
      const y = 78;
      const pct = clamp(frenzy / 6, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      roundRect(x, y, w, 7, 4);
      ctx.fill();
      const grd = ctx.createLinearGradient(x, 0, x + w, 0);
      grd.addColorStop(0, '#9ef2d0');
      grd.addColorStop(0.5, '#7cc9ff');
      grd.addColorStop(1, '#ff9ecb');
      ctx.fillStyle = grd;
      roundRect(x, y, Math.max(4, w * pct), 7, 4);
      ctx.fill();
    }

    // screen flash
    if (flash > 0.01) {
      ctx.fillStyle = 'rgba(255, 245, 210, ' + (flash * 0.3).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function roundRect(x, y, w, h, r) {
    const rr = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  /* -------------------------------- boot ------------------------------- */
  function boot() {
    measure();
    resetGame();
    state = STATE.READY;

    ui.muteBtn.textContent = audio.muted ? '🔇' : '🔊';
    ui.muteBtn.classList.toggle('off', audio.muted);
    ui.bestStart.textContent = best > 0 ? 'Best so far: ' + best + ' points' : '';

    // a few idle stars drifting on the title screen
    for (let i = 0; i < 6; i++) {
      objects.push({
        type: 'star',
        x: rand(W * 0.15, W * 0.85),
        y: rand(-H * 0.2, H * 0.6),
        r: view.objR * rand(0.7, 1.1),
        vy: rand(20, 45),
        t: rand(0, 10),
        spin: 0,
        wobble: rand(0.4, 1),
        wobbleAmp: rand(8, 24) * unit,
        baseX: 0,
        dead: false
      });
      objects[objects.length - 1].baseX = objects[objects.length - 1].x;
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        objects = objects.filter((o) => o.y < H);
      }, 90);
    });

    // audio can only start after a gesture
    window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
    window.addEventListener('keydown', () => audio.unlock(), { once: true });

    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  boot();
})();
