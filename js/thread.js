// Courbe maîtresse du fil : Catmull-Rom centripète, puis rééchantillonnage régulier en longueur d'arc.
function cr(p0, p1, p2, p3, t) {
  const d = (a, b) => Math.max(1e-4, Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), .5));
  const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), tt = t1 + (t2 - t1) * t;
  const L = (a, b, ta, tb) => [((tb - tt) * a[0] + (tt - ta) * b[0]) / (tb - ta), ((tb - tt) * a[1] + (tt - ta) * b[1]) / (tb - ta)];
  const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}
export function sampleCurve(P, step = 4) {
  const n = P.length; if (n < 2) return new Float32Array(0);
  const raw = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = i ? P[i - 1] : [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], p3 = i + 2 < n ? P[i + 2] : [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]];
    const m = Math.max(4, Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 2));
    for (let k = 0; k < m; k++) raw.push(cr(p0, P[i], P[i + 1], p3, k / m));
  }
  raw.push(P[n - 1]);
  const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const total = cum.at(-1), count = Math.max(2, Math.ceil(total / step) + 1), out = new Float32Array(count * 2);
  let j = 0;
  for (let k = 0; k < count; k++) {
    const s = (k / (count - 1)) * total; while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const f = (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
    out[2 * k] = raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f; out[2 * k + 1] = raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f;
  }
  return out;
}
