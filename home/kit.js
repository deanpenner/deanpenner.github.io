// Small drawing helpers shared by the artwork files.
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f1 = n => +n.toFixed(1);
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Ink ring in the style of the Movie Dashboard's logograms.
function logogram(cx, cy, r, seed = 7, color = '#15171c') {
  const q = rng(seed), blobs = [0, 1, 2, 3, 4].map(() => [q() * 6.283, .05 + q() * .09, .12 + q() * .3]), out = [], inn = [], N = 140;
  for (let i = 0; i < N; i++) {
    const a = i / N * 6.2832; let w = .035 + .018 * Math.sin(a * 3 + seed) + .012 * q();
    for (const [b, h, s] of blobs) { let d = Math.abs(a - b); d = Math.min(d, 6.2832 - d); w += h * Math.exp(-d * d / s / s); }
    const p = k => f1(cx + Math.cos(a) * r * k) + ' ' + f1(cy + Math.sin(a) * r * k);
    out.push(p(1 + w)); inn.push(p(1 - w * .8));
  }
  const spur = blobs.map(([a], i) => { const l = i % 2 ? -.34 : .3, t = a + .28, u = (A, k) => f1(cx + Math.cos(A) * r * k) + ' ' + f1(cy + Math.sin(A) * r * k); return `M${u(a - .05, 1)}Q${u(a + .1, 1 + l * .55)} ${u(t, 1 + l)}Q${u(a + .14, 1 + l * .42)} ${u(a + .06, 1)}Z`; }).join('');
  const drops = each(16, () => { const a = q() * 6.283, k = q() < .5 ? .62 + q() * .22 : 1.2 + q() * .22; return `<circle cx="${f1(cx + Math.cos(a) * r * k)}" cy="${f1(cy + Math.sin(a) * r * k)}" r="${f1(r * (.008 + q() * .022))}"/>`; });
  return `<g fill="${color}"><path fill-rule="evenodd" d="M${out.join('L')}ZM${inn.join('L')}Z"/><path d="${spur}"/>${drops}</g>`;
}
const hexPt = (x, y, s, rot = 0) => each(6, i => { const a = Math.PI / 3 * i + rot; return f1(x + s * Math.cos(a)) + ',' + f1(y + s * Math.sin(a)) + ' '; });
// Eighteen hexagons around an empty middle, like the Webb mirror. fn(i) gives each its colour.
function webb(cx, cy, s, fn, gap = .94) {
  let i = 0, o = '';
  for (let a = -2; a <= 2; a++) for (let b = Math.max(-2, -a - 2); b <= Math.min(2, -a + 2); b++) if (a || b)
    o += `<polygon points="${hexPt(cx + s * 1.5 * a, cy + s * 1.732 * (b + a / 2), s * gap)}" fill="${fn(i++)}"/>`;
  return o;
}
// The DART spacecraft: a small box between two long solar wings.
const craft = (x, y, k, rot, body = '#d9dde4', wing = '#2f62d9', line = '#ffffff') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-88" y="-9" width="70" height="18" fill="${wing}"/><rect x="18" y="-9" width="70" height="18" fill="${wing}"/><path d="M-76-9v18M-64-9v18M-52-9v18M-40-9v18M-28-9v18M28-9v18M40-9v18M52-9v18M64-9v18M76-9v18" stroke="${line}" stroke-width="1.2" opacity=".55"/><path d="M-18 0h36" stroke="${body}" stroke-width="3"/><rect x="-13" y="-14" width="26" height="28" fill="${body}"/><path d="M0-14h13v28H0z" fill="#000" opacity=".18"/><circle cy="0" r="6.5" fill="#c99532"/><path d="M0-14v-9" stroke="${body}" stroke-width="2.5"/></g>`;
// A lumpy rock outline.
function rock(cx, cy, rx, ry, seed, bump = .09) {
  const q = rng(seed), n = 11, p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 1 - bump + q() * bump * 2; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  const m = (a, b) => f1((a[0] + b[0]) / 2) + ' ' + f1((a[1] + b[1]) / 2);
  return 'M' + m(p[n - 1], p[0]) + p.map((c, i) => `Q${f1(c[0])} ${f1(c[1])} ${m(c, p[(i + 1) % n])}`).join('') + 'Z';
}
const stars = (n, w, h, seed, color = '#fff', max = 1.6) => { const q = rng(seed); return `<g fill="${color}">` + each(n, () => `<circle cx="${f1(q() * w)}" cy="${f1(q() * h)}" r="${f1(.5 + q() * q() * max)}" opacity="${f1(.35 + q() * .65)}"/>`) + '</g>'; };
const pine = (x, y, h, c) => `<path d="M${x} ${y - h}l${f1(h * .17)} ${f1(h * .36)}h${f1(-h * .07)}l${f1(h * .15)} ${f1(h * .28)}h${f1(-h * .08)}l${f1(h * .15)} ${f1(h * .28)}h${f1(-h * .64)}l${f1(h * .15)} ${f1(-h * .28)}h${f1(-h * .08)}l${f1(h * .15)} ${f1(-h * .28)}h${f1(-h * .07)}z" fill="${c}"/><path d="M${x} ${y - h * .1}v${f1(h * .12)}" stroke="${c}" stroke-width="${f1(h * .07)}"/>`;
