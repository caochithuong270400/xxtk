'use strict';

/* ===== Ký hiệu toán học dạng HTML (dùng chung cho nội dung và mô phỏng) ===== */
const F = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const SS = (sup, sub) => `<span class="ss"><sup>${sup}</sup><sub>${sub}</sub></span>`;
const Cn = (n, k) => `C${SS(k, n)}`;
const An = (n, k) => `A${SS(k, n)}`;
const AR = (n, k) => `<span class="ol">A</span>${SS(k, n)}`;
const OL = s => `<span class="ol">${s}</span>`;
const INT = (a, b) => `<span class="int"><span class="op">∫</span>${SS(b, a)}</span>`;
const SQRT = s => `√<span class="ol">${s}</span>`;

/* ===== Thư viện toán ===== */
const XM = (() => {
  const LZ = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

  function lnGamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lnGamma(1 - z);
    z -= 1;
    let x = LZ[0];
    for (let i = 1; i < 9; i++) x += LZ[i] / (z + i);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  const lnC = (n, k) => lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1);
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let r = 1;
    for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r) === r || r > 1e15 ? r : Math.round(r);
  }

  /* BigInt: số chính xác cho quy tắc đếm */
  function factBig(n) { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; }
  function ABig(n, k) { if (k > n) return 0n; let r = 1n; for (let i = 0; i < k; i++) r *= BigInt(n - i); return r; }
  function CBig(n, k) {
    if (k < 0 || k > n) return 0n;
    k = Math.min(k, n - k);
    let r = 1n;
    for (let i = 1; i <= k; i++) r = r * BigInt(n - k + i) / BigInt(i);
    return r;
  }
  const fmtBig = b => b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  function erf(x) {
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  const normCdf = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const normPdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

  /* Hàm Gamma không đầy đủ chính quy P(a, x) */
  function gammaP(a, x) {
    if (x <= 0) return 0;
    const gln = lnGamma(a);
    if (x < a + 1) {
      let ap = a, sum = 1 / a, del = sum;
      for (let n = 0; n < 1000; n++) {
        ap++; del *= x / ap; sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
      }
      return Math.min(1, sum * Math.exp(-x + a * Math.log(x) - gln));
    }
    const FP = 1e-300;
    let b = x + 1 - a, c = 1 / FP, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < FP) d = FP;
      c = b + an / c; if (Math.abs(c) < FP) c = FP;
      d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-14) break;
    }
    return Math.max(0, 1 - Math.exp(-x + a * Math.log(x) - gln) * h);
  }

  /* Hàm Beta không đầy đủ chính quy I_x(a, b) */
  function betacf(a, b, x) {
    const FP = 1e-300, qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FP) d = FP;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 500; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP;
      c = 1 + aa / c; if (Math.abs(c) < FP) c = FP;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP;
      c = 1 + aa / c; if (Math.abs(c) < FP) c = FP;
      d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-14) break;
    }
    return h;
  }
  function betai(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }

  function bisect(f, target, lo, hi) {
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (f(mid) < target) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* Xác suất rời rạc */
  function binomPmf(k, n, p) {
    if (k < 0 || k > n) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(lnC(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function poissonPmf(k, lam) {
    if (k < 0) return 0;
    if (lam <= 0) return k === 0 ? 1 : 0;
    return Math.exp(-lam + k * Math.log(lam) - lnGamma(k + 1));
  }
  function hyperPmf(k, N, M, n) {
    if (k < Math.max(0, n - (N - M)) || k > Math.min(n, M)) return 0;
    return Math.exp(lnC(M, k) + lnC(N - M, n - k) - lnC(N, n));
  }

  function fmt(x, d = 4) {
    if (x === Infinity) return '∞';
    if (typeof x !== 'number' || !isFinite(x)) return '—';
    if (x !== 0 && Math.abs(x) < Math.pow(10, -d)) return x.toExponential(2);
    return String(parseFloat(x.toFixed(d)));
  }

  /* ===== Phân phối liên tục ===== */
  const CONT = {
    uniform: {
      name: 'Phân phối đều U(a, b)',
      params: [{ k: 'a', l: 'a', v: 0, step: 1 }, { k: 'b', l: 'b', v: 10, step: 1 }],
      valid: p => p.b > p.a, err: 'Cần a < b',
      fx: () => `f(x) = ${F(1, 'b − a')} nếu a ≤ x ≤ b; &nbsp; f(x) = 0 nếu ngược lại`,
      range: p => { const d = p.b - p.a; return [p.a - 0.25 * d, p.b + 0.25 * d]; },
      pdf: (x, p) => (x >= p.a && x <= p.b ? 1 / (p.b - p.a) : 0),
      cdf: (x, p) => (x <= p.a ? 0 : x >= p.b ? 1 : (x - p.a) / (p.b - p.a)),
      mean: p => (p.a + p.b) / 2, vari: p => (p.b - p.a) ** 2 / 12,
      qr: p => [p.a, p.b], def: { x1: 3, x2: 10 },
    },
    exp: {
      name: 'Phân phối mũ E(λ)',
      params: [{ k: 'lam', l: 'λ', v: 0.5, step: 0.1 }],
      valid: p => p.lam > 0, err: 'Cần λ > 0',
      fx: () => `f(x) = λe<sup>−λx</sup> (x ≥ 0); &nbsp; F(x) = 1 − e<sup>−λx</sup>`,
      range: p => [-0.3 / p.lam, 7 / p.lam],
      pdf: (x, p) => (x < 0 ? 0 : p.lam * Math.exp(-p.lam * x)),
      cdf: (x, p) => (x <= 0 ? 0 : 1 - Math.exp(-p.lam * x)),
      mean: p => 1 / p.lam, vari: p => 1 / p.lam ** 2,
      qr: p => [0, 80 / p.lam], def: { x1: 1, x2: 3 },
    },
    normal: {
      name: 'Phân phối chuẩn N(μ, σ²)',
      params: [{ k: 'mu', l: 'μ', v: 165, step: 1 }, { k: 'sigma', l: 'σ', v: 6, step: 0.5 }],
      valid: p => p.sigma > 0, err: 'Cần σ > 0',
      fx: () => `f(x) = ${F(1, 'σ' + SQRT('2π'))} e<sup>−(x−μ)²/(2σ²)</sup>; &nbsp; P(x₁ < X < x₂) = Φ(${F('x₂ − μ', 'σ')}) − Φ(${F('x₁ − μ', 'σ')})`,
      range: p => [p.mu - 4 * p.sigma, p.mu + 4 * p.sigma],
      pdf: (x, p) => normPdf((x - p.mu) / p.sigma) / p.sigma,
      cdf: (x, p) => normCdf((x - p.mu) / p.sigma),
      mean: p => p.mu, vari: p => p.sigma ** 2,
      qr: p => [p.mu - 12 * p.sigma, p.mu + 12 * p.sigma], def: { x1: 160, x2: 175 },
    },
    chi2: {
      name: 'Phân phối Khi bình phương χ²(n)',
      params: [{ k: 'n', l: 'Bậc tự do n', v: 10, step: 1 }],
      valid: p => p.n > 0, err: 'Cần n > 0',
      fx: () => `χ² = Z₁² + Z₂² + … + Zₙ², &nbsp; Zᵢ ~ N(0,1) độc lập; &nbsp; E = n, V = 2n`,
      range: p => [0, Math.max(8, p.n + 5 * Math.sqrt(2 * p.n))],
      pdf: (x, p) => (x <= 0 ? 0 : Math.exp((p.n / 2 - 1) * Math.log(x) - x / 2 - (p.n / 2) * Math.LN2 - lnGamma(p.n / 2))),
      cdf: (x, p) => (x <= 0 ? 0 : gammaP(p.n / 2, x / 2)),
      mean: p => p.n, vari: p => 2 * p.n,
      qr: p => [0, p.n + 60 * Math.sqrt(2 * p.n) + 60], def: { x1: 0, x2: 18.307 },
    },
    t: {
      name: 'Phân phối Student T(n)',
      params: [{ k: 'n', l: 'Bậc tự do n', v: 15, step: 1 }],
      valid: p => p.n > 0, err: 'Cần n > 0',
      fx: () => `T = ${F('Z', SQRT('V/n'))}, &nbsp; Z ~ N(0,1), V ~ χ²(n) độc lập; &nbsp; E = 0, V(T) = ${F('n', 'n − 2')}`,
      range: () => [-5, 5],
      pdf: (x, p) => Math.exp(lnGamma((p.n + 1) / 2) - lnGamma(p.n / 2) - 0.5 * Math.log(p.n * Math.PI) - (p.n + 1) / 2 * Math.log(1 + x * x / p.n)),
      cdf: (x, p) => { const pp = 0.5 * betai(p.n / 2, 0.5, p.n / (p.n + x * x)); return x >= 0 ? 1 - pp : pp; },
      mean: p => (p.n > 1 ? 0 : NaN), vari: p => (p.n > 2 ? p.n / (p.n - 2) : p.n > 1 ? Infinity : NaN),
      qr: () => [-1e4, 1e4], def: { x1: -2.131, x2: 2.131 },
    },
    f: {
      name: 'Phân phối Fisher F(n₁, n₂)',
      params: [{ k: 'n1', l: 'n₁', v: 5, step: 1 }, { k: 'n2', l: 'n₂', v: 10, step: 1 }],
      valid: p => p.n1 > 0 && p.n2 > 0, err: 'Cần n₁, n₂ > 0',
      fx: () => `F = ${F('U / n₁', 'V / n₂')}, &nbsp; U ~ χ²(n₁), V ~ χ²(n₂) độc lập; &nbsp; E(F) = ${F('n₂', 'n₂ − 2')}`,
      range: () => [0, 5],
      pdf: (x, p) => {
        if (x <= 0) return 0;
        const a = p.n1, b = p.n2;
        return Math.exp(0.5 * (a * Math.log(a * x) + b * Math.log(b) - (a + b) * Math.log(a * x + b)) - Math.log(x)
          - (lnGamma(a / 2) + lnGamma(b / 2) - lnGamma((a + b) / 2)));
      },
      cdf: (x, p) => (x <= 0 ? 0 : betai(p.n1 / 2, p.n2 / 2, p.n1 * x / (p.n1 * x + p.n2))),
      mean: p => (p.n2 > 2 ? p.n2 / (p.n2 - 2) : NaN),
      vari: p => (p.n2 > 4 ? 2 * p.n2 ** 2 * (p.n1 + p.n2 - 2) / (p.n1 * (p.n2 - 2) ** 2 * (p.n2 - 4)) : NaN),
      qr: () => [0, 1e4], def: { x1: 0, x2: 3.33 },
    },
  };

  /* ===== Phân phối rời rạc ===== */
  const isInt = v => Number.isInteger(v);
  const DISC = {
    binom: {
      name: 'Nhị thức B(n, p)',
      params: [{ k: 'n', l: 'n', v: 20, step: 1 }, { k: 'p', l: 'p', v: 0.05, step: 0.01 }],
      valid: p => isInt(p.n) && p.n >= 1 && p.n <= 1000 && p.p >= 0 && p.p <= 1, err: 'Cần n nguyên (1…1000), 0 ≤ p ≤ 1',
      fx: () => `P(X = k) = ${Cn('n', 'k')} p<sup>k</sup> q<sup>n−k</sup>, &nbsp; q = 1 − p; &nbsp; E = np, V = npq`,
      kr: p => [0, p.n],
      pmf: (k, p) => binomPmf(k, p.n, p.p),
      mean: p => p.n * p.p, vari: p => p.n * p.p * (1 - p.p),
      approx: { lbl: 'So sánh với xấp xỉ Poisson λ = np', pmf: (k, p) => poissonPmf(k, p.n * p.p) },
      def: { k1: 0, k2: 1 },
    },
    poisson: {
      name: 'Poisson P(λ)',
      params: [{ k: 'lam', l: 'λ', v: 3, step: 0.5 }],
      valid: p => p.lam > 0 && p.lam <= 500, err: 'Cần 0 < λ ≤ 500',
      fx: () => `P(X = k) = ${F('e<sup>−λ</sup> λ<sup>k</sup>', 'k!')}, &nbsp; k = 0, 1, 2, … ; &nbsp; E = V = λ`,
      kr: p => [0, Math.ceil(p.lam + 6 * Math.sqrt(p.lam) + 4)],
      pmf: (k, p) => poissonPmf(k, p.lam),
      mean: p => p.lam, vari: p => p.lam,
      approx: { lbl: 'So sánh với xấp xỉ chuẩn N(λ, λ)', pmf: (k, p) => normPdf((k - p.lam) / Math.sqrt(p.lam)) / Math.sqrt(p.lam) },
      def: { k1: 2, k2: 20 },
    },
    hyper: {
      name: 'Siêu bội H(N, M, n)',
      params: [{ k: 'N', l: 'N (tổng)', v: 20, step: 1 }, { k: 'M', l: 'M (phần tử loại A)', v: 5, step: 1 }, { k: 'n', l: 'n (số lấy ra)', v: 4, step: 1 }],
      valid: p => [p.N, p.M, p.n].every(isInt) && p.N >= 1 && p.N <= 2000 && p.M >= 0 && p.M <= p.N && p.n >= 1 && p.n <= p.N,
      err: 'Cần N, M, n nguyên; 0 ≤ M ≤ N; 1 ≤ n ≤ N',
      fx: () => `P(X = k) = ${F(Cn('M', 'k') + '·' + Cn('N−M', 'n−k'), Cn('N', 'n'))}; &nbsp; E = np, V = npq${F('N − n', 'N − 1')}, &nbsp; p = ${F('M', 'N')}`,
      kr: p => [0, p.n],
      pmf: (k, p) => hyperPmf(k, p.N, p.M, p.n),
      mean: p => p.n * p.M / p.N,
      vari: p => (p.N > 1 ? p.n * (p.M / p.N) * (1 - p.M / p.N) * (p.N - p.n) / (p.N - 1) : 0),
      approx: { lbl: 'So sánh với xấp xỉ nhị thức B(n, M/N)', pmf: (k, p) => binomPmf(k, p.n, p.M / p.N) },
      def: { k1: 1, k2: 1 },
    },
  };

  return { lnGamma, lnC, comb, factBig, ABig, CBig, fmtBig, erf, normCdf, normPdf, gammaP, betai, bisect,
    binomPmf, poissonPmf, hyperPmf, fmt, CONT, DISC };
})();
