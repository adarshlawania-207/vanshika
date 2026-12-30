/* ============================================================
   Aduu & Vanshika — interactions
   (content lives in content.js)
   ============================================================ */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const isPhone = () => window.innerWidth <= 760;
  function buzz(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) { /* no haptics on this device */ }
  }
  const reduceMotion = (() => {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  })();

  /* ---------------- tiny sound kit (no audio files) ---------------- */
  const sound = {
    ctx: null,
    muted: false,
    load() {
      try {
        this.muted = localStorage.getItem('aduu.muted') === '1';
      } catch (e) { this.muted = false; }
    },
    save() {
      try { localStorage.setItem('aduu.muted', this.muted ? '1' : '0'); } catch (e) {}
    },
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { this.ctx = new AC(); } catch (e) { this.ctx = null; return; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(from, to, dur, type, gain, delay) {
      if (this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(from, t0);
      if (to && to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
      const peak = gain == null ? 0.16 : gain;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    },
    kiss() {
      this.tone(760, 1180, 0.11, 'sine', 0.18);
      this.tone(1180, 1560, 0.1, 'triangle', 0.1, 0.07);
    },
    flip() {
      this.tone(520, 880, 0.13, 'triangle', 0.12);
    },
    tap() {
      this.tone(660, 990, 0.09, 'sine', 0.12);
    }
  };
  sound.load();

  /* ---------------- floating background hearts ---------------- */
  function makeBackgroundHearts() {
    const layer = $('hearts');
    if (!layer) return;
    const emojis = ['❤️', '💖', '💗', '💕', '💓', '💞', '💋', '✨'];
    const count = reduceMotion || isPhone() ? 0 : 18;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'heart-float';
      h.textContent = pick(emojis);
      h.style.left = Math.random() * 100 + 'vw';
      h.style.fontSize = 13 + Math.random() * 22 + 'px';
      h.style.animationDuration = 11 + Math.random() * 14 + 's';
      h.style.animationDelay = -Math.random() * 18 + 's';
      layer.appendChild(h);
    }
  }

  /* ---------------- flying hearts ---------------- */
  function popHearts(x, y, count) {
    if (reduceMotion) return;
    const n = Math.max(3, Math.round((count || 6) * (isPhone() ? 0.65 : 1)));
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'pop-heart';
      el.textContent = pick(['💋', '💖', '💗', '💕', '✨']);
      el.style.left = x + (Math.random() - 0.5) * 80 + 'px';
      el.style.top = y + (Math.random() - 0.5) * 30 + 'px';
      el.style.fontSize = 15 + Math.random() * 16 + 'px';
      el.style.animationDelay = Math.random() * 0.18 + 's';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }
  }

  function heartRain(count) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'rain-heart';
      el.textContent = pick(['💋', '💖', '💗', '💕', '💞', '✨']);
      el.style.left = Math.random() * 100 + 'vw';
      el.style.fontSize = 16 + Math.random() * 22 + 'px';
      el.style.animationDuration = 2.4 + Math.random() * 2.2 + 's';
      el.style.animationDelay = Math.random() * 0.9 + 's';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 6000);
    }
  }

  /* ---------------- reveal on scroll ---------------- */
  function reveal(el, delay) {
    if (delay) el.style.transitionDelay = delay + 'ms';
    if (!('IntersectionObserver' in window) || reduceMotion) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
  }

  /* ---------------- Aduu ---------------- */
  const aduu = $('aduu');
  const bubble = $('bubble');
  let lastSaid = -1;

  function aduuTalk() {
    sound.unlock();
    if (bubble) {
      let i = Math.floor(Math.random() * ADUU_SAYS.length);
      if (ADUU_SAYS.length > 1 && i === lastSaid) i = (i + 1) % ADUU_SAYS.length;
      lastSaid = i;
      bubble.textContent = ADUU_SAYS[i];
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    }
    if (aduu) {
      aduu.classList.remove('happy');
      void aduu.offsetWidth;
      aduu.classList.add('happy');
      setTimeout(() => aduu.classList.remove('happy'), 620);
      const r = aduu.getBoundingClientRect();
      popHearts(r.left + r.width / 2, r.top + r.height * 0.32, 7);
    }
    sound.kiss();
    buzz(12);
  }

  if (aduu) {
    aduu.addEventListener('click', aduuTalk);
    aduu.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        aduuTalk();
      }
    });
  }

  /* ---------------- Best of Aduu ---------------- */
  function renderBest() {
    const grid = $('bestGrid');
    if (!grid) return;
    const best = PICKUP_LINES.filter((l) => l.top);
    best.forEach((line, i) => {
      const card = document.createElement('article');
      card.className = 'best-card';

      const glow = document.createElement('span');
      glow.className = 'best-glow';
      card.appendChild(glow);

      const num = document.createElement('span');
      num.className = 'best-num';
      num.textContent = String(i + 1).padStart(2, '0');

      const text = document.createElement('p');
      text.className = 'best-text';
      text.textContent = '“' + line.text + '”';

      const tag = document.createElement('span');
      tag.className = 'best-tag';
      tag.textContent = 'from ' + MY_NAME + ' ⭐';

      card.append(num, text, tag);
      grid.appendChild(card);
      reveal(card, (i % 3) * 90);
    });
  }

  /* ---------------- pickup line deck ---------------- */
  const deck = {
    order: PICKUP_LINES.map((_, i) => i),
    index: 0,
    card: $('lineCard'),
    text: $('lineText'),
    ribbon: $('lineRibbon'),
    counter: $('lineCounter'),
    render(animate) {
      if (!this.card) return;
      const line = PICKUP_LINES[this.order[this.index]];
      if (!line) return;
      this.text.textContent = '“' + line.text + '”';
      if (this.ribbon) this.ribbon.hidden = !line.top;
      this.card.classList.toggle('has-ribbon', !!line.top);
      if (this.counter) {
        this.counter.textContent = this.index + 1 + ' / ' + this.order.length;
      }
      if (animate !== false) {
        this.card.classList.remove('anim');
        void this.card.offsetWidth;
        this.card.classList.add('anim');
      }
    },
    next() {
      this.index = (this.index + 1) % this.order.length;
      this.render();
      this.flourish();
    },
    prev() {
      this.index = (this.index - 1 + this.order.length) % this.order.length;
      this.render();
      this.flourish();
    },
    shuffle() {
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = this.order[i];
        this.order[i] = this.order[j];
        this.order[j] = t;
      }
      this.index = 0;
      this.render();
      this.flourish();
      sound.tap();
    },
    flourish() {
      sound.kiss();
      buzz(8);
      if (this.card && !reduceMotion) {
        const r = this.card.getBoundingClientRect();
        popHearts(r.left + r.width / 2, r.top + r.height * 0.75, 4);
      }
    }
  };

  if (deck.card) {
    deck.render(false);

    // tap, swipe or drag the card
    let startX = 0;
    let startY = 0;
    let down = false;
    let moved = false;

    const settleCard = () => {
      const c = deck.card;
      if (!c) return;
      c.classList.remove('dragging');
      c.classList.add('settling');
      c.style.transform = '';
      c.style.opacity = '';
      setTimeout(() => {
        c.classList.remove('settling');
        c.style.transform = '';
        c.style.opacity = '';
      }, 280);
    };

    deck.card.addEventListener('pointerdown', (e) => {
      down = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      deck.card.classList.add('dragging');
      if (deck.card.setPointerCapture) {
        try { deck.card.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
    });

    deck.card.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) return; // she is scrolling, not swiping
        moved = true;
      }
      const shift = Math.max(-140, Math.min(140, dx)) * 0.55;
      deck.card.style.transform = 'translateX(' + shift.toFixed(1) + 'px) rotate(' + (shift * 0.045).toFixed(2) + 'deg)';
      deck.card.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 420));
    });

    const finishDrag = (e) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      settleCard();
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) deck.next();
        else deck.prev();
      } else if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
        deck.next();
      }
    };

    deck.card.addEventListener('pointerup', finishDrag);
    deck.card.addEventListener('pointercancel', () => {
      down = false;
      settleCard();
    });

    deck.card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        deck.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        deck.prev();
      }
    });
  }

  const nextBtn = $('nextBtn');
  const prevBtn = $('prevBtn');
  const shuffleBtn = $('shuffleBtn');
  if (nextBtn) nextBtn.addEventListener('click', () => deck.next());
  if (prevBtn) prevBtn.addEventListener('click', () => deck.prev());
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      deck.shuffle();
      shuffleBtn.style.transform = 'rotate(180deg)';
      setTimeout(() => { shuffleBtn.style.transform = ''; }, 260);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.target && /input|textarea/i.test(e.target.tagName || '')) return;
    const linesSection = $('lines');
    if (!linesSection) return;
    const rect = linesSection.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.2;
    if (!onScreen || !deck.card) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); deck.next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); deck.prev(); }
  });

  /* ---------------- curious questions ---------------- */
  function renderQuestions() {
    const grid = $('qGrid');
    if (!grid) return;
    QUESTIONS.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'q-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'Question: ' + item.q);

      const inner = document.createElement('div');
      inner.className = 'q-inner';

      const front = document.createElement('div');
      front.className = 'q-face q-front';
      const mark = document.createElement('span');
      mark.className = 'q-mark';
      mark.textContent = String(i + 1).padStart(2, '0');
      const qt = document.createElement('p');
      qt.className = 'q-text';
      qt.textContent = item.q;
      const hint = document.createElement('span');
      hint.className = 'q-hint';
      hint.textContent = 'tap to open 💌';
      front.append(mark, qt, hint);

      const back = document.createElement('div');
      back.className = 'q-face q-back';
      const label = document.createElement('span');
      label.className = 'a-label';
      label.textContent = MY_NAME + ' says';
      const at = document.createElement('p');
      at.className = 'a-text';
      at.textContent = item.a;
      const sign = document.createElement('span');
      sign.className = 'a-sign';
      sign.textContent = '— ' + MY_NAME + ' 💗';
      back.append(label, at, sign);

      inner.append(front, back);
      card.appendChild(inner);

      const flip = () => {
        sound.unlock();
        const open = card.classList.toggle('flipped');
        sound.flip();
        buzz(10);
        if (open) {
          const r = card.getBoundingClientRect();
          popHearts(r.left + r.width / 2, r.top + r.height / 2, 5);
        }
      };

      card.addEventListener('click', flip);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flip();
        }
      });

      grid.appendChild(card);
      reveal(card, (i % 3) * 80);
    });
  }

  /* ---------------- kisses ---------------- */
  function initKisses() {
    const btn = $('kissBtn');
    const countEl = $('kissCount');
    const lineEl = $('kissLine');
    if (!btn || !countEl) return;

    let count = 0;
    try { count = Number(localStorage.getItem('aduu.kisses')) || 0; } catch (e) { count = 0; }

    const paint = () => {
      countEl.textContent = count === 0
        ? 'no kisses yet — go on 💋'
        : count + (count === 1 ? ' kiss so far 💋' : ' kisses so far 💋');
    };
    paint();

    let msg = 0;
    btn.addEventListener('click', (e) => {
      sound.unlock();
      count += 1;
      try { localStorage.setItem('aduu.kisses', String(count)); } catch (err) {}
      paint();
      heartRain(reduceMotion ? 0 : isPhone() ? 12 : 16);
      buzz(18);
      popHearts(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 8);
      sound.kiss();
      if (lineEl && KISS_MESSAGES.length) {
        msg = (msg + 1) % KISS_MESSAGES.length;
        lineEl.textContent = KISS_MESSAGES[msg];
        lineEl.style.transition = 'none';
        lineEl.style.opacity = '0.4';
        setTimeout(() => {
          lineEl.style.transition = 'opacity 0.35s ease';
          lineEl.style.opacity = '1';
        }, 40);
      }
      btn.textContent = 'Again 💋';
    });
  }

  /* ---------------- bottom tab bar (mobile) ---------------- */
  function initTabbar() {
    const bar = document.querySelector('.tabbar');
    if (!bar) return;
    const links = Array.from(bar.querySelectorAll('a[data-tab]'));
    const sections = links
      .map((a) => document.getElementById(a.getAttribute('data-tab')))
      .filter(Boolean);
    if (!links.length || !sections.length) return;

    links.forEach((a) => {
      a.addEventListener('click', () => {
        links.forEach((b) => b.classList.toggle('active', b === a));
        buzz(6);
      });
    });

    if (!('IntersectionObserver' in window)) {
      links[0].classList.add('active');
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('data-tab') === id));
      });
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });

    sections.forEach((section) => io.observe(section));
  }

  /* ---------------- mute ---------------- */
  function initMute() {
    const btn = $('muteBtn');
    if (!btn) return;
    const paint = () => {
      btn.textContent = sound.muted ? '🔇' : '🔊';
      btn.classList.toggle('off', sound.muted);
      btn.setAttribute('aria-pressed', sound.muted ? 'false' : 'true');
    };
    paint();
    btn.addEventListener('click', () => {
      sound.muted = !sound.muted;
      sound.save();
      paint();
      if (!sound.muted) {
        sound.unlock();
        sound.tap();
      }
    });
  }

  /* ---------------- names ---------------- */
  function paintNames() {
    document.title = MY_NAME + ' & ' + HER_NAME + ' 💌 — lines, questions & a boy who can’t stop smiling';
    const eyebrow = document.querySelector('.eyebrow');
    if (eyebrow) eyebrow.textContent = 'for ' + HER_NAME.toLowerCase() + ' · from ' + MY_NAME.toLowerCase();
    const nameEl = document.querySelector('h1 .name');
    if (nameEl) nameEl.textContent = HER_NAME;
    document.querySelectorAll('.q-back .a-label').forEach((el) => { el.textContent = MY_NAME + ' says'; });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    makeBackgroundHearts();
    renderBest();
    renderQuestions();
    initKisses();
    initMute();
    initTabbar();
    paintNames();

    window.addEventListener('pointerdown', () => sound.unlock(), { once: true });
    window.addEventListener('keydown', () => sound.unlock(), { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
