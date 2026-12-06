'use strict';

/* Hoạt ảnh "Kiến thợ mỏ" (sprite từ dự án kien_tu) dùng làm linh vật cho các bài học */
const Ant = (() => {
  const BASE = 'assets/ant/';
  const FRAME_W = 543, FRAME_H = 724, FEET_Y = 591, SHEET_W = 2172, SHEET_H = 724;
  const grid = n => Array.from({ length: n }, (_, i) => ({ sx: i * FRAME_W, sw: FRAME_W, ax: i * FRAME_W + 272 }));

  const ANIMS = {
    idle: { src: 'idle.png', frames: grid(4), seq: [0, 1, 2, 1, 0, 3], fps: 6 },
    move: { src: 'move.png', frames: grid(4), seq: [0, 1, 2, 3], fps: 10 },
    mine: {
      src: 'mine.png',
      frames: [{ sx: 25, sw: 500, ax: 268 }, { sx: 535, sw: 500, ax: 777 }, { sx: 1060, sw: 530, ax: 1305 }, { sx: 1595, sw: 520, ax: 1841 }],
      seq: [0, 1, 2, 3], fps: 8, events: { 3: 'hit' },
    },
  };
  // Vùng cắt từng nhân vật trong role.png và bien_the.png
  const ROLES = [
    { sx: 61, sw: 466, sy: 159, sh: 458, name: 'Kiến thợ mỏ' },
    { sx: 570, sw: 461, sy: 172, sh: 445, name: 'Kiến chiến binh' },
    { sx: 1087, sw: 456, sy: 164, sh: 453, name: 'Kiến thám hiểm' },
    { sx: 1586, sw: 529, sy: 107, sh: 515, name: 'Kiến chúa' },
  ];
  const VARIANTS = [
    { sx: 11, sw: 352, sy: 208, sh: 323, name: 'Kiến lửa' },
    { sx: 368, sw: 354, sy: 213, sh: 318, name: 'Kiến giáp' },
    { sx: 733, sw: 344, sy: 192, sh: 339, name: 'Kiến lá xanh' },
    { sx: 1092, sw: 339, sy: 142, sh: 391, name: 'Kiến tha lá' },
    { sx: 1435, sw: 358, sy: 223, sh: 308, name: 'Kiến càng' },
    { sx: 1817, sw: 339, sy: 246, sh: 285, name: 'Kiến trắng' },
  ];

  let ok = false;
  const ready = Promise.all(Object.values(ANIMS).map(a => new Promise(res => {
    const im = new Image();
    im.onload = () => { a.img = im; res(true); };
    im.onerror = () => res(false);
    im.src = BASE + a.src;
  }))).then(r => (ok = r.every(Boolean)));

  /* ---------- Bộ chạy khung hình ---------- */
  class Animator {
    constructor() { this.current = 'idle'; this.index = 0; this.timer = 0; }
    play(name) { if (this.current !== name) { this.current = name; this.index = 0; this.timer = 0; } }
    update(dt, mul = 1) {
      const a = ANIMS[this.current], ft = 1 / (a.fps * mul), fired = [];
      this.timer += dt;
      while (this.timer >= ft) {
        this.timer -= ft;
        this.index = (this.index + 1) % a.seq.length;
        const ev = a.events && a.events[a.seq[this.index]];
        if (ev) fired.push(ev);
      }
      return fired;
    }
    // (x, y) = giữa chân trên mặt đất
    draw(ctx, x, y, s, flip) {
      const a = ANIMS[this.current];
      if (!a.img) return;
      const fr = a.frames[a.seq[this.index]];
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(Math.round(x), Math.round(y - FEET_Y * s));
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(a.img, fr.sx, 0, fr.sw, FRAME_H, (fr.sx - fr.ax) * s, 0, fr.sw * s, FRAME_H * s);
      ctx.restore();
    }
  }

  /* ---------- Đá văng & ký hiệu bay lên ---------- */
  const DEBRIS_C = ['#8a5a3b', '#a9714a', '#6b4430', '#c08a5c'];
  function spawnDebris(list, x, y, k = 1) {
    for (let i = 0; i < 9; i++) list.push({
      x, y, vx: (Math.random() - 0.5) * 220 * k, vy: (-90 - Math.random() * 170) * k,
      size: (2 + Math.random() * 3) * Math.max(0.7, k), life: 0.5 + Math.random() * 0.4, color: DEBRIS_C[i % 4],
    });
  }
  function stepDebris(list, dt, ground) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > ground) { p.y = ground; p.vy *= -0.3; p.vx *= 0.6; }
      p.life -= dt;
      if (p.life <= 0) list.splice(i, 1);
    }
  }
  function drawDebris(ctx, list) {
    for (const p of list) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Nền mặt đất phủ kín (vẽ sẵn một lần vào canvas phụ) ---------- */
  function groundBg(W, H, ground, dpr) {
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    // mặt đất trải ra xa: phía xa sáng & mờ, gần thì đậm
    const g = c.createLinearGradient(0, 0, 0, ground);
    g.addColorStop(0, '#d9bf98'); g.addColorStop(0.45, '#c09468'); g.addColorStop(1, '#9a6b47');
    c.fillStyle = g; c.fillRect(0, 0, W, ground);
    // vệt đất loang (phối cảnh: càng gần càng to)
    for (let i = 0; i < W / 14; i++) {
      const p = Math.random() ** 0.8, y = p * ground, k = 0.3 + p;
      c.fillStyle = Math.random() < 0.5 ? 'rgba(120,80,50,.13)' : 'rgba(255,240,215,.12)';
      c.beginPath(); c.ellipse(Math.random() * W, y, (20 + Math.random() * 50) * k, (3 + Math.random() * 6) * k, 0, 0, Math.PI * 2); c.fill();
    }
    // đá sỏi
    for (let i = 0; i < W / 9; i++) {
      const p = Math.random(), y = 4 + p * (ground - 6), r = (0.6 + Math.random() * 1.8) * (0.4 + p * 1.4), x = Math.random() * W;
      c.fillStyle = ['#7d5a40', '#8f6a4c', '#6b4b35', '#a88462'][i % 4];
      c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,245,225,.35)';
      c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.35, r * 0.5, r * 0.3, 0, 0, Math.PI * 2); c.fill();
    }
    // vài viên đá lớn & khóm cỏ
    const tuft = (x, y, k) => {
      c.strokeStyle = '#6f8f3a'; c.lineWidth = 1.3 * k; c.lineCap = 'round';
      for (let j = -2; j <= 2; j++) {
        c.beginPath(); c.moveTo(x + j * 2 * k, y);
        c.quadraticCurveTo(x + j * 3 * k, y - 6 * k, x + j * 5 * k, y - (8 + Math.random() * 4) * k); c.stroke();
      }
    };
    for (let i = 0; i < W / 70; i++) {
      const p = 0.25 + Math.random() * 0.75, y = p * ground, k = 0.5 + p;
      if (Math.random() < 0.55) tuft(Math.random() * W, y, k);
      else {
        const x = Math.random() * W, r = (4 + Math.random() * 5) * k;
        c.fillStyle = '#8a7462'; c.beginPath(); c.ellipse(x, y, r * 1.5, r, 0, Math.PI, 0); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.5, r * 0.6, r * 0.3, 0, 0, Math.PI * 2); c.fill();
      }
    }
    // làn sương nhẹ phía xa cho có chiều sâu
    const haze = c.createLinearGradient(0, 0, 0, ground * 0.4);
    haze.addColorStop(0, 'rgba(255,248,235,.55)'); haze.addColorStop(1, 'rgba(255,248,235,0)');
    c.fillStyle = haze; c.fillRect(0, 0, W, ground * 0.4);
    // mép đất phía trước (mặt cắt)
    c.fillStyle = '#5b4336'; c.fillRect(0, ground, W, H - ground);
    c.fillStyle = '#7a5a45'; c.fillRect(0, ground, W, 4);
    c.fillStyle = '#4a372c';
    for (let i = 0; i < W / 22; i++) {
      c.beginPath(); c.arc(Math.random() * W, ground + 5 + Math.random() * (H - ground - 6), 1.5 + Math.random() * 3, 0, Math.PI * 2); c.fill();
    }
    return { cv, w: W, h: H, dpr };
  }

  /* ---------- Vòng lặp chung cho mọi cảnh ---------- */
  const scenes = new Set();
  let last = 0, running = false;
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const s of scenes) {
      if (!s.el.isConnected || s.dead) { scenes.delete(s); continue; }
      s.tick(dt);
    }
    if (scenes.size) requestAnimationFrame(loop); else running = false;
  }
  function addScene(s) {
    scenes.add(s);
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  }
  function fitCanvas(cv, st) {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (r.width !== st.w || r.height !== st.h || dpr !== st.dpr) {
      st.w = r.width; st.h = r.height; st.dpr = dpr;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* ================= Banner đầu bài học ================= */
  function banner(host, opts = {}) {
    const tips = opts.tips && opts.tips.length ? opts.tips : ['Cùng đào kiến thức nào!'];
    const symbols = opts.symbols || ['?', 'P(A)', 'Σ', 'σ', '%'];
    host.innerHTML = `
      <div class="ant-banner" title="Bấm vào mặt đất để kiến đi tới và đào">
        <canvas></canvas>
        <div class="ant-bubble"></div>
        <div class="ant-hud"></div>
        <div class="ant-hint">Bấm vào mặt đất để kiến đào ✨</div>
      </div>`;
    const wrap = host.firstElementChild, cv = wrap.querySelector('canvas');
    const bubble = wrap.querySelector('.ant-bubble'), hud = wrap.querySelector('.ant-hud');
    const anim = new Animator();
    const st = { w: 0, h: 0, dpr: 0, x: 90, facing: 1, target: null, digOnArrive: false, mode: 'idle', timer: 1.2, hits: 0,
      debris: [], floats: [], tipI: 0, tipT: 0, visible: true, pebbles: null };
    const scene = { el: wrap };

    const setTip = () => { bubble.innerHTML = tips[st.tipI % tips.length]; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); };
    setTip();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { st.visible = es[0].isIntersecting; }).observe(wrap);
    }
    wrap.addEventListener('click', e => {
      const r = cv.getBoundingClientRect();
      st.target = e.clientX - r.left; st.digOnArrive = true; st.mode = 'walk';
    });

    scene.tick = dt => {
      if (!st.visible || !ok) return;
      const ctx = fitCanvas(cv, st);
      const W = st.w, H = st.h, ground = H - 24;
      const s = Math.min(0.2, (ground - 6) / FEET_Y);
      const half = 0.3 * FRAME_W * s;
      if (!st.bg || st.bg.w !== W || st.bg.h !== H || st.bg.dpr !== st.dpr) st.bg = groundBg(W, H, ground, st.dpr);

      // --- hành vi ---
      if (st.mode === 'walk') {
        const dx = st.target - st.x, sp = 80 * dt;
        if (Math.abs(dx) <= sp) {
          st.x = st.target;
          if (st.digOnArrive) { st.mode = 'mine'; st.hits = 2 + Math.floor(Math.random() * 2); }
          else { st.mode = 'idle'; st.timer = 1 + Math.random() * 2; }
          st.digOnArrive = false;
        } else { st.facing = Math.sign(dx); st.x += st.facing * sp; }
      } else if (st.mode === 'idle') {
        st.timer -= dt;
        if (st.timer <= 0) {
          if (Math.random() < 0.55) { st.mode = 'walk'; st.target = half + Math.random() * (W - 2 * half); }
          else { st.mode = 'mine'; st.hits = 2 + Math.floor(Math.random() * 2); }
        }
      }
      st.x = Math.max(half, Math.min(W - half, st.x));
      anim.play(st.mode === 'walk' ? 'move' : st.mode);
      for (const ev of anim.update(dt, st.mode === 'walk' ? 0.8 : 1)) {
        if (ev === 'hit' && st.mode === 'mine') {
          const hx = st.x + st.facing * 125 * s;
          spawnDebris(st.debris, hx, ground, 0.9);
          st.floats.push({ x: hx, y: ground - 20, txt: symbols[Math.floor(Math.random() * symbols.length)], life: 1.6 });
          if (--st.hits <= 0) { st.mode = 'idle'; st.timer = 1.2 + Math.random() * 1.5; }
        }
      }
      stepDebris(st.debris, dt, ground);
      st.floats.forEach(f => { f.y -= 38 * dt; f.life -= dt; });
      st.floats = st.floats.filter(f => f.life > 0);

      st.tipT += dt;
      if (st.tipT > 7) { st.tipT = 0; st.tipI++; setTip(); }

      // --- vẽ ---
      ctx.drawImage(st.bg.cv, 0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath(); ctx.ellipse(st.x, ground, 190 * s, 22 * s, 0, 0, Math.PI * 2); ctx.fill();
      anim.draw(ctx, st.x, ground, s, st.facing < 0);
      drawDebris(ctx, st.debris);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      st.floats.forEach(f => {
        ctx.globalAlpha = Math.min(1, f.life);
        ctx.font = 'bold 17px "Cambria Math", Cambria, serif';
        ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText(f.txt, f.x, f.y);
        ctx.fillStyle = '#4f46e5'; ctx.fillText(f.txt, f.x, f.y);
      });
      ctx.globalAlpha = 1;

      // bong bóng lời thoại đặt bên cạnh kiến
      const bw = bubble.offsetWidth, right = st.x < W / 2;
      let left = right ? st.x + half + 8 : st.x - half - 8 - bw;
      left = Math.max(6, Math.min(W - bw - 6, left));
      bubble.style.left = left + 'px';
      bubble.classList.toggle('tail-left', right);
      bubble.classList.toggle('tail-right', !right);
    };
    addScene(scene);
    return {
      setGems(n, total) { hud.innerHTML = `💎 Đã đào <b>${n}</b>/${total} đáp án`; },
    };
  }

  /* ================= Kiến đào trước khi hiện đáp án ================= */
  function digReveal(anchor) {
    if (!ok || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
    return new Promise(resolve => {
      const cv = document.createElement('canvas');
      cv.className = 'ant-dig';
      anchor.after(cv);
      const anim = new Animator(); anim.play('mine');
      const st = { w: 0, h: 0, dpr: 0, debris: [], hits: 0, done: false, end: 0 };
      const scene = { el: cv };
      scene.tick = dt => {
        const ctx = fitCanvas(cv, st);
        const W = st.w, H = st.h, ground = H - 8, s = (ground - 4) / FEET_Y, x = W * 0.42;
        if (!st.done) {
          for (const ev of anim.update(dt, 1.35)) {
            if (ev === 'hit') {
              spawnDebris(st.debris, x + 125 * s, ground, 0.55);
              if (++st.hits >= 2) { st.done = true; st.end = 0.3; }
            }
          }
        } else {
          st.end -= dt;
          if (st.end <= 0 && !st.resolved) {
            st.resolved = true; resolve();
            cv.style.opacity = '0';
            setTimeout(() => { scene.dead = true; cv.remove(); }, 400);
          }
        }
        stepDebris(st.debris, dt, ground);
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#7a5a45'; ctx.fillRect(x - 40, ground, 110, 3);
        anim.draw(ctx, x, ground, s, false);
        drawDebris(ctx, st.debris);
      };
      addScene(scene);
    });
  }

  /* ================= Hoán vị: kiến xếp n cuốn sách lên giá ================= */
  const BOOK_C = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
  const factOf = n => (n <= 1 ? 1 : n * factOf(n - 1));
  function nextPerm(a) {
    let i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i < 0) return false;
    let j = a.length - 1;
    while (a[j] <= a[i]) j--;
    [a[i], a[j]] = [a[j], a[i]];
    for (let l = i + 1, r = a.length - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
    return true;
  }

  function permShelf(host, opts = {}) {
    host.innerHTML = `
      <div class="perm-sim">
        <div class="perm-title">🎬 Hình dung: kiến xếp <b class="pn"></b> cuốn sách khác nhau lên giá</div>
        <canvas class="perm-cv"></canvas>
        <div class="perm-cap"></div>
        <div class="perm-formula"></div>
        <div class="controls">
          <label>Số cuốn sách n:
            <select class="pn-sel">${[3, 4, 5, 6].map(v => `<option${v === (opts.n || 5) ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          <button class="btn sm" data-a="again">🔀 Xếp một cách khác</button>
          <button class="btn ghost sm" data-a="list">⚡ Liệt kê tất cả</button>
        </div>
        <div class="perm-count muted"></div>
        <div class="perm-list"></div>
      </div>`;
    const wrap = host.firstElementChild, cv = wrap.querySelector('canvas');
    const $ = s => wrap.querySelector(s);
    const anim = new Animator();
    const st = { w: 0, h: 0, dpr: 0, visible: true, antX: 60, facing: 1, floats: [] };
    const scene = { el: wrap };
    let n, books, seen, phase, t, slot, perm, carry, fastPerm, fastK, listShown;

    if ('IntersectionObserver' in window) new IntersectionObserver(es => { st.visible = es[0].isIntersecting; }).observe(wrap);

    const cap = html => { $('.perm-cap').innerHTML = html; };
    const key = p => p.join(',');
    const fmtP = p => `(${p.map(b => b + 1).join(', ')})`;
    function formula(on) {
      const f = Array.from({ length: n }, (_, j) => `<span class="f${j < on ? ' on' : ''}">${n - j}</span>`).join(' × ');
      $('.perm-formula').innerHTML = `P<sub>${n}</sub> = ${f} = <b class="res${on >= n ? ' on' : ''}">${n}! = ${factOf(n)}</b>`;
    }
    function count() {
      $('.perm-count').innerHTML = `🐜 Kiến đã xếp được <b>${seen.size}</b>/${factOf(n)} cách khác nhau.`;
    }
    function randomPerm() {
      let p;
      for (let tries = 0; tries < 60; tries++) {
        p = Array.from({ length: n }, (_, i) => i);
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
        if (!seen.has(key(p))) break;
      }
      return p;
    }
    function setup(nn) {
      n = nn; seen = new Set(); listShown = false;
      books = Array.from({ length: n }, (_, i) => ({ id: i, hk: 0.8 + 0.2 * ((i * 37) % 5) / 4, state: 'pile', slot: -1, fly: null }));
      $('.pn').textContent = n;
      $('.perm-list').innerHTML = '';
      $('[data-a=list]').textContent = `⚡ Liệt kê tất cả ${n}! cách`;
      count();
      start();
    }
    function start() {
      perm = randomPerm(); slot = 0; carry = null;
      const onShelf = books.some(b => b.state !== 'pile');
      books.forEach(b => { if (b.state !== 'pile') flyTo(b, 'pile', -1); });
      phase = onShelf ? 'reset' : 'think'; t = onShelf ? 0.6 : 0.9;
      formula(0);
      cap(onShelf ? 'Đưa sách về chỗ cũ…' : `Có ${n} vị trí trên giá. Kiến sẽ lấp lần lượt từ trái sang phải.`);
      $('[data-a=list]').classList.remove('on');
    }

    // ---- bố cục (tính lại mỗi khung hình vì canvas co giãn) ----
    let L;
    function layout(W, H) {
      const ground = H - 26, bw = Math.max(13, Math.min(26, W / 30)), bh = bw * 2.1;
      const pile = i => 16 + bw / 2 + i * (bw + 7);
      const pileEnd = pile(n - 1) + bw / 2;
      const shelfL = Math.max(pileEnd + 46, W * 0.4), shelfR = W - 14;
      const slotW = (shelfR - shelfL) / n;
      const s = W < 520 ? 0.085 : 0.11;
      return { ground, bw, bh, pile, shelfL, shelfR, slotW, slotX: j => shelfL + (j + 0.5) * slotW,
        shelfY: ground - FEET_Y * s - bh * 0.95, s, carryY: ground - FEET_Y * s * 0.72 };
    }
    function posOf(b) {
      if (b.state === 'pile') return [L.pile(b.id), L.ground];
      if (b.state === 'shelf') return [L.slotX(b.slot), L.shelfY];
      return [st.antX, L.carryY];
    }
    function flyTo(b, state, sl) {
      const from = L ? posOf(b) : [0, 0];
      b.state = state; b.slot = sl;
      b.fly = L ? { from, t: 0, dur: 0.45 } : null;
    }
    function drawBook(ctx, b, x, y, glow) {
      const w = L.bw, h = L.bh * b.hk, c = BOOK_C[b.id];
      if (glow) { ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14; }
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 3); ctx.fill();
      if (glow) ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.fillRect(x - w / 2, y - h + h * 0.14, w, 3); ctx.fillRect(x - w / 2, y - h * 0.16, w, 3);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x - w / 2 + 2, y - h + 2, 2, h - 4);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(w * 0.62)}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.id + 1, x, y - h / 2);
    }

    // ---- liệt kê nhanh ----
    function startList() {
      if (phase === 'fast') { phase = 'done'; $('[data-a=list]').classList.remove('on'); cap('Đã dừng liệt kê.'); return; }
      fastPerm = Array.from({ length: n }, (_, i) => i); fastK = 0; t = 0;
      phase = 'fast'; carry = null;
      $('.perm-list').innerHTML = ''; listShown = true;
      $('[data-a=list]').classList.add('on');
      formula(n);
      showFast();
    }
    function showFast() {
      fastK++;
      books.forEach(b => { b.state = 'shelf'; b.slot = fastPerm.indexOf(b.id); b.fly = null; });
      seen.add(key(fastPerm));
      const list = $('.perm-list'), prev = list.querySelector('.cur');
      if (prev) prev.classList.remove('cur');
      const sp = document.createElement('span');
      sp.className = 'cur'; sp.textContent = fmtP(fastPerm);
      list.appendChild(sp); list.scrollTop = list.scrollHeight;
      cap(`Liệt kê theo thứ tự từ điển: cách thứ <b>${fastK}</b>/${factOf(n)} → <b>${fmtP(fastPerm)}</b>`);
      count();
    }

    // ---- vòng lặp ----
    scene.tick = dt => {
      if (!st.visible) return;
      const ctx = fitCanvas(cv, st);
      const W = st.w, H = st.h;
      L = layout(W, H);
      const walkTo = x => {
        const dx = x - st.antX, sp = Math.max(120, W * 0.22) * dt;
        if (Math.abs(dx) <= sp) { st.antX = x; return true; }
        st.facing = Math.sign(dx); st.antX += st.facing * sp; return false;
      };

      // --- logic ---
      let walking = false;
      if (phase === 'reset') {
        if ((t -= dt) <= 0) { phase = 'think'; t = 0.6; cap(`Có ${n} vị trí trên giá. Kiến sẽ lấp lần lượt từ trái sang phải.`); }
      } else if (phase === 'think') {
        if ((t -= dt) <= 0) {
          const left = n - slot;
          cap(left > 1
            ? `<b>Vị trí ${slot + 1}:</b> còn <b>${left}</b> cuốn chưa xếp (đang sáng) → có <b>${left}</b> cách chọn. Kiến chọn cuốn số <b>${perm[slot] + 1}</b>.`
            : `<b>Vị trí ${slot + 1}:</b> chỉ còn <b>1</b> cuốn → <b>1</b> cách.`);
          phase = 'hold'; t = 1.3;
        }
      } else if (phase === 'hold') {
        if ((t -= dt) <= 0) phase = 'toPile';
      } else if (phase === 'toPile') {
        walking = true;
        if (walkTo(L.pile(perm[slot]))) { carry = books[perm[slot]]; flyTo(carry, 'carry', -1); carry.fly.dur = 0.25; phase = 'pick'; t = 0.3; }
      } else if (phase === 'pick') {
        if ((t -= dt) <= 0) phase = 'toSlot';
      } else if (phase === 'toSlot') {
        walking = true;
        if (walkTo(L.slotX(slot))) {
          flyTo(carry, 'shelf', slot); carry = null;
          formula(slot + 1);
          st.floats.push({ x: L.slotX(slot), y: L.shelfY - L.bh - 10, txt: `×${n - slot}`, life: 1.2 });
          slot++;
          phase = slot < n ? 'think' : 'finish'; t = 0.55;
        }
      } else if (phase === 'finish') {
        if ((t -= dt) <= 0) {
          const k = key(perm), isNew = !seen.has(k);
          seen.add(k); count();
          if (listShown) {
            const sp = document.createElement('span'); sp.textContent = fmtP(perm); $('.perm-list').appendChild(sp);
          }
          cap(`✅ Xong một cách xếp: <b>${fmtP(perm)}</b>${isNew ? '' : ' (trùng cách cũ)'}. Theo quy tắc nhân có tất cả ` +
            `${Array.from({ length: n }, (_, j) => n - j).join(' · ')} = <b>${factOf(n)}</b> cách. Bấm “Xếp một cách khác” để thử tiếp!`);
          st.floats.push({ x: (L.shelfL + L.shelfR) / 2, y: L.shelfY - L.bh - 6, txt: `+1 cách`, life: 1.6 });
          phase = 'done';
        }
      } else if (phase === 'fast') {
        walking = !walkTo((L.shelfL + L.shelfR) / 2);
        const interval = Math.min(0.55, Math.max(0.012, 9 / factOf(n)));
        t += dt;
        while (t >= interval && phase === 'fast') {
          t -= interval;
          if (nextPerm(fastPerm)) showFast();
          else {
            phase = 'done'; $('[data-a=list]').classList.remove('on');
            cap(`🎉 Đã liệt kê đủ <b>${factOf(n)}</b> cách xếp = ${n}! — đúng bằng công thức P<sub>${n}</sub> = ${n}!.`);
          }
        }
      }
      anim.play(walking ? 'move' : 'idle');
      anim.update(dt, walking ? 0.9 : 1);
      books.forEach(b => { if (b.fly && (b.fly.t += dt) >= b.fly.dur) b.fly = null; });
      st.floats.forEach(f => { f.y -= 30 * dt; f.life -= dt; });
      st.floats = st.floats.filter(f => f.life > 0);

      // --- vẽ ---
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fff7ed'); g.addColorStop(1, '#fde8cf');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#a16207'; ctx.fillRect(0, L.ground, W, H - L.ground);
      ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, L.ground, W, 3);
      ctx.fillStyle = '#fef3c7'; ctx.font = '12px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('Đống sách', 14, L.ground + 13);

      // giá sách
      const plankY = L.shelfY;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(L.shelfL - 8, plankY, 7, L.ground - plankY);
      ctx.fillRect(L.shelfR + 1, plankY, 7, L.ground - plankY);
      ctx.fillStyle = '#b45309'; ctx.fillRect(L.shelfL - 10, plankY, L.shelfR - L.shelfL + 20, 9);
      ctx.fillStyle = '#92400e'; ctx.textAlign = 'center';
      for (let j = 0; j < n; j++) {
        const x = L.slotX(j), filled = books.some(b => b.state === 'shelf' && b.slot === j);
        const cur = j === slot && ['think', 'hold', 'toPile', 'pick', 'toSlot'].includes(phase);
        if (!filled) {
          ctx.save(); ctx.setLineDash([4, 3]);
          ctx.strokeStyle = cur ? '#4f46e5' : '#d6a46b'; ctx.lineWidth = cur ? 2 : 1;
          ctx.strokeRect(x - L.bw / 2 - 2, plankY - L.bh - 2, L.bw + 4, L.bh + 2);
          ctx.restore();
        }
        ctx.fillStyle = '#fef3c7'; ctx.font = `${Math.max(10, Math.min(12, L.slotW / 4))}px "Segoe UI", sans-serif`;
        ctx.fillText(j + 1, x, plankY + 5);
        // số cách chọn ở mỗi vị trí
        const shown = phase === 'fast' || phase === 'done' || j < slot || cur;
        if (shown) {
          ctx.fillStyle = cur ? '#4f46e5' : '#7c3aed';
          ctx.beginPath(); ctx.arc(x, plankY - L.bh - 16, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Segoe UI", sans-serif';
          ctx.fillText(n - j, x, plankY - L.bh - 16);
        }
      }

      // sách (sách đang bay vẽ sau cùng)
      const thinking = ['hold', 'toPile'].includes(phase) || (phase === 'think' && slot > 0);
      const draw = b => {
        let [x, y] = posOf(b);
        if (b.fly) {
          const k = Math.min(1, b.fly.t / b.fly.dur), e = k * k * (3 - 2 * k);
          x = b.fly.from[0] + (x - b.fly.from[0]) * e;
          y = b.fly.from[1] + (y - b.fly.from[1]) * e - Math.sin(Math.PI * e) * 30;
        }
        drawBook(ctx, b, x, y, thinking && b.state === 'pile');
      };
      books.filter(b => !b.fly && b !== carry).forEach(draw);

      // kiến
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath(); ctx.ellipse(st.antX, L.ground, 190 * L.s, 22 * L.s, 0, 0, Math.PI * 2); ctx.fill();
      anim.draw(ctx, st.antX, L.ground, L.s, st.facing < 0);
      books.filter(b => b.fly || b === carry).forEach(draw);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      st.floats.forEach(f => {
        ctx.globalAlpha = Math.min(1, f.life);
        ctx.font = 'bold 16px "Cambria Math", Cambria, serif';
        ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeText(f.txt, f.x, f.y);
        ctx.fillStyle = '#4f46e5'; ctx.fillText(f.txt, f.x, f.y);
      });
      ctx.globalAlpha = 1;
    };

    $('.pn-sel').addEventListener('change', e => setup(+e.target.value));
    $('[data-a=again]').addEventListener('click', start);
    $('[data-a=list]').addEventListener('click', startList);
    setup(opts.n || 5);
    addScene(scene);
  }

  /* ================= Ảnh tĩnh cắt từ sprite sheet ================= */
  function sprite(kind, i, h, cls = '') {
    const b = (kind === 'role' ? ROLES : VARIANTS)[i];
    const src = BASE + (kind === 'role' ? 'role.png' : 'bien_the.png');
    const s = h / b.sh;
    return `<span class="ant-sp ${cls}" title="${b.name}" style="width:${(b.sw * s).toFixed(1)}px;height:${h}px;` +
      `background-image:url(${src});background-size:${(SHEET_W * s).toFixed(1)}px ${(SHEET_H * s).toFixed(1)}px;` +
      `background-position:-${(b.sx * s).toFixed(1)}px -${(b.sy * s).toFixed(1)}px"></span>`;
  }

  return { ready, banner, digReveal, permShelf, sprite, ROLES, VARIANTS };
})();
