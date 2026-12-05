'use strict';

/* Vẽ đồ thị đơn giản bằng canvas */
const Chart = (() => {
  function setup(cv) {
    const dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect();
    const w = Math.max(200, r.width), h = Math.max(140, r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function niceNum(range, round) {
    const exp = Math.floor(Math.log10(range));
    const f = range / Math.pow(10, exp);
    let nf;
    if (round) nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
    else nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
    return nf * Math.pow(10, exp);
  }
  function ticks(min, max, n = 6) {
    if (!(max > min)) return [min];
    const step = niceNum(niceNum(max - min, false) / (n - 1), true);
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  const fmtTick = v => (Math.abs(v) < 1e-10 ? '0' : String(parseFloat(v.toPrecision(4))));

  /*
   cfg: { xmin, xmax, ymin, ymax, intX, xlabel, ylabel,
          areas:[{pts,color}], bars:[{x,y,color}], barW,
          lines:[{pts,color,width,dash}], hlines:[{y,color,dash,label}], vlines:[{x,color,dash,label}],
          points:[{x,y,color,r,hollow}] }
  */
  function draw(cv, cfg) {
    const { ctx, w, h } = setup(cv);
    const pad = { l: 50, r: 16, t: 16, b: 30 };
    const xmin = cfg.xmin, xmax = cfg.xmax > cfg.xmin ? cfg.xmax : cfg.xmin + 1;
    const ymin = cfg.ymin || 0;
    const ymax = cfg.ymax > ymin ? cfg.ymax : ymin + 1;
    const X = x => pad.l + (x - xmin) / (xmax - xmin) * (w - pad.l - pad.r);
    const Y = y => h - pad.b - (y - ymin) / (ymax - ymin) * (h - pad.t - pad.b);

    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.lineWidth = 1;
    // lưới & nhãn trục
    ticks(ymin, ymax, 5).forEach(v => {
      const y = Y(v);
      ctx.strokeStyle = '#eef2f7'; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(fmtTick(v), pad.l - 6, y);
    });
    let xt = ticks(xmin, xmax, Math.max(4, Math.floor((w - pad.l) / 70)));
    if (cfg.intX) {
      xt = xt.filter(Number.isInteger);
      if (!xt.length) xt = [Math.round((xmin + xmax) / 2)];
    }
    xt.forEach(v => {
      const x = X(v);
      ctx.strokeStyle = '#f3f5f9'; ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, h - pad.b); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(fmtTick(v), x, h - pad.b + 6);
    });

    ctx.save();
    ctx.beginPath(); ctx.rect(pad.l, pad.t - 2, w - pad.l - pad.r, h - pad.t - pad.b + 2); ctx.clip();

    (cfg.areas || []).forEach(a => {
      if (!a.pts.length) return;
      const cap = v => (isFinite(v) ? Math.min(v, ymax * 3) : ymax * 3);
      ctx.beginPath();
      ctx.moveTo(X(a.pts[0][0]), Y(0));
      a.pts.forEach(([x, y]) => ctx.lineTo(X(x), Y(cap(y))));
      ctx.lineTo(X(a.pts[a.pts.length - 1][0]), Y(0));
      ctx.closePath(); ctx.fillStyle = a.color; ctx.fill();
    });

    const bw = cfg.barW || 0.7;
    (cfg.bars || []).forEach(b => {
      const x0 = X(b.x - bw / 2), x1 = X(b.x + bw / 2);
      const y0 = Y(Math.max(ymin, 0)), y1 = Y(b.y);
      ctx.fillStyle = b.color || '#818cf8';
      ctx.fillRect(x0, y1, Math.max(1, x1 - x0), y0 - y1);
    });

    (cfg.lines || []).forEach(l => {
      ctx.beginPath();
      ctx.strokeStyle = l.color || '#4f46e5'; ctx.lineWidth = l.width || 2; ctx.setLineDash(l.dash || []);
      let pen = false;
      l.pts.forEach(([x, y]) => {
        if (!isFinite(y)) { pen = false; return; }
        const yy = Math.max(-1e5, Math.min(1e5, Y(y)));
        if (pen) ctx.lineTo(X(x), yy); else ctx.moveTo(X(x), yy);
        pen = true;
      });
      ctx.stroke(); ctx.setLineDash([]);
    });

    (cfg.hlines || []).forEach(l => {
      ctx.beginPath(); ctx.strokeStyle = l.color || '#dc2626'; ctx.lineWidth = l.width || 1.5; ctx.setLineDash(l.dash || [6, 4]);
      ctx.moveTo(pad.l, Y(l.y)); ctx.lineTo(w - pad.r, Y(l.y)); ctx.stroke(); ctx.setLineDash([]);
      if (l.label) { ctx.fillStyle = l.color || '#dc2626'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(l.label, w - pad.r - 4, Y(l.y) - 3); }
    });
    (cfg.vlines || []).forEach(l => {
      ctx.beginPath(); ctx.strokeStyle = l.color || '#dc2626'; ctx.lineWidth = l.width || 1.5; ctx.setLineDash(l.dash || [6, 4]);
      ctx.moveTo(X(l.x), pad.t); ctx.lineTo(X(l.x), h - pad.b); ctx.stroke(); ctx.setLineDash([]);
      if (l.label) { ctx.fillStyle = l.color || '#dc2626'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(l.label, X(l.x) + 4, pad.t + 2); }
    });

    (cfg.points || []).forEach(p => {
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r || 3.5, 0, Math.PI * 2);
      if (p.hollow) { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = p.color || '#4f46e5'; ctx.lineWidth = 1.6; ctx.stroke(); }
      else { ctx.fillStyle = p.color || '#4f46e5'; ctx.fill(); }
    });
    ctx.restore();

    // trục
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    if (cfg.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(cfg.xlabel, w - pad.r, h - pad.b - 4); }
    if (cfg.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(cfg.ylabel, pad.l + 6, 2); }
    return { X, Y, ctx, w, h, pad };
  }

  return { setup, draw, ticks };
})();
