'use strict';

/* Các mô phỏng tương tác. Mỗi mô phỏng là hàm (el) => dựng giao diện trong el */
const Sims = (() => {
  const redraws = [];
  const $ = (r, s) => r.querySelector(s);
  const $$ = (r, s) => Array.from(r.querySelectorAll(s));
  const num = (v, d = 0) => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : d; };
  const fm = XM.fmt;
  function parseProb(s) {
    s = String(s).trim().replace(/,/g, '.');
    if (s === '') return NaN;
    if (s.includes('/')) { const [a, b] = s.split('/').map(Number); return b ? a / b : NaN; }
    return Number(s);
  }
  const card = (lbl, val, small) => `<div class="card"><div class="lbl">${lbl}</div><div class="val${small ? ' small' : ''}">${val}</div></div>`;
  const C_PRI = '#818cf8', C_HI = '#f59e0b', C_OK = '#10b981', C_BAD = '#ef4444';

  /* ---------- tổ hợp: sinh liệt kê ---------- */
  function arrange(arr, k, rep, limit = 2000) {
    const out = [], cur = [], used = arr.map(() => false);
    (function rec() {
      if (out.length >= limit) return;
      if (cur.length === k) { out.push(cur.join('')); return; }
      for (let i = 0; i < arr.length; i++) {
        if (!rep && used[i]) continue;
        used[i] = true; cur.push(arr[i]); rec(); cur.pop(); used[i] = false;
      }
    })();
    return out;
  }
  function combos(arr, k) {
    const out = [], cur = [];
    (function rec(s) {
      if (cur.length === k) { out.push(cur.join('')); return; }
      for (let i = s; i < arr.length; i++) { cur.push(arr[i]); rec(i + 1); cur.pop(); }
    })(0);
    return out;
  }

  const S = {};

  /* ================= 1. Quy tắc đếm ================= */
  S.counting = el => {
    el.innerHTML = `
      <div class="sim-title">🧮 Máy tính quy tắc đếm</div>
      <div class="controls">
        <label>n = <input type="number" class="cn" min="0" max="200" value="5"></label>
        <label>k = <input type="number" class="ck" min="0" max="200" value="3"></label>
      </div>
      <div class="cards res"></div>
      <div class="sub-title">Liệt kê trực quan trên tập {a, b, c, …} gồm n phần tử</div>
      <div class="controls">
        <select class="ct">
          <option value="A">Chỉnh hợp chập k (có thứ tự, không lặp)</option>
          <option value="C">Tổ hợp chập k (không thứ tự)</option>
          <option value="R">Chỉnh hợp lặp chập k (có thứ tự, được lặp)</option>
          <option value="P">Hoán vị n phần tử</option>
        </select>
        <label><input type="checkbox" class="cant" checked> Hiển thị bằng kiến 🐜</label>
        <span class="muted cinfo"></span>
      </div>
      <div class="ant-legend"></div>
      <div class="enum"></div>`;
    const upd = () => {
      const n = Math.max(0, Math.min(200, Math.floor(num($(el, '.cn').value))));
      const k = Math.max(0, Math.min(200, Math.floor(num($(el, '.ck').value))));
      const P = XM.factBig(n), A = XM.ABig(n, k), R = BigInt(n) ** BigInt(k), C = XM.CBig(n, k);
      $(el, '.res').innerHTML =
        card(`Hoán vị P<sub>${n}</sub> = ${n}!`, XM.fmtBig(P)) +
        card(`Chỉnh hợp ${An(n, k)} = ${F(n + '!', `(${n}−${k})!`)}`, k > n ? '0 (k > n)' : XM.fmtBig(A)) +
        card(`Chỉnh hợp lặp ${AR(n, k)} = ${n}<sup>${k}</sup>`, XM.fmtBig(R)) +
        card(`Tổ hợp ${Cn(n, k)} = ${F(n + '!', `${k}!(${n}−${k})!`)}`, k > n ? '0 (k > n)' : XM.fmtBig(C));
      const t = $(el, '.ct').value;
      const arr = 'abcdefgh'.slice(0, Math.min(n, 8)).split('');
      let items = null, msg = '';
      if (t === 'P') { if (n > 5) msg = 'Chỉ liệt kê khi n ≤ 5'; else items = arrange(arr, n, false); }
      else if (k > n && t !== 'R') msg = 'k > n nên không có bộ nào';
      else if (n > 6 || k > 4) msg = 'Chỉ liệt kê khi n ≤ 6 và k ≤ 4';
      else items = t === 'C' ? combos(arr, k) : arrange(arr, k, t === 'R');
      const MAX = $(el, '.cant').checked ? 240 : 400;
      $(el, '.cinfo').textContent = items ? `→ có ${items.length} bộ${items.length > MAX ? ` (hiển thị ${MAX} bộ đầu)` : ''}` : msg;
      const useAnt = $(el, '.cant').checked && typeof Ant !== 'undefined';
      const icon = ch => Ant.sprite('variant', 'abcdef'.indexOf(ch), 26);
      $(el, '.ant-legend').innerHTML = useAnt && n <= 6
        ? arr.map((ch, i) => `<span>${Ant.sprite('variant', i, 24)} ${ch} = ${Ant.VARIANTS[i].name}</span>`).join('') : '';
      $(el, '.enum').innerHTML = items ? items.slice(0, MAX).map(s => {
        if (useAnt && n <= 6) {
          const ic = s.split('').map(icon).join('');
          return `<span class="ants">${t === 'C' ? '{' + ic + '}' : ic || '∅'}</span>`;
        }
        const inner = s.split('').join(', ');
        return `<span>${t === 'C' ? '{' + inner + '}' : '(' + inner + ')'}</span>`;
      }).join('') : '';
    };
    el.addEventListener('input', upd);
    upd();
  };

  /* ================= 2. Biến cố – sơ đồ Venn ================= */
  S.venn = el => {
    const OPS = [
      { lbl: 'A', f: (a) => a, d: 'Biến cố A xảy ra.' },
      { lbl: 'B', f: (a, b) => b, d: 'Biến cố B xảy ra.' },
      { lbl: 'A + B', f: (a, b) => a || b, d: '<b>Tổng</b> A + B (A ∪ B): <i>ít nhất một</i> trong hai biến cố A, B xảy ra.' },
      { lbl: 'A·B', f: (a, b) => a && b, d: '<b>Tích</b> AB (A ∩ B): A và B <i>cùng</i> xảy ra.' },
      { lbl: 'A ∖ B', f: (a, b) => a && !b, d: '<b>Hiệu</b> A ∖ B = A·' + OL('B') + ': A xảy ra nhưng B không xảy ra.' },
      { lbl: 'B ∖ A', f: (a, b) => b && !a, d: '<b>Hiệu</b> B ∖ A = ' + OL('A') + '·B: B xảy ra nhưng A không xảy ra.' },
      { lbl: OL('A'), f: (a) => !a, d: '<b>Biến cố đối lập</b> của A: A không xảy ra. Ta có A + ' + OL('A') + ' = Ω, A·' + OL('A') + ' = ∅.' },
      { lbl: OL('A + B'), f: (a, b) => !(a || b), d: '<b>De Morgan:</b> ' + OL('A + B') + ' = ' + OL('A') + '·' + OL('B') + ' — không biến cố nào xảy ra.' },
      { lbl: OL('A·B'), f: (a, b) => !(a && b), d: '<b>De Morgan:</b> ' + OL('AB') + ' = ' + OL('A') + ' + ' + OL('B') + ' — A và B không đồng thời xảy ra.' },
      { lbl: 'Đúng một', f: (a, b) => a !== b, d: 'A' + OL('B') + ' + ' + OL('A') + 'B: <i>đúng một</i> trong hai biến cố xảy ra.' },
    ];
    let cur = 2;
    el.innerHTML = `
      <div class="sim-title">⭕ Sơ đồ Venn – quan hệ giữa các biến cố</div>
      <div class="btn-row ops">${OPS.map((o, i) => `<button class="btn ghost sm" data-i="${i}">${o.lbl}</button>`).join('')}</div>
      <label class="muted"><input type="checkbox" class="dj"> A và B <b>xung khắc</b> (AB = ∅)</label>
      <canvas class="chart"></canvas>
      <div class="desc"></div>`;
    const cv = $(el, 'canvas');
    const draw = () => {
      const dj = $(el, '.dj').checked;
      const op = OPS[cur];
      $$(el, '.ops .btn').forEach((b, i) => b.classList.toggle('on', i === cur));
      const { ctx, w, h } = Chart.setup(cv);
      const R = { x: 20, y: 20, w: w - 40, h: h - 40 };
      const r = Math.min(R.h * 0.36, R.w * 0.2);
      const ca = { x: w / 2 - (dj ? r * 1.35 : r * 0.6), y: h / 2 };
      const cb = { x: w / 2 + (dj ? r * 1.35 : r * 0.6), y: h / 2 };
      const inC = (c, x, y) => (x - c.x) ** 2 + (y - c.y) ** 2 <= r * r;
      ctx.fillStyle = 'rgba(99,102,241,.45)';
      for (let x = R.x; x < R.x + R.w; x += 2) for (let y = R.y; y < R.y + R.h; y += 2) {
        if (op.f(inC(ca, x + 1, y + 1), inC(cb, x + 1, y + 1))) ctx.fillRect(x, y, 2, 2);
      }
      ctx.lineWidth = 2; ctx.strokeStyle = '#334155';
      ctx.strokeRect(R.x, R.y, R.w, R.h);
      [ca, cb].forEach(c => { ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 18px Cambria, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A', ca.x - r * 0.55, ca.y - r * 0.75);
      ctx.fillText('B', cb.x + r * 0.55, cb.y - r * 0.75);
      ctx.fillText('Ω', R.x + 16, R.y + 16);
      // ví dụ xúc xắc
      const A = [2, 4, 6], B = dj ? [1, 3] : [4, 5, 6];
      const res = [1, 2, 3, 4, 5, 6].filter(v => op.f(A.includes(v), B.includes(v)));
      $(el, '.desc').innerHTML = `<div>${op.d}</div>
        <div class="muted" style="margin-top:6px">Ví dụ gieo một con xúc xắc, Ω = {1, 2, 3, 4, 5, 6}: A = {2, 4, 6} (mặt chẵn),
        B = {${B.join(', ')}} ${dj ? '(mặt 1 hoặc 3)' : '(mặt ≥ 4)'} &nbsp;⇒&nbsp; <b>${op.lbl} = ${res.length ? '{' + res.join(', ') + '}' : '∅'}</b></div>`;
    };
    $(el, '.ops').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { cur = +b.dataset.i; draw(); } });
    $(el, '.dj').addEventListener('change', draw);
    redraws.push(draw);
    draw();
  };

  /* ================= 3. Tần suất → xác suất ================= */
  S.freq = el => {
    const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const d6 = () => 1 + Math.floor(Math.random() * 6);
    const EXP = {
      coin: { label: 'Tung đồng xu — A: "xuất hiện mặt sấp" (p = 1/2)', p: 0.5, run: () => { const s = Math.random() < 0.5; return { hit: s, txt: s ? 'S' : 'N' }; } },
      die: { label: 'Gieo xúc xắc — A: "ra mặt 6" (p = 1/6)', p: 1 / 6, run: () => { const v = d6(); return { hit: v === 6, txt: FACES[v - 1] }; } },
      two: { label: 'Gieo 2 xúc xắc — A: "tổng bằng 7" (p = 6/36)', p: 1 / 6, run: () => { const a = d6(), b = d6(); return { hit: a + b === 7, txt: FACES[a - 1] + FACES[b - 1] }; } },
    };
    el.innerHTML = `
      <div class="sim-title">🎲 Định nghĩa thống kê: tần suất f = m/n tiến dần tới xác suất</div>
      <div class="controls"><select class="fe">${Object.entries(EXP).map(([k, e]) => `<option value="${k}">${e.label}</option>`).join('')}</select></div>
      <div class="btn-row">${[1, 10, 100, 1000, 10000].map(n => `<button class="btn" data-n="${n}">+${n} lần</button>`).join('')}<button class="btn ghost rs">Làm lại</button></div>
      <div class="cards res"></div>
      <div class="muted last"></div>
      <canvas class="chart"></canvas>
      <div class="legend"><span><i style="background:#4f46e5"></i>Tần suất f<sub>n</sub>(A)</span><span><i style="background:#dc2626"></i>Xác suất lý thuyết P(A)</span></div>`;
    let fs = [], m = 0, last = [];
    const sel = $(el, '.fe'), cv = $(el, 'canvas');
    const reset = () => { fs = []; m = 0; last = []; draw(); };
    const draw = () => {
      const e = EXP[sel.value], n = fs.length;
      const f = n ? m / n : NaN;
      $(el, '.res').innerHTML = card('Số lần thử n', n) + card('Số lần A xảy ra m', m) +
        card('Tần suất f = m/n', n ? fm(f) : '—') + card('Xác suất P(A)', fm(e.p)) + card('|f − P(A)|', n ? fm(Math.abs(f - e.p)) : '—');
      $(el, '.last').textContent = last.length ? 'Kết quả gần nhất: ' + last.slice(-24).join(' ') : 'Bấm nút để bắt đầu thực hiện phép thử.';
      const step = Math.max(1, Math.floor(n / 800));
      const pts = [];
      for (let i = 0; i < n; i += step) pts.push([i + 1, fs[i]]);
      if (n) pts.push([n, fs[n - 1]]);
      Chart.draw(cv, { xmin: 0, xmax: Math.max(10, n), ymin: 0, ymax: 1, xlabel: 'n', ylabel: 'f',
        lines: [{ pts, color: '#4f46e5', width: 2 }], hlines: [{ y: e.p, label: 'P(A) = ' + fm(e.p) }] });
    };
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-n]');
      if (b) {
        const e = EXP[sel.value];
        const k = Math.min(+b.dataset.n, 300000 - fs.length);
        for (let i = 0; i < k; i++) { const r = e.run(); if (r.hit) m++; fs.push(m / (fs.length + 1)); last.push(r.txt); }
        if (last.length > 50) last = last.slice(-50);
        draw();
      } else if (ev.target.closest('.rs')) reset();
    });
    sel.addEventListener('change', reset);
    redraws.push(draw);
    draw();
  };

  /* ================= 3. Xác suất hình học – bài toán gặp gỡ ================= */
  S.meeting = el => {
    el.innerHTML = `
      <div class="sim-title">📐 Xác suất hình học – bài toán hẹn gặp</div>
      <p class="muted" style="margin:0">Hai người hẹn gặp nhau trong khoảng 60 phút, mỗi người đến tại thời điểm ngẫu nhiên x, y ∈ [0, 60].
      Người đến trước chờ tối đa t phút. Họ gặp nhau ⇔ |x − y| ≤ t. Mỗi điểm (x, y) là một lần thử.</p>
      <div class="controls">
        <label>t = <input type="number" class="mt" min="0" max="60" value="15"> phút</label>
        <button class="btn" data-n="100">+100 điểm</button><button class="btn" data-n="1000">+1000 điểm</button>
        <button class="btn ghost rs">Làm lại</button>
      </div>
      <div class="cards res"></div>
      <canvas class="chart sq"></canvas>
      <div class="legend"><span><i style="background:#bbf7d0"></i>Miền gặp nhau |x − y| ≤ t</span><span><i style="background:${C_OK}"></i>Gặp</span><span><i style="background:${C_BAD}"></i>Không gặp</span></div>`;
    let pts = [], n = 0, hit = 0;
    const cv = $(el, 'canvas');
    const T = () => Math.max(0, Math.min(60, num($(el, '.mt').value, 15)));
    const draw = () => {
      const t = T();
      const theo = 1 - ((60 - t) / 60) ** 2;
      $(el, '.res').innerHTML = card('Số điểm n', n) + card('Số lần gặp m', hit) + card('Ước lượng m/n', n ? fm(hit / n) : '—') +
        card('Lý thuyết 1 − ((60 − t)/60)²', fm(theo));
      const { ctx, w, h } = Chart.setup(cv);
      const mg = 34, Sz = Math.min(w, h) - mg - 14;
      const X = x => mg + x / 60 * Sz, Y = y => 14 + Sz - y / 60 * Sz;
      ctx.fillStyle = '#dcfce7';
      ctx.beginPath();
      [[0, 0], [t, 0], [60, 60 - t], [60, 60], [60 - t, 60], [0, t]].forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.closePath(); ctx.fill();
      pts.forEach(([x, y, g]) => { ctx.fillStyle = g ? C_OK : C_BAD; ctx.fillRect(X(x) - 1.2, Y(y) - 1.2, 2.4, 2.4); });
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5; ctx.strokeRect(X(0), Y(60), Sz, Sz);
      ctx.fillStyle = '#475569'; ctx.font = '12px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      [0, 15, 30, 45, 60].forEach(v => { ctx.fillText(v, X(v), Y(0) + 4); });
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      [0, 15, 30, 45, 60].forEach(v => { ctx.fillText(v, X(0) - 5, Y(v)); });
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('x', X(60), Y(0) - 2);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('y', X(0) + 4, Y(60) + 2);
    };
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-n]');
      if (b) {
        const t = T();
        for (let i = 0; i < +b.dataset.n; i++) {
          const x = Math.random() * 60, y = Math.random() * 60, g = Math.abs(x - y) <= t;
          n++; if (g) hit++;
          if (pts.length < 6000) pts.push([x, y, g]);
        }
        draw();
      } else if (ev.target.closest('.rs')) { pts = []; n = 0; hit = 0; draw(); }
    });
    $(el, '.mt').addEventListener('input', () => { pts = []; n = 0; hit = 0; draw(); });
    redraws.push(draw);
    draw();
  };

  /* ================= 4. Toàn phần & Bayes ================= */
  S.bayes = el => {
    const PRE = {
      may: { lbl: 'Ba máy sản xuất', ev: 'A: "sản phẩm lấy ra là phế phẩm"', rows: [['Máy 1', 0.5, 0.01], ['Máy 2', 0.3, 0.02], ['Máy 3', 0.2, 0.03]] },
      benh: { lbl: 'Xét nghiệm bệnh', ev: 'A: "kết quả xét nghiệm dương tính"', rows: [['Có bệnh', 0.01, 0.95], ['Không bệnh', 0.99, 0.05]] },
      hop: { lbl: 'Hai hộp bi', ev: 'A: "lấy được bi trắng"', rows: [['Hộp I', 0.5, 0.3], ['Hộp II', 0.5, 0.6]] },
    };
    el.innerHTML = `
      <div class="sim-title">🧭 Công thức xác suất toàn phần & Bayes</div>
      <div class="btn-row">${Object.entries(PRE).map(([k, p]) => `<button class="btn ghost sm" data-pre="${k}">${p.lbl}</button>`).join('')}</div>
      <div class="controls"><label>Biến cố: <input type="text" class="ev" style="width:320px"></label></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Giả thiết Hᵢ</th><th>P(Hᵢ)</th><th>P(A | Hᵢ)</th><th>P(Hᵢ)·P(A | Hᵢ)</th><th>P(Hᵢ | A)</th><th class="bar-cell">Hậu nghiệm</th><th></th></tr></thead><tbody></tbody></table></div>
      <button class="btn ghost sm add">+ Thêm giả thiết</button>
      <div class="out desc"></div>`;
    let rows = [];
    const tb = $(el, 'tbody');
    const build = () => {
      tb.innerHTML = rows.map((r, i) => `<tr>
        <td><input type="text" data-i="${i}" data-f="0" value="${r[0]}" style="width:110px"></td>
        <td><input type="text" class="w60" data-i="${i}" data-f="1" value="${r[1]}"></td>
        <td><input type="text" class="w60" data-i="${i}" data-f="2" value="${r[2]}"></td>
        <td class="prod"></td><td class="post"></td><td class="bar-cell"><div class="bar"></div></td>
        <td><button class="btn ghost sm del" data-i="${i}" title="Xóa">✕</button></td></tr>`).join('');
      calc();
    };
    const calc = () => {
      const ps = rows.map(r => parseProb(r[1])), ls = rows.map(r => parseProb(r[2]));
      const prods = ps.map((p, i) => p * ls[i]);
      const sumP = ps.reduce((a, b) => a + b, 0), PA = prods.reduce((a, b) => a + b, 0);
      const trs = $$(tb, 'tr');
      prods.forEach((v, i) => {
        const post = PA > 0 ? v / PA : NaN;
        $(trs[i], '.prod').textContent = fm(v, 5);
        $(trs[i], '.post').innerHTML = `<b>${fm(post, 4)}</b>`;
        $(trs[i], '.bar').style.width = (isFinite(post) ? post * 100 : 0) + '%';
      });
      const bad = ps.some(p => !(p >= 0 && p <= 1)) || ls.some(p => !(p >= 0 && p <= 1));
      const okSum = Math.abs(sumP - 1) < 1e-9;
      $(el, '.out').innerHTML = `
        ${bad ? '<div class="warn">Các xác suất phải nằm trong [0, 1].</div>' : ''}
        <div>ΣP(Hᵢ) = ${fm(sumP, 6)} ${okSum ? '<span class="ok">✓ nhóm đầy đủ</span>' : '<span class="warn">≠ 1 — các Hᵢ chưa lập thành nhóm đầy đủ!</span>'}</div>
        <div class="m" style="margin-top:6px"><b>Toàn phần:</b> P(A) = ${prods.map((v, i) => `${fm(ps[i])}·${fm(ls[i])}`).join(' + ')} = <b>${fm(PA, 6)}</b></div>
        <div class="m" style="margin-top:6px"><b>Bayes:</b> P(Hᵢ | A) = ${F('P(Hᵢ)·P(A | Hᵢ)', 'P(A)')}, ví dụ P(H₁ | A) = ${F(fm(prods[0], 6), fm(PA, 6))} = <b>${fm(PA > 0 ? prods[0] / PA : NaN, 4)}</b></div>`;
    };
    const load = k => { const p = PRE[k]; rows = p.rows.map(r => r.slice()); $(el, '.ev').value = p.ev; build(); };
    tb.addEventListener('input', e => { const t = e.target; if (t.dataset.i != null) { rows[+t.dataset.i][+t.dataset.f] = t.value; calc(); } });
    tb.addEventListener('click', e => { const b = e.target.closest('.del'); if (b && rows.length > 1) { rows.splice(+b.dataset.i, 1); build(); } });
    $(el, '.add').addEventListener('click', () => { rows.push(['H' + (rows.length + 1), 0, 0]); build(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-pre]'); if (b) load(b.dataset.pre); });
    load('may');
  };

  /* ================= 4. Công thức Bernoulli ================= */
  S.bernoulli = el => {
    el.innerHTML = `
      <div class="sim-title">🎯 Công thức Bernoulli: P<sub>n</sub>(k) = ${Cn('n', 'k')} p<sup>k</sup> q<sup>n−k</sup></div>
      <div class="controls">
        <label>n = <input type="number" class="bn" min="1" max="100" value="5"></label>
        <label>p = <input type="range" class="bp" min="0" max="1" step="0.01" value="0.6"> <b class="bpv"></b></label>
        <label>k = <input type="number" class="bk" min="0" max="100" value="3"></label>
      </div>
      <div class="formula out"></div>
      <div class="cards res"></div>
      <canvas class="chart"></canvas>
      <div class="legend"><span><i style="background:${C_PRI}"></i>P<sub>n</sub>(j)</span><span><i style="background:${C_HI}"></i>j = k đang chọn</span><span><i style="background:${C_OK}"></i>Số có khả năng nhất</span></div>`;
    const cv = $(el, 'canvas');
    const draw = () => {
      const n = Math.max(1, Math.min(100, Math.floor(num($(el, '.bn').value, 5))));
      const p = num($(el, '.bp').value, 0.6), q = 1 - p;
      const k = Math.max(0, Math.min(n, Math.floor(num($(el, '.bk').value, 0))));
      $(el, '.bpv').textContent = p.toFixed(2);
      const pm = []; for (let j = 0; j <= n; j++) pm.push(XM.binomPmf(j, n, p));
      const le = pm.slice(0, k + 1).reduce((a, b) => a + b, 0), ge = pm.slice(k).reduce((a, b) => a + b, 0);
      const k0 = []; for (let j = 0; j <= n; j++) if (j >= n * p - q - 1e-9 && j <= n * p + p + 1e-9) k0.push(j);
      $(el, '.out').innerHTML = `P<sub>${n}</sub>(${k}) = ${Cn(n, k)}·(${fm(p, 2)})<sup>${k}</sup>·(${fm(q, 2)})<sup>${n - k}</sup>
        = ${XM.comb(n, k)} · ${fm(p ** k, 6)} · ${fm(q ** (n - k), 6)} = <b>${fm(pm[k], 6)}</b>`;
      $(el, '.res').innerHTML = card(`P(X ≤ ${k})`, fm(le, 6)) + card(`P(X ≥ ${k})`, fm(ge, 6)) +
        card('P(ít nhất 1 lần) = 1 − qⁿ', fm(1 - q ** n, 6)) + card('Số có khả năng nhất k₀', k0.join(' và ') || '—') + card('np (trung bình)', fm(n * p));
      Chart.draw(cv, { xmin: -0.6, xmax: n + 0.6, ymin: 0, ymax: Math.max(...pm) * 1.12, intX: true, xlabel: 'j', ylabel: 'Pₙ(j)',
        bars: pm.map((y, j) => ({ x: j, y, color: j === k ? C_HI : k0.includes(j) ? C_OK : C_PRI })) });
    };
    el.addEventListener('input', draw);
    redraws.push(draw);
    draw();
  };

  /* ================= Ch2. Biến ngẫu nhiên rời rạc ================= */
  S.discreteRV = el => {
    const PRE = {
      ex: { lbl: 'Ví dụ 1–4', x: ['1', '2', '3', '4'], p: ['0.1', '0.3', '0.4', '0.2'] },
      pp: { lbl: 'Số phế phẩm', x: ['0', '1', '2'], p: ['6/15', '8/15', '1/15'] },
      die: { lbl: 'Xúc xắc', x: ['1', '2', '3', '4', '5', '6'], p: Array(6).fill('1/6') },
      sh: { lbl: 'Số đạn đã bắn', x: ['1', '2', '3'], p: ['0.8', '0.16', '0.04'] },
    };
    el.innerHTML = `
      <div class="sim-title">📊 Biến ngẫu nhiên rời rạc: bảng phân phối, hàm phân phối F(x), E, V, Mod</div>
      <div class="btn-row">${Object.entries(PRE).map(([k, p]) => `<button class="btn ghost sm" data-pre="${k}">${p.lbl}</button>`).join('')}
        <button class="btn ghost sm addc">+ cột</button><button class="btn ghost sm delc">− cột</button></div>
      <p class="muted" style="margin:2px 0">Nhập giá trị xᵢ và xác suất pᵢ (có thể nhập phân số, vd 6/15).</p>
      <div class="tbl-wrap"><table class="tbl dt"></table></div>
      <div class="chk"></div>
      <div class="cards res"></div>
      <div class="desc fx m"></div>
      <div class="grid2"><div><b>Phân phối xác suất P(X = xᵢ)</b><canvas class="chart c1"></canvas></div>
      <div><b>Hàm phân phối F(x) = P(X &lt; x)</b><canvas class="chart c2"></canvas></div></div>`;
    let xs = [], ps = [];
    const tbl = $(el, '.dt');
    const build = () => {
      tbl.innerHTML = `<tr><th>X</th>${xs.map((v, i) => `<td><input type="text" class="w60" data-r="x" data-i="${i}" value="${v}"></td>`).join('')}</tr>
        <tr><th>P</th>${ps.map((v, i) => `<td><input type="text" class="w60" data-r="p" data-i="${i}" value="${v}"></td>`).join('')}</tr>`;
      calc();
    };
    const calc = () => {
      let d = xs.map((x, i) => ({ x: parseProb(x), p: parseProb(ps[i]) })).filter(o => isFinite(o.x));
      d.sort((a, b) => a.x - b.x);
      const sum = d.reduce((a, o) => a + (isFinite(o.p) ? o.p : 0), 0);
      const valid = d.length > 0 && d.every(o => o.p >= 0 && o.p <= 1) && Math.abs(sum - 1) < 1e-6;
      $(el, '.chk').innerHTML = `Σpᵢ = ${fm(sum, 6)} ` + (valid ? '<span class="ok">✓ hợp lệ</span>' : '<span class="warn">— cần pᵢ ∈ [0,1] và Σpᵢ = 1</span>');
      if (!valid) { $(el, '.res').innerHTML = ''; $(el, '.fx').innerHTML = ''; return; }
      const E = d.reduce((a, o) => a + o.x * o.p, 0), E2 = d.reduce((a, o) => a + o.x * o.x * o.p, 0), V = E2 - E * E;
      const pmax = Math.max(...d.map(o => o.p));
      const mods = d.filter(o => Math.abs(o.p - pmax) < 1e-12).map(o => fm(o.x));
      $(el, '.res').innerHTML = card('E(X) = Σxᵢpᵢ', fm(E)) + card('E(X²) = Σxᵢ²pᵢ', fm(E2)) +
        card('V(X) = E(X²) − [E(X)]²', fm(Math.max(0, V))) + card('σ(X) = √V(X)', fm(Math.sqrt(Math.max(0, V)))) + card('Mod(X)', mods.join('; '));
      let cum = 0;
      const pieces = [`0 &nbsp; nếu x ≤ ${fm(d[0].x)}`];
      d.forEach((o, i) => {
        cum += o.p;
        if (i < d.length - 1) pieces.push(`${fm(cum)} &nbsp; nếu ${fm(o.x)} &lt; x ≤ ${fm(d[i + 1].x)}`);
      });
      pieces.push(`1 &nbsp; nếu x &gt; ${fm(d[d.length - 1].x)}`);
      $(el, '.fx').innerHTML = `F(x) = { ${pieces.join(' ; &nbsp; ')} }`;
      // đồ thị
      const minX = d[0].x, maxX = d[d.length - 1].x, span = Math.max(1, maxX - minX);
      let gap = span; for (let i = 1; i < d.length; i++) gap = Math.min(gap, d[i].x - d[i - 1].x);
      const lo = minX - span * 0.25, hi = maxX + span * 0.25;
      Chart.draw($(el, '.c1'), { xmin: lo, xmax: hi, ymin: 0, ymax: pmax * 1.15, barW: Math.max(gap, 1e-6) * 0.5,
        bars: d.map(o => ({ x: o.x, y: o.p, color: Math.abs(o.p - pmax) < 1e-12 ? C_HI : C_PRI })) });
      const lines = [], points = [];
      let c = 0, prevX = lo;
      d.forEach(o => {
        lines.push({ pts: [[prevX, c], [o.x, c]], color: '#4f46e5', width: 2.5 });
        points.push({ x: o.x, y: c, color: '#4f46e5' });
        c += o.p;
        points.push({ x: o.x, y: c, color: '#4f46e5', hollow: true });
        prevX = o.x;
      });
      lines.push({ pts: [[prevX, c], [hi, c]], color: '#4f46e5', width: 2.5 });
      Chart.draw($(el, '.c2'), { xmin: lo, xmax: hi, ymin: 0, ymax: 1.1, lines, points });
    };
    const load = k => { xs = PRE[k].x.slice(); ps = PRE[k].p.slice(); build(); };
    tbl.addEventListener('input', e => { const t = e.target; if (t.dataset.r) { (t.dataset.r === 'x' ? xs : ps)[+t.dataset.i] = t.value; calc(); } });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-pre]');
      if (b) load(b.dataset.pre);
      else if (e.target.closest('.addc')) { xs.push(String(xs.length ? num(xs[xs.length - 1]) + 1 : 0)); ps.push('0'); build(); }
      else if (e.target.closest('.delc') && xs.length > 1) { xs.pop(); ps.pop(); build(); }
    });
    redraws.push(calc);
    load('ex');
  };

  /* ================= Ch2. Luật số lớn & Chebyshev ================= */
  S.lln = el => {
    const EXP = {
      die: { lbl: 'Gieo xúc xắc: X = số chấm (μ = 3.5, σ² = 35/12)', mu: 3.5, v: 35 / 12, gen: () => 1 + Math.floor(Math.random() * 6) },
      coin: { lbl: 'Tung đồng xu: X = 1 nếu sấp, 0 nếu ngửa (μ = 0.5, σ² = 0.25)', mu: 0.5, v: 0.25, gen: () => (Math.random() < 0.5 ? 1 : 0) },
    };
    el.innerHTML = `
      <div class="sim-title">📉 Luật số lớn: trung bình cộng X̄ₙ hội tụ theo xác suất về μ</div>
      <div class="controls"><select class="le">${Object.entries(EXP).map(([k, e]) => `<option value="${k}">${e.lbl}</option>`).join('')}</select>
        <label>ε = <input type="number" class="eps" value="0.1" step="0.05" min="0.01"></label></div>
      <div class="btn-row">${[10, 100, 1000, 10000].map(n => `<button class="btn" data-n="${n}">+${n}</button>`).join('')}<button class="btn ghost rs">Làm lại</button></div>
      <div class="cards res"></div>
      <canvas class="chart"></canvas>
      <div class="legend"><span><i style="background:#4f46e5"></i>X̄ₙ</span><span><i style="background:#dc2626"></i>μ</span><span><i style="background:#fde68a"></i>Dải μ ± ε</span></div>
      <div class="sub-title">Kiểm chứng: lặp lại 1000 lần thí nghiệm, mỗi lần gồm n phép thử</div>
      <div class="controls"><label>n = <input type="number" class="vn" value="100" min="1" max="5000"></label><button class="btn ghost vr">Chạy kiểm chứng</button></div>
      <div class="desc vout muted">Bấm “Chạy kiểm chứng” để so sánh tần suất thực nghiệm của biến cố |X̄ₙ − μ| &lt; ε với cận dưới Chebyshev.</div>
      <div class="sub-title">Máy tính bất đẳng thức Chebyshev</div>
      <div class="controls"><label>V(X) = <input type="number" class="cv" value="4" step="0.5"></label><label>ε = <input type="number" class="ce" value="4" step="0.5"></label></div>
      <div class="formula cout"></div>`;
    let means = [], sum = 0;
    const sel = $(el, '.le'), cv = $(el, 'canvas');
    const eps = () => Math.max(1e-3, num($(el, '.eps').value, 0.1));
    const draw = () => {
      const e = EXP[sel.value], n = means.length, ep = eps();
      const xb = n ? means[n - 1] : NaN;
      const bound = n ? Math.max(0, 1 - e.v / (n * ep * ep)) : NaN;
      $(el, '.res').innerHTML = card('n', n) + card('X̄ₙ', n ? fm(xb) : '—') + card('|X̄ₙ − μ|', n ? fm(Math.abs(xb - e.mu)) : '—') +
        card(`Chebyshev: P(|X̄ₙ − μ| < ε) ≥ 1 − ${F('σ²', 'nε²')}`, n ? fm(bound) : '—');
      const step = Math.max(1, Math.floor(n / 800)), pts = [];
      for (let i = 0; i < n; i += step) pts.push([i + 1, means[i]]);
      if (n) pts.push([n, means[n - 1]]);
      const lo = sel.value === 'die' ? 1 : 0, hi = sel.value === 'die' ? 6 : 1, xm = Math.max(10, n);
      Chart.draw(cv, { xmin: 0, xmax: xm, ymin: lo, ymax: hi, xlabel: 'n', ylabel: 'X̄ₙ',
        areas: [], lines: [{ pts: [[0, e.mu + ep], [xm, e.mu + ep]], color: '#f59e0b', width: 1, dash: [3, 3] },
          { pts: [[0, e.mu - ep], [xm, e.mu - ep]], color: '#f59e0b', width: 1, dash: [3, 3] }, { pts, color: '#4f46e5', width: 2 }],
        hlines: [{ y: e.mu, label: 'μ = ' + e.mu }] });
      const V = num($(el, '.cv').value, 4), ce = num($(el, '.ce').value, 4);
      $(el, '.cout').innerHTML = ce > 0 ? `P(|X − E(X)| &lt; ${fm(ce)}) ≥ 1 − ${F(fm(V), fm(ce) + '²')} = <b>${fm(Math.max(0, 1 - V / (ce * ce)))}</b>
        &nbsp;&nbsp; ⇔ &nbsp;&nbsp; P(|X − E(X)| ≥ ${fm(ce)}) ≤ <b>${fm(Math.min(1, V / (ce * ce)))}</b>` : 'Cần ε > 0';
    };
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-n]');
      if (b) {
        const e = EXP[sel.value], k = Math.min(+b.dataset.n, 300000 - means.length);
        for (let i = 0; i < k; i++) { sum += e.gen(); means.push(sum / (means.length + 1)); }
        draw();
      } else if (ev.target.closest('.rs')) { means = []; sum = 0; draw(); }
      else if (ev.target.closest('.vr')) {
        const e = EXP[sel.value], n = Math.max(1, Math.min(5000, Math.floor(num($(el, '.vn').value, 100)))), ep = eps();
        let ok = 0;
        for (let r = 0; r < 1000; r++) { let s = 0; for (let i = 0; i < n; i++) s += e.gen(); if (Math.abs(s / n - e.mu) < ep) ok++; }
        const bound = Math.max(0, 1 - e.v / (n * ep * ep));
        $(el, '.vout').innerHTML = `Với n = ${n}, ε = ${fm(ep)}: tần suất thực nghiệm của |X̄ₙ − μ| &lt; ε là <b>${fm(ok / 1000, 3)}</b>,
          cận dưới Chebyshev là <b>${fm(bound)}</b>. ${ok / 1000 >= bound ? '<span class="ok">✓ Thỏa bất đẳng thức</span> (Chebyshev chỉ là cận dưới, thường khá “thô”).' : ''}`;
      }
    });
    sel.addEventListener('change', () => { means = []; sum = 0; draw(); });
    el.addEventListener('input', e => { if (!e.target.closest('.vn')) draw(); });
    redraws.push(draw);
    draw();
  };

  /* ================= Ch2. Phân phối liên tục ================= */
  S.contDist = (el, opts = {}) => {
    const D = XM.CONT;
    el.innerHTML = `
      <div class="sim-title">📈 Khám phá các phân phối liên tục thông dụng</div>
      <div class="controls"><select class="ds">${Object.entries(D).map(([k, d]) => `<option value="${k}">${d.name}</option>`).join('')}</select>
        <span class="pr controls" style="margin:0"></span></div>
      <div class="controls">
        <label>x₁ = <input type="number" class="x1" step="any"></label>
        <label>x₂ = <input type="number" class="x2" step="any"></label>
        <label>α = <input type="number" class="al" value="0.05" step="0.01" min="0.0001" max="0.9999"></label>
        <label><input type="checkbox" class="cd"> Vẽ hàm phân phối F(x)</label>
      </div>
      <div class="formula fx"></div>
      <div class="cards res"></div>
      <canvas class="chart"></canvas>
      <div class="legend"><span><i style="background:#4f46e5"></i>f(x) hoặc F(x)</span><span><i style="background:#c7d2fe"></i>P(x₁ &lt; X &lt; x₂)</span><span><i style="background:#dc2626"></i>Giá trị tới hạn x<sub>α</sub>: P(X &gt; x<sub>α</sub>) = α</span></div>`;
    const sel = $(el, '.ds'), cv = $(el, 'canvas');
    const setDist = () => {
      const d = D[sel.value];
      $(el, '.pr').innerHTML = d.params.map(p => `<label>${p.l} = <input type="number" class="w60" data-p="${p.k}" value="${p.v}" step="${p.step}"></label>`).join('');
      $(el, '.x1').value = d.def.x1; $(el, '.x2').value = d.def.x2;
      draw();
    };
    const draw = () => {
      const d = D[sel.value], p = {};
      $$(el, '[data-p]').forEach(i => { p[i.dataset.p] = num(i.value, NaN); });
      if (!d.valid(p)) { $(el, '.res').innerHTML = `<div class="warn">${d.err}</div>`; return; }
      let x1 = num($(el, '.x1').value, 0), x2 = num($(el, '.x2').value, 0);
      if (x1 > x2) [x1, x2] = [x2, x1];
      const al = Math.min(0.9999, Math.max(0.0001, num($(el, '.al').value, 0.05)));
      const cdf = x => d.cdf(x, p);
      const P = cdf(x2) - cdf(x1);
      const [qlo, qhi] = d.qr(p);
      const xa = XM.bisect(cdf, 1 - al, qlo, qhi);
      const E = d.mean(p), V = d.vari(p);
      $(el, '.fx').innerHTML = d.fx();
      $(el, '.res').innerHTML = card('E(X)', fm(E)) + card('V(X)', fm(V)) + card('σ(X)', fm(Math.sqrt(V))) +
        card(`P(${fm(x1)} &lt; X &lt; ${fm(x2)})`, fm(P, 5)) + card(`x<sub>α</sub> với α = ${fm(al)}`, fm(xa, 4));
      const [xmin, xmax] = d.range(p), N = 500, pts = [];
      const showCdf = $(el, '.cd').checked, fn = showCdf ? cdf : (x => d.pdf(x, p));
      for (let i = 0; i <= N; i++) { const x = xmin + (xmax - xmin) * i / N; pts.push([x, fn(x)]); }
      let ymax;
      if (showCdf) ymax = 1.08;
      else {
        const cut = xmin + 0.02 * (xmax - xmin);
        ymax = Math.max(...pts.filter(q => q[0] >= cut && isFinite(q[1])).map(q => q[1])) * 1.12;
      }
      const cfg = { xmin, xmax, ymin: 0, ymax, xlabel: 'x', ylabel: showCdf ? 'F(x)' : 'f(x)', lines: [{ pts, color: '#4f46e5', width: 2.2 }], areas: [], vlines: [], points: [] };
      const a = Math.max(x1, xmin), b = Math.min(x2, xmax);
      if (!showCdf && b > a) {
        const ar = []; for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200; ar.push([x, d.pdf(x, p)]); }
        cfg.areas.push({ pts: ar, color: 'rgba(129,140,248,.35)' });
      }
      if (showCdf) {
        [x1, x2].forEach(x => { if (x >= xmin && x <= xmax) cfg.points.push({ x, y: cdf(x), color: '#f59e0b', r: 4.5 }); });
        cfg.hlines = [{ y: 1, color: '#94a3b8', dash: [3, 3] }];
      }
      if (xa >= xmin && xa <= xmax) cfg.vlines.push({ x: xa, label: 'xα = ' + fm(xa, 3) });
      Chart.draw(cv, cfg);
    };
    sel.addEventListener('change', setDist);
    el.addEventListener('input', e => { if (e.target !== sel) draw(); });
    redraws.push(draw);
    if (opts.dist) sel.value = opts.dist;
    setDist();
  };

  /* ================= Ch2. Phân phối rời rạc ================= */
  S.discDist = el => {
    const D = XM.DISC;
    el.innerHTML = `
      <div class="sim-title">📊 Khám phá các phân phối rời rạc thông dụng</div>
      <div class="controls"><select class="ds">${Object.entries(D).map(([k, d]) => `<option value="${k}">${d.name}</option>`).join('')}</select>
        <span class="pr controls" style="margin:0"></span></div>
      <div class="controls">
        <label>k₁ = <input type="number" class="k1" step="1"></label>
        <label>k₂ = <input type="number" class="k2" step="1"></label>
        <label><input type="checkbox" class="ap"> <span class="apl"></span></label>
      </div>
      <div class="formula fx"></div>
      <div class="cards res"></div>
      <canvas class="chart"></canvas>
      <div class="legend"><span><i style="background:${C_PRI}"></i>P(X = k)</span><span><i style="background:${C_HI}"></i>k₁ ≤ k ≤ k₂</span><span class="apleg"><i style="background:#dc2626"></i>Xấp xỉ</span></div>`;
    const sel = $(el, '.ds'), cv = $(el, 'canvas');
    const setDist = () => {
      const d = D[sel.value];
      $(el, '.pr').innerHTML = d.params.map(p => `<label>${p.l} = <input type="number" class="w60" data-p="${p.k}" value="${p.v}" step="${p.step}"></label>`).join('');
      $(el, '.k1').value = d.def.k1; $(el, '.k2').value = d.def.k2;
      $(el, '.apl').textContent = d.approx.lbl;
      draw();
    };
    const draw = () => {
      const d = D[sel.value], p = {};
      $$(el, '[data-p]').forEach(i => { p[i.dataset.p] = num(i.value, NaN); });
      if (!d.valid(p)) { $(el, '.res').innerHTML = `<div class="warn">${d.err}</div>`; return; }
      let k1 = Math.floor(num($(el, '.k1').value, 0)), k2 = Math.floor(num($(el, '.k2').value, 0));
      if (k1 > k2) [k1, k2] = [k2, k1];
      const [lo, hi] = d.kr(p);
      const pm = []; for (let k = lo; k <= hi; k++) pm.push(d.pmf(k, p));
      let P = 0; for (let k = Math.max(lo, k1); k <= Math.min(hi, k2); k++) P += pm[k - lo];
      if (sel.value === 'poisson' && k2 > hi) { P = 0; for (let k = Math.max(0, k1); k <= k2 && k <= 5000; k++) P += d.pmf(k, p); }
      const pmax = Math.max(...pm);
      const mods = pm.map((v, i) => [v, i + lo]).filter(([v]) => Math.abs(v - pmax) < 1e-12 * Math.max(1, pmax) || v === pmax).map(([, k]) => k);
      const E = d.mean(p), V = d.vari(p);
      $(el, '.fx').innerHTML = d.fx();
      $(el, '.res').innerHTML = card('E(X)', fm(E)) + card('V(X)', fm(V)) + card('σ(X)', fm(Math.sqrt(V))) + card('Mod(X)', mods.join('; ')) +
        card(k1 === k2 ? `P(X = ${k1})` : `P(${k1} ≤ X ≤ ${k2})`, fm(P, 5));
      const showAp = $(el, '.ap').checked;
      $(el, '.apleg').style.display = showAp ? '' : 'none';
      const cfg = { xmin: lo - 0.6, xmax: hi + 0.6, ymin: 0, ymax: pmax * 1.15, intX: true, xlabel: 'k', ylabel: 'P(X = k)',
        bars: pm.map((y, i) => ({ x: i + lo, y, color: i + lo >= k1 && i + lo <= k2 ? C_HI : C_PRI })), points: [], lines: [] };
      if (showAp) {
        const ap = []; for (let k = lo; k <= hi; k++) ap.push([k, d.approx.pmf(k, p)]);
        cfg.lines.push({ pts: ap, color: '#dc2626', width: 1.2, dash: [4, 3] });
        ap.forEach(([x, y]) => cfg.points.push({ x, y, color: '#dc2626', r: 3 }));
        cfg.ymax = Math.max(cfg.ymax, Math.max(...ap.map(q => q[1])) * 1.15);
      }
      Chart.draw(cv, cfg);
    };
    sel.addEventListener('change', setDist);
    el.addEventListener('input', e => { if (e.target !== sel) draw(); });
    el.addEventListener('change', e => { if (e.target.classList.contains('ap')) draw(); });
    redraws.push(draw);
    setDist();
  };

  return {
    redraws,
    render(name, el, opts) {
      if (!S[name]) { el.textContent = 'Không tìm thấy mô phỏng: ' + name; return; }
      S[name](el, opts);
    },
  };
})();
