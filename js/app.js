'use strict';

(() => {
  const side = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const label = L => (L.num ? `${L.num}. ${L.title}` : L.title);

  function buildNav() {
    let html = `<a class="nav-link" href="#home" data-id="home">🏠 Trang chủ</a>`;
    Object.entries(CHAPTERS).forEach(([ch, name]) => {
      html += `<div class="nav-ch">Chương ${ch}. ${name}</div>`;
      LESSONS.filter(L => L.ch == ch).forEach(L => {
        html += `<a class="nav-link${L.bt ? ' bt' : ''}" href="#${L.id}" data-id="${L.id}">${L.bt ? '✍️ ' : ''}${label(L)}</a>`;
      });
    });
    side.innerHTML = html;
  }

  function renderHome() {
    main.innerHTML = `
      <div class="hero">
        <h1>Xác suất thống kê – học qua mô phỏng</h1>
        <p>Lý thuyết tóm tắt, mô phỏng tương tác và bài tập có lời giải cho Chương 1 và Chương 2.
        Hãy tự giải bài tập trước, sau đó bấm <b>“Xem đáp án”</b> để đối chiếu.</p>
      </div>
      ${Object.entries(CHAPTERS).map(([ch, name]) => `
        <section class="section">
          <h2>Chương ${ch}. ${name}</h2>
          <div class="lesson-grid">
            ${LESSONS.filter(L => L.ch == ch).map(L => `
              <a class="lesson-card" href="#${L.id}">
                <b>${L.bt ? '✍️ ' : ''}${label(L)}</b>
                <small>${L.subs ? L.subs.length + ' mục · ' : ''}${L.sims ? L.sims.length + ' mô phỏng · ' : ''}${L.ex.length} bài tập</small>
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
      ${L.subs ? `<div class="chip-row">${L.subs.map(s => `<span class="chip">${s}</span>`).join('')}</div>` : '<div style="height:14px"></div>'}
      ${L.theory ? `<section class="section theory"><h2>📘 Lý thuyết</h2>${L.theory}</section>` : ''}
      ${L.sims && L.sims.length ? `<section class="section"><h2>🧪 Mô phỏng tương tác</h2>${L.sims.map(s => `<div class="sim" data-sim="${s}"></div>`).join('')}</section>` : ''}
      <section class="section">
        <h2>✍️ Bài tập (${L.ex.length})</h2>
        <p class="muted">Tự giải trước, sau đó bấm “Xem đáp án” để xem lời giải chi tiết.</p>
        ${L.ex.map((e, k) => `
          <div class="ex">
            <div class="ex-q"><b class="num">Bài ${k + 1}.</b> ${e.q}</div>
            <button class="btn ghost sm ans-btn">👁 Xem đáp án</button>
            <div class="answer"><div class="ans-h">Lời giải</div>${e.a}</div>
          </div>`).join('')}
      </section>
      <div class="pager">
        ${prev ? `<a class="btn ghost" href="#${prev.id}">← ${label(prev)}</a>` : '<span></span>'}
        ${next ? `<a class="btn ghost" href="#${next.id}">${label(next)} →</a>` : '<span></span>'}
      </div>`;
    main.querySelectorAll('[data-sim]').forEach(d => Sims.render(d.dataset.sim, d));
  }

  function route() {
    const id = location.hash.slice(1) || 'home';
    Sims.redraws.length = 0;
    const L = LESSONS.find(x => x.id === id);
    if (L) renderLesson(L); else renderHome();
    side.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.id === (L ? L.id : 'home')));
    document.body.classList.remove('nav-open');
    window.scrollTo(0, 0);
  }

  main.addEventListener('click', e => {
    const b = e.target.closest('.ans-btn');
    if (!b) return;
    const ans = b.nextElementSibling;
    const show = ans.classList.toggle('show');
    b.textContent = show ? '🙈 Ẩn đáp án' : '👁 Xem đáp án';
  });
  document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => Sims.redraws.forEach(f => f()), 120); });
  window.addEventListener('hashchange', route);

  buildNav();
  route();
})();
