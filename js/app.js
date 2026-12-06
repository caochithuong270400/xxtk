'use strict';

(() => {
  const side = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const label = L => (L.num ? `${L.num}. ${L.title}` : L.title);

  /* Đáp án đã "đào" (đã mở) — lưu lại giữa các lần truy cập */
  const KEY = 'xstk-dug';
  let dug;
  try { dug = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { dug = new Set(); }
  const saveDug = () => { try { localStorage.setItem(KEY, JSON.stringify([...dug])); } catch { /* bỏ qua */ } };
  const dugCount = L => L.ex.filter((_, k) => dug.has(`${L.id}:${k}`)).length;
  let bannerCtl = null;

  function buildNav() {
    let html = `<a class="nav-link" href="#home" data-id="home">🏠 Trang chủ</a>`;
    Object.entries(CHAPTERS).forEach(([ch, name]) => {
      html += `<div class="nav-ch">Chương ${ch}. ${name}</div>`;
      LESSONS.filter(L => L.ch == ch).forEach(L => {
        html += `<a class="nav-link${L.bt ? ' bt' : ''}" href="#${L.id}" data-id="${L.id}">${L.bt ? '✍️ ' : ''}${label(L)} <small class="nav-gem"></small></a>`;
      });
    });
    side.innerHTML = html;
    updateNavGems();
  }
  function updateNavGems() {
    side.querySelectorAll('.nav-link[data-id]').forEach(a => {
      const L = LESSONS.find(x => x.id === a.dataset.id);
      const g = a.querySelector('.nav-gem');
      if (!L || !g) return;
      const n = dugCount(L);
      g.textContent = n ? (n === L.ex.length ? '💎' : `${n}/${L.ex.length}`) : '';
    });
  }

  function renderHome() {
    const total = LESSONS.reduce((a, L) => a + L.ex.length, 0);
    const done = LESSONS.reduce((a, L) => a + dugCount(L), 0);
    const roleNote = ['Thợ mỏ – đào đáp án', 'Chiến binh – chinh phục bài khó', 'Thám hiểm – khám phá mô phỏng', 'Kiến chúa – trùm bài tập chương'];
    main.innerHTML = `
      <div class="hero">
        <h1>Xác suất thống kê – học qua mô phỏng</h1>
        <p>Lý thuyết tóm tắt, mô phỏng tương tác và bài tập có lời giải cho Chương 1 và Chương 2.
        Hãy tự giải bài tập trước, sau đó bấm <b>“Xem đáp án”</b> để kiến thợ mỏ đào lời giải lên cho bạn!</p>
        <div class="hero-ants">
          ${Ant.ROLES.map((r, i) => `<figure>${Ant.sprite('role', i, 92, 'bob')}<figcaption>${roleNote[i]}</figcaption></figure>`).join('')}
        </div>
        <p style="margin-top:12px">💎 Bạn đã đào được <b>${done}</b>/${total} đáp án.</p>
      </div>
      ${Object.entries(CHAPTERS).map(([ch, name]) => `
        <section class="section">
          <h2 class="sec-ant">${Ant.sprite('role', ch == 1 ? 0 : 2, 44, 'bob')} Chương ${ch}. ${name}</h2>
          <div class="lesson-grid">
            ${LESSONS.filter(L => L.ch == ch).map(L => `
              <a class="lesson-card" href="#${L.id}">
                <b>${L.bt ? '✍️ ' : ''}${label(L)}</b>
                <small>${L.subs ? L.subs.length + ' mục · ' : ''}${L.sims ? L.sims.length + ' mô phỏng · ' : ''}${L.ex.length} bài tập · 💎 ${dugCount(L)}/${L.ex.length}</small>
              </a>`).join('')}
          </div>
        </section>`).join('')}`;
  }

  function renderLesson(L) {
    const i = LESSONS.indexOf(L);
    const prev = LESSONS[i - 1], next = LESSONS[i + 1];
    main.innerHTML = `
      <div class="crumb">Chương ${L.ch}. ${CHAPTERS[L.ch]}</div>
      <h1>${label(L)}</h1>
      ${L.subs ? `<div class="chip-row">${L.subs.map(s => `<span class="chip">${s}</span>`).join('')}</div>` : '<div style="height:10px"></div>'}
      ${L.bt ? `<div class="bt-head">${Ant.sprite('role', 3, 84, 'bob')}<div><b>Thử thách của Kiến chúa!</b><br>
        <span class="muted">Bài tập tổng hợp của chương ${L.ch}. Hãy tự giải hết trước khi đào đáp án nhé.</span></div></div>` : ''}
      <div class="banner-host"></div>
      ${L.theory ? `<section class="section theory"><h2>📘 Lý thuyết</h2>${L.theory}</section>` : ''}
      ${L.sims && L.sims.length ? `<section class="section"><h2>🧪 Mô phỏng tương tác</h2>${L.sims.map(s => `<div class="sim" data-sim="${s}"></div>`).join('')}</section>` : ''}
      <section class="section">
        <h2>✍️ Bài tập (${L.ex.length})</h2>
        <p class="muted">Tự giải trước, sau đó bấm “Xem đáp án” — kiến thợ mỏ sẽ đào lời giải lên cho bạn.</p>
        ${L.ex.map((e, k) => `
          <div class="ex" data-k="${k}">
            <div class="ex-q"><b class="num">Bài ${k + 1}.</b> ${e.q}</div>
            <button class="btn ghost sm ans-btn">${dug.has(`${L.id}:${k}`) ? '💎' : '⛏️'} Xem đáp án</button>
            <div class="answer"><div class="ans-h">Lời giải</div>${e.a}</div>
          </div>`).join('')}
      </section>
      <div class="pager">
        ${prev ? `<a class="btn ghost" href="#${prev.id}">← ${label(prev)}</a>` : '<span></span>'}
        ${next ? `<a class="btn ghost" href="#${next.id}">${label(next)} →</a>` : '<span></span>'}
      </div>`;

    bannerCtl = Ant.banner(main.querySelector('.banner-host'), { tips: ANT_TIPS[L.id], symbols: ANT_SYMBOLS[L.ch] });
    bannerCtl.setGems(dugCount(L), L.ex.length);

    // Avatar kiến bên cạnh các ô mẹo / ghi chú trong lý thuyết
    main.querySelectorAll('.theory .note').forEach((n, k) => {
      n.classList.add('with-ant');
      n.innerHTML = `${Ant.sprite('role', k % 2 ? 2 : 1, 54, 'bob')}<div>${n.innerHTML}</div>`;
    });
    main.querySelectorAll('.perm-anim').forEach(d => Ant.permShelf(d, { n: +d.dataset.n || 5 }));
    main.querySelectorAll('[data-sim]').forEach(d => Sims.render(d.dataset.sim, d));
  }

  function route() {
    const id = location.hash.slice(1) || 'home';
    Sims.redraws.length = 0;
    bannerCtl = null;
    const L = LESSONS.find(x => x.id === id);
    if (L) renderLesson(L); else renderHome();
    side.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.id === (L ? L.id : 'home')));
    document.body.classList.remove('nav-open');
    window.scrollTo(0, 0);
  }

  main.addEventListener('click', async e => {
    const b = e.target.closest('.ans-btn');
    if (!b || b.disabled) return;
    const ans = b.nextElementSibling;
    if (ans.classList.contains('show')) {
      ans.classList.remove('show');
      b.textContent = '💎 Xem đáp án';
      return;
    }
    b.disabled = true;
    b.textContent = '⛏️ Đang đào…';
    await Ant.digReveal(b);
    ans.classList.add('show');
    b.disabled = false;
    b.textContent = '🙈 Ẩn đáp án';
    const L = LESSONS.find(x => x.id === location.hash.slice(1));
    if (L) {
      dug.add(`${L.id}:${b.closest('.ex').dataset.k}`);
      saveDug();
      if (bannerCtl) bannerCtl.setGems(dugCount(L), L.ex.length);
      updateNavGems();
    }
  });
  document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => Sims.redraws.forEach(f => f()), 120); });
  window.addEventListener('hashchange', route);

  buildNav();
  route();
})();
