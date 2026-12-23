// A star field for The way home. It is fullest at the edge of the galaxy and empties out on the way down.
// amount(): { stars, lines } from 0 to 1 for the current scroll position. Things marked data-quiet keep the sky behind them dim.
function softStars(cv, amount) {
  const c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)');
  const LINK = 128, REACH = 210, rand = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
  let W = 0, H = 0, all = [], last = 0, mouse = null, glow = 0, quiet = [], scrollWas = 0, frame = 0, streaks = [], flares = [], next = 1500;
  function size() {
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), want = Math.round(Math.max(26, Math.min(260, w * h / 7400)));
    if (Math.abs(all.length - want) > Math.max(5, want * .25)) all = Array.from({ length: want }, (_, i) => { const a = rand(0, 6.283), v = rand(3, 10); return { x: rand(0, w), y: rand(0, h), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(.8, 2.2), a: rand(.45, .85), rank: (i + .5) / want, dx: 0, dy: 0 }; });
    W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0);
    if (still.matches) draw(0);
  }
  const light = (x, y) => quiet.reduce((k, r) => Math.min(k, .3 + .7 * Math.min(1, Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) / 80)), 1);
  function draw(dt) {
    const { stars, lines } = amount(), moved = scrollY - scrollWas; scrollWas = scrollY;
    c.clearRect(0, 0, W, H);
    if (stars <= 0) return;
    quiet = [...document.querySelectorAll('[data-quiet]')].map(e => e.getBoundingClientRect()).filter(r => r.bottom > -90 && r.top < H + 90);
    glow += ((mouse ? 1 : 0) - glow) * (1 - Math.pow(.92, dt * 60));
    const m = mouse || draw.at, shown = []; frame++;
    if (mouse) draw.at = mouse;
    const ease = 1 - Math.pow(.92, dt * 60);
    for (const n of all) {
      n.x += n.vx * dt; n.y += n.vy * dt - moved * (.05 + n.r * .06); // nearer stars slide past a little faster
      n.x = ((n.x + 12) % (W + 24) + W + 24) % (W + 24) - 12; n.y = ((n.y + 12) % (H + 24) + H + 24) % (H + 24) - 12;
      let tx = 0, ty = 0, close = 0;
      if (m) { const x = m.x - n.x, y = m.y - n.y, d = Math.hypot(x, y); if (d < REACH && d > .01) { close = (1 - d / REACH) * glow; const p = Math.pow(1 - d / REACH, 1.5) * 28 * glow; tx = x / d * p; ty = y / d * p; } }
      n.dx += (tx - n.dx) * ease; n.dy += (ty - n.dy) * ease;
      const on = clamp((stars - n.rank) * 7);
      if (on > 0) { const x = n.x + n.dx, y = n.y + n.dy; shown.push(Object.assign(n.at ??= {}, { x, y, r: n.r, close, k: on * light(x, y), a: n.a, best: [], frame })); }
    }
    // Each star joins its three nearest neighbours. Lines brighten when the mouse comes near.
    c.lineWidth = 1;
    if (lines > 0) shown.forEach((n, i) => {
      const near = [];
      for (let j = 0; j < shown.length; j++) { if (j === i) continue; const d = Math.hypot(n.x - shown[j].x, n.y - shown[j].y); if (d < LINK) { near.push([d, j]); near.sort((a, b) => a[0] - b[0]); near.length = Math.min(3, near.length); } }
      n.best = near.map(p => p[1]);
      for (const [d, j] of near) { const o = shown[j]; if (j < i && o.best.includes(i)) continue; const a = (1 - d / LINK) * Math.min(n.k, o.k) * lines * (.46 + .5 * Math.max(n.close, o.close)); if (a < .012) continue; c.strokeStyle = `rgba(169,196,255,${a.toFixed(3)})`; c.beginPath(); c.moveTo(n.x, n.y); c.lineTo(o.x, o.y); c.stroke(); }
    });
    for (const n of shown) { c.fillStyle = `rgba(232,240,255,${Math.min(1, n.k * (n.a + .3 * n.close)).toFixed(3)})`; c.beginPath(); c.arc(n.x, n.y, n.r * (1 + .3 * n.close), 0, 6.2832); c.fill(); }
    if (still.matches) return;
    // Now and then a gold streak runs along two or three lines, only where the sky is still full.
    if (last > next) { next = last + rand(2500, 4500); if (lines > .3 && shown.length) hop(shown[Math.random() * shown.length | 0], null, 2 + (Math.random() * 2 | 0), shown); }
    c.lineWidth = 1.5;
    for (const s of streaks.splice(0)) {
      const { a, b } = s, p = clamp((last - s.t) / 540);
      if (a.frame !== frame || b.frame !== frame || Math.hypot(a.x - b.x, a.y - b.y) > LINK * 1.5) continue; // a star left the sky or wrapped round
      if (p >= 1) { flares.push({ at: b, t: last }); if (s.hops > 1) hop(b, a, s.hops - 1, shown); continue; }
      streaks.push(s);
      const tail = Math.max(0, p - .35), fade = Math.min(1, p / .1, (1 - p) / .2), X = b.x - a.x, Y = b.y - a.y;
      c.strokeStyle = `rgba(244,197,92,${(.9 * fade * Math.min(a.k, b.k)).toFixed(3)})`; c.beginPath(); c.moveTo(a.x + X * tail, a.y + Y * tail); c.lineTo(a.x + X * p, a.y + Y * p); c.stroke();
    }
    flares = flares.filter(f => last - f.t < 750 && f.at.frame === frame);
    for (const { at: n, t } of flares) { const p = clamp((last - t) / 750), R = 5 + 7 * p, g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, R); g.addColorStop(0, `rgba(244,197,92,${(.7 * (1 - p) * n.k).toFixed(3)})`); g.addColorStop(1, 'rgba(244,197,92,0)'); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, R, 0, 6.2832); c.fill(); }
  }
  function hop(a, from, hops, shown) { const to = a.best.map(j => shown[j]).filter(n => n && n !== from); if (to.length) streaks.push({ a, b: to[Math.random() * to.length | 0], t: last, hops }); }
  function loop(t) { if (still.matches) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; draw(dt); requestAnimationFrame(loop); }
  addEventListener('resize', size);
  addEventListener('scroll', () => { if (still.matches) draw(0); }, { passive: true });
  addEventListener('pointermove', e => { if (!still.matches) mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') mouse = null; });
  still.addEventListener('change', () => { mouse = null; still.matches ? draw(0) : requestAnimationFrame(loop); });
  scrollWas = scrollY; size(); if (!still.matches) requestAnimationFrame(loop);
}
