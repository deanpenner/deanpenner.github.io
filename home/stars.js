// A star field for The way home, with a small black hole for a cursor.
// amount(): { stars, lines } from 0 to 1 for the current scroll position. Things marked data-quiet keep the sky behind them dim.
// galaxy: the galaxy's <svg>. Its dots move to a canvas beside it so that the hole can bend them too.
// Without a mouse, as on phones, the hole drifts slowly by itself, behind the words. A finger that starts on it can drag it; any other touch scrolls and taps as usual.
// Returns set({ mode, everywhere, linked }): linked: false leaves out the constellations (stars, lines and gold streaks); everywhere fills the whole sky with faint stars, not just the part near the hole. mode is 'hole' or 'pull' (the old effect, where the mouse drags stars).
function softStars(cv, amount, galaxy) {
  const c = cv.getContext('2d'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)'), pointed = matchMedia('(hover:hover) and (pointer:fine)');
  const LINK = 128, REACH = 210, TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
  let W = 0, H = 0, D = 1, all = [], last = 0, mouse = null, glow = 0, quiet = [], scrollWas = 0, frame = 0, streaks = [], flares = [], next = 1500;
  let mode = 'hole', everywhere = true, linked = false, snug = 1, snugTo = 1;
  // The lens for this frame: centre, Einstein radius squared, how far it reaches, and the shadow's radius.
  const lens = { on: false, x: 0, y: 0, e2: 0, reach: 0, dark: 0 };

  // ---- Drifting ----
  // Two slow swings of different lengths, so the path takes a long while to repeat. calm drops while the page scrolls.
  let drifted = 0, calm = 1, scrolled = -1e4, held = null, away = { x: 0, y: 0 };
  const drifting = () => !pointed.matches && !still.matches;
  const path = () => ({ x: W * (.5 - .36 * Math.cos(drifted / 13)), y: innerHeight * (.4 - .27 * Math.cos(drifted / 17 + .5)) });

  // Let go somewhere else, it floats on from there and only slowly finds its way back to the path.
  function wander(dt) {
    if (held) return { x: held.x, y: held.y };
    drifted += dt; const p = path(), k = Math.exp(-dt / 40); away.x *= k; away.y *= k;
    return { x: Math.max(20, Math.min(W - 20, p.x + away.x)), y: Math.max(20, Math.min(innerHeight - 20, p.y + away.y)) };
  }
  // Stopping the touch as it starts is what keeps the page still, so this only does it on the hole, and never on a link or button.
  function grab(e) {
    const t = e.changedTouches[0], at = draw.at;
    if (held || !drifting() || !at || glow < .5 || e.touches.length > 1 || Math.hypot(t.clientX - at.x, t.clientY - at.y) > 38 || e.target.closest?.('a,button')) return;
    e.preventDefault(); held = { id: t.identifier, dx: at.x - t.clientX, dy: at.y - t.clientY, x: at.x, y: at.y };
  }
  function drag(e) { for (const t of e.changedTouches) if (held?.id === t.identifier) { held.x = Math.max(20, Math.min(W - 20, t.clientX + held.dx)); held.y = Math.max(20, Math.min(innerHeight - 20, t.clientY + held.dy)); } }
  function drop(e) { for (const t of e.changedTouches) if (held?.id === t.identifier) { const p = path(); away = { x: held.x - p.x, y: held.y - p.y }; held = null; } }
  addEventListener('touchstart', grab, { passive: false });
  addEventListener('touchmove', drag, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, drop, { passive: true });

  // ---- Bending light ----
  // A point source at distance b from the hole appears at (b + sqrt(b² + 4E²)) / 2, with a second, fainter image on the far side.
  // The strength eases to nothing at the edge of the lens, so nothing jumps as the hole moves.
  const strength = b => { const t = clamp((b / lens.reach - .5) / .5); return lens.e2 * (1 - t * t * (3 - 2 * t)); };
  function bend(x, y) {
    const X = x - lens.x, Y = y - lens.y, b = Math.hypot(X, Y) || .001;
    if (!lens.on || b >= lens.reach) return [x, y];
    const k = (b + Math.sqrt(b * b + 4 * strength(b))) / 2 / b;
    return [lens.x + X * k, lens.y + Y * k];
  }
  function dot(g, x, y, r, color, alpha) {
    const X = x - lens.x, Y = y - lens.y, b = Math.hypot(X, Y);
    g.fillStyle = g.strokeStyle = color;
    if (!lens.on || b >= lens.reach) { g.globalAlpha = Math.min(1, alpha); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); return; }
    // Each image is stretched around the hole and squeezed towards it. A star straight behind becomes a full ring.
    const s = Math.sqrt(b * b + 4 * strength(b)), at = Math.atan2(Y, X), half = b <= r ? Math.PI : Math.asin(r / b);
    for (const [d, a, squeeze] of [[(s + b) / 2, at, (1 + b / s) / 2], [(s - b) / 2, at + Math.PI, (1 - b / s) / 2]]) {
      const w = 2 * r * squeeze;
      if (d < lens.dark || w < .12) continue;
      g.globalAlpha = Math.min(1, alpha * Math.min(1, w / .8)); g.lineWidth = Math.max(.8, w); g.lineCap = 'round';
      const arc = half === Math.PI ? half : half - g.lineWidth / 2 / d; // the round ends add their own length
      if (arc * d < .3) { g.beginPath(); g.arc(lens.x + Math.cos(a) * d, lens.y + Math.sin(a) * d, Math.max(.4, w / 2), 0, TAU); g.fill(); }
      else { g.beginPath(); g.arc(lens.x, lens.y, d, a - arc, a + arc); g.stroke(); }
    }
  }
  // A straight line between two sources, as seen past the hole. Even steps in angle keep the curve smooth where it swings round.
  function line(x1, y1, x2, y2) {
    c.beginPath(); c.moveTo(...bend(x1, y1));
    if (lens.on) {
      const X = x2 - x1, Y = y2 - y1, len = Math.hypot(X, Y) || 1, ux = X / len, uy = Y / len;
      const along = (lens.x - x1) * ux + (lens.y - y1) * uy, side = (x1 - lens.x) * -uy + (y1 - lens.y) * ux, p = Math.max(.5, Math.abs(side)), sign = side < 0 ? -1 : 1;
      if (p < lens.reach) {
        const f1 = Math.atan(-along / p), f2 = Math.atan((len - along) / p), n = Math.ceil((f2 - f1) / .09);
        for (let i = 1; i < n; i++) { const t = p * Math.tan(f1 + (f2 - f1) * i / n); c.lineTo(...bend(lens.x + ux * t - uy * p * sign, lens.y + uy * t + ux * p * sign)); }
      }
    }
    c.lineTo(...bend(x2, y2)); c.stroke();
  }

  // ---- The hole itself ----
  // It is its own small canvas on top of the page, so it is never hidden behind the artwork.
  const hole = document.createElement('canvas'), SHADOW = 12;
  hole.setAttribute('aria-hidden', 'true');
  hole.style.cssText = 'position:fixed;z-index:9;left:0;top:0;pointer-events:none;opacity:0;max-width:none';
  document.body.append(hole);
  const css = document.createElement('style'); css.textContent = '.holed,.holed *{cursor:none!important}'; document.head.append(css);
  function paintHole() {
    const a = SHADOW, box = Math.ceil(a * 9), d = Math.min(3, Math.max(2, devicePixelRatio || 1)), n = Math.round(box * d), g = hole.getContext('2d');
    hole.width = hole.height = n; hole.style.width = hole.style.height = box + 'px'; hole.style.margin = `${-box / 2}px 0 0 ${-box / 2}px`;
    g.setTransform(d, 0, 0, d, n / 2, n / 2);
    const halo = g.createRadialGradient(0, 0, a, 0, 0, a * 2.6);
    halo.addColorStop(0, 'rgba(190,212,255,.34)'); halo.addColorStop(.3, 'rgba(150,185,255,.1)'); halo.addColorStop(1, 'rgba(150,185,255,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(0, 0, a * 2.6, 0, TAU); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill();
    g.strokeStyle = '#eef4ff'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.stroke();
  }
  function placeHole() { hole.style.zIndex = drifting() ? 2 : 9; const m = mouse || draw.at; if (m) hole.style.transform = `translate(${m.x}px,${m.y}px) scale(${(snug * glow).toFixed(3)})`; hole.style.opacity = mode === 'pull' ? 0 : clamp(glow * 1.4); }

  // ---- The galaxy ----
  const home = galaxy.parentNode, gc = document.createElement('canvas'), gx = gc.getContext('2d'), sheet = document.createElement('canvas');
  gc.setAttribute('aria-hidden', 'true'); gc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  // Read each dot's place through the drawing's own tilt, then take it out of the drawing.
  const specks = [...galaxy.querySelectorAll('g > circle[cx]')].map(e => {
    const v = k => +e.getAttribute(k), t = -22 * Math.PI / 180, x = v('cx'), y = v('cy') * .52, o = { u: 540 + x * Math.cos(t) - y * Math.sin(t), v: 350 + x * Math.sin(t) + y * Math.cos(t), r: v('r'), color: e.getAttribute('fill'), a: v('opacity') };
    e.remove(); return o;
  });
  galaxy.after(gc);
  new ResizeObserver(() => sizeGalaxy()).observe(home); // the list view shows the galaxy smaller
  let gone = true;
  function sizeGalaxy() {
    const h = home.getBoundingClientRect(), s = galaxy.getBoundingClientRect(), k = s.width / 1000;
    if (!h.width || !h.height) return; // the page is hidden, as in a preview
    gc.width = sheet.width = Math.round(h.width * D); gc.height = sheet.height = Math.round(h.height * D);
    const g = sheet.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0);
    for (const n of specks) { n.x = s.left - h.left + n.u * k; n.y = s.top - h.top + n.v * k; n.R = Math.max(.4, n.r * k * .74); g.fillStyle = n.color; g.globalAlpha = n.a; g.beginPath(); g.arc(n.x, n.y, n.R, 0, TAU); g.fill(); }
    patch = null; gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1; gx.drawImage(sheet, 0, 0); gone = false; drawGalaxy();
  }
  // Puts back the patch the hole last bent, rather than repainting the whole galaxy.
  let patch = null;
  function mend() {
    if (!patch) return;
    const [x, y, r] = patch.map(v => Math.round(v * D)); patch = null;
    gx.clearRect(x - r, y - r, r * 2, r * 2); gx.save(); gx.beginPath(); gx.rect(x - r, y - r, r * 2, r * 2); gx.clip(); gx.drawImage(sheet, 0, 0); gx.restore();
  }
  // The dots sit still, so they are painted once. Only the ones near the hole are drawn again, bent.
  function drawGalaxy() {
    const h = home.getBoundingClientRect(), near = lens.on && h.bottom > 0 && lens.y < h.bottom + lens.reach;
    if (!near && gone) return;
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1; mend(); gone = !near;
    if (!near) return;
    gx.setTransform(D, 0, 0, D, 0, 0);
    const at = { x: lens.x, y: lens.y, e2: lens.e2, dark: lens.dark }; lens.e2 *= calm; lens.dark *= calm; lens.x -= h.left; lens.y -= h.top; patch = [lens.x, lens.y, lens.reach + 3];
    gx.globalCompositeOperation = 'destination-out'; gx.beginPath(); gx.arc(lens.x, lens.y, lens.reach, 0, TAU); gx.fill(); gx.globalCompositeOperation = 'source-over';
    gx.save(); gx.clip();
    for (const n of specks) if (Math.abs(n.x - lens.x) < lens.reach + 4 && Math.abs(n.y - lens.y) < lens.reach + 4) dot(gx, n.x, n.y, n.R, n.color, n.a);
    gx.restore(); Object.assign(lens, at);
  }

  // ---- Faint stars ----
  // Thousands of small stars behind the constellations, on a canvas of their own. Each grid square always holds the same one.
  // The whole sky is repainted only when the page moves. Otherwise just the patch around the hole is.
  const dust = document.createElement('canvas'), dc = dust.getContext('2d'), CELL = 23;
  dust.setAttribute('aria-hidden', 'true'); dust.style.cssText = 'position:fixed;z-index:1;left:0;top:0;width:100%;height:100lvh;pointer-events:none'; cv.before(dust);
  const hash = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  let dustKey = '', dustPatch = null;
  function drawDust(stars) {
    if (mode === 'pull') stars = 0;
    const key = [scrollY, stars.toFixed(3), everywhere, W, H, D, ...(stars ? quiet.map(q => `${q.left | 0},${q.top | 0},${q.right | 0},${q.bottom | 0}`) : [])].join(), all = key !== dustKey; dustKey = key;
    const now = lens.on ? [lens.x - lens.reach, lens.y - lens.reach, lens.x + lens.reach, lens.y + lens.reach] : null;
    for (const area of all ? [[0, 0, W, H]] : [dustPatch, now]) if (area) paintDust(stars, area);
    dustPatch = now;
  }
  function paintDust(stars, area) {
    const [x0, y0, x1, y1] = area.map((v, i) => Math.round(Math.max(0, Math.min(i % 2 ? H : W, v)) * D)); // whole pixels, so patches leave no seams
    if (x1 <= x0 || y1 <= y0) return;
    dc.setTransform(1, 0, 0, 1, 0, 0); dc.globalAlpha = 1; dc.clearRect(x0, y0, x1 - x0, y1 - y0);
    if (stars <= 0) return;
    dc.save(); dc.beginPath(); dc.rect(x0, y0, x1 - x0, y1 - y0); dc.clip(); dc.setTransform(D, 0, 0, D, 0, 0);
    const drift = scrollY * .1, c0 = v => Math.floor(v / D / CELL);
    for (let i = c0(x0) - 1; i <= c0(x1) + 1; i++) for (let j = c0(y0 + drift * D) - 1; j <= c0(y1 + drift * D) + 1; j++) {
      const on = clamp((stars * 1.4 - hash(i, j, 5)) * 5); if (!on) continue;
      const x = (i + hash(i, j, 1)) * CELL, y = (j + hash(i, j, 2)) * CELL - drift, m = hash(i, j, 3);
      const k = lens.on ? clamp((1 - Math.hypot(x - lens.x, y - lens.y) / lens.reach) * 1.7) * glow : 0;
      const a = everywhere ? .24 + .5 * m * m + .22 * k : .75 * k; // a little brighter near the hole, as a lens would make them
      if (a > 0) dot(dc, x, y, .45 + m * m * .8, hash(i, j, 4) < .2 ? '#ffd9a0' : '#c6d8ff', a * on * light(x, y));
    }
    dc.restore();
  }

  // ---- The sky ----
  function size() {
    const w = innerWidth, h = dust.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1);
    if (w === W && h === H && d === D) return; // a phone's address bar came or went
    const want = Math.round(Math.max(26, Math.min(260, w * h / 7400))); D = d;
    if (Math.abs(all.length - want) > Math.max(5, want * .25)) all = Array.from({ length: want }, (_, i) => { const a = rand(0, 6.283), v = rand(3, 10); return { x: rand(0, w), y: rand(0, h), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(.8, 2.2), a: rand(.45, .85), rank: (i + .5) / want, dx: 0, dy: 0 }; });
    W = w; H = h; cv.width = dust.width = Math.round(w * D); cv.height = dust.height = Math.round(h * D); dustKey = ''; c.setTransform(D, 0, 0, D, 0, 0);
    sizeGalaxy(); paintHole();
    if (still.matches) draw(0);
  }
  const light = (x, y) => quiet.reduce((k, r) => Math.min(k, .3 + .7 * Math.min(1, Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) / 80)), 1);
  function draw(dt) {
    const { stars, lines } = amount(), moved = scrollY - scrollWas; scrollWas = scrollY;
    const ease = 1 - Math.pow(.92, dt * 60), pull = mode === 'pull';
    const adrift = drifting();
    if (adrift) {
      // Larger than the cursor, so a finger can find it. It fades out with the stars, on the way down to the ground.
      mouse = wander(dt); snugTo = 1.4;
      // The galaxy scrolls with the page and the hole doesn't, so its bending rests until the page does.
      if (moved) scrolled = last;
      calm += ((last - scrolled < 160 ? 0 : 1) - calm) * (1 - Math.pow(last - scrolled < 160 ? .7 : .94, dt * 60));
    } else calm = 1;
    glow += ((adrift ? clamp(stars * 4) : mouse ? 1 : 0) - glow) * ease; snug += (snugTo - snug) * (1 - Math.pow(.82, dt * 60));
    if (mouse) draw.at = mouse;
    const m = mouse || draw.at, E = 37 * snug * glow;
    Object.assign(lens, { on: !pull && !!m && E > .5, x: m?.x, y: m?.y, e2: E * E, reach: 205, dark: SHADOW * snug * glow });
    placeHole(); drawGalaxy();
    c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    if (stars <= 0) { drawDust(0); return; }
    quiet = [...document.querySelectorAll('[data-quiet]')].map(e => e.getBoundingClientRect()).filter(r => r.bottom > -90 && r.top < H + 90);
    drawDust(stars);
    if (!linked && mode !== 'pull') { streaks = []; flares = []; return; }
    const shown = []; frame++;
    for (const n of all) {
      n.x += n.vx * dt; n.y += n.vy * dt - moved * (.05 + n.r * .06); // nearer stars slide past a little faster
      n.x = ((n.x + 12) % (W + 24) + W + 24) % (W + 24) - 12; n.y = ((n.y + 12) % (H + 24) + H + 24) % (H + 24) - 12;
      let tx = 0, ty = 0, close = 0;
      if (m) { const x = m.x - n.x, y = m.y - n.y, d = Math.hypot(x, y); if (d < REACH && d > .01) { close = (1 - d / REACH) * glow; if (pull) { const p = Math.pow(1 - d / REACH, 1.5) * 28 * glow; tx = x / d * p; ty = y / d * p; } } }
      n.dx += (tx - n.dx) * ease; n.dy += (ty - n.dy) * ease;
      const on = clamp((stars - n.rank) * 7);
      if (on > 0) { const x = n.x + n.dx, y = n.y + n.dy; shown.push(Object.assign(n.at ??= {}, { x, y, r: n.r, close, k: on * light(x, y), a: n.a, best: [], frame })); }
    }
    // Each star joins its three nearest neighbours. Lines brighten when the mouse comes near.
    c.lineWidth = 1; c.lineCap = 'butt';
    if (lines > 0) shown.forEach((n, i) => {
      const near = [];
      for (let j = 0; j < shown.length; j++) { if (j === i) continue; const d = Math.hypot(n.x - shown[j].x, n.y - shown[j].y); if (d < LINK) { near.push([d, j]); near.sort((a, b) => a[0] - b[0]); near.length = Math.min(3, near.length); } }
      n.best = near.map(p => p[1]);
      for (const [d, j] of near) { const o = shown[j]; if (j < i && o.best.includes(i)) continue; const a = (1 - d / LINK) * Math.min(n.k, o.k) * lines * (.46 + .5 * Math.max(n.close, o.close)); if (a < .012) continue; c.strokeStyle = `rgba(169,196,255,${a.toFixed(3)})`; line(n.x, n.y, o.x, o.y); }
    });
    for (const n of shown) dot(c, n.x, n.y, n.r * (1 + .3 * n.close), '#e8f0ff', n.k * (n.a + .3 * n.close));
    c.globalAlpha = 1; c.lineCap = 'butt';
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
      c.strokeStyle = `rgba(244,197,92,${(.9 * fade * Math.min(a.k, b.k)).toFixed(3)})`; line(a.x + X * tail, a.y + Y * tail, a.x + X * p, a.y + Y * p);
    }
    flares = flares.filter(f => last - f.t < 750 && f.at.frame === frame);
    for (const { at: n, t } of flares) { const p = clamp((last - t) / 750), R = 5 + 7 * p, [x, y] = bend(n.x, n.y), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(244,197,92,${(.7 * (1 - p) * n.k).toFixed(3)})`); g.addColorStop(1, 'rgba(244,197,92,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
  }
  function hop(a, from, hops, shown) { const to = a.best.map(j => shown[j]).filter(n => n && n !== from); if (to.length) streaks.push({ a, b: to[Math.random() * to.length | 0], t: last, hops }); }
  function loop(t) { if (still.matches) return;
    if (drifting() && !held && scrollY === scrollWas && t - last < 28) { requestAnimationFrame(loop); return; } // a slow drift needs only half the frames
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; draw(dt); requestAnimationFrame(loop); }
  const letGo = () => { mouse = null; root.classList.remove('holed'); };
  addEventListener('resize', size);
  addEventListener('scroll', () => { if (still.matches) draw(0); }, { passive: true });
  for (const n of ['pointermove', 'pointerover']) addEventListener(n, e => {
    if (still.matches || drifting()) return;
    mouse = { x: e.clientX, y: e.clientY };
    // Shrink over anything you read or press, so the hole never hides it.
    snugTo = e.target.closest?.('a,button,label,input') ? .42 : e.target.closest?.('h1,h2,p,li') ? .6 : 1;
    if (e.pointerType === 'mouse') root.classList.toggle('holed', mode !== 'pull');
    placeHole();
  }, { passive: true });
  root.addEventListener('pointerleave', letGo);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') mouse = null; });
  still.addEventListener('change', () => { letGo(); glow = 0; lens.on = false; still.matches ? draw(0) : requestAnimationFrame(loop); });
  pointed.addEventListener('change', () => { letGo(); draw.at = held = null; snugTo = 1; });
  scrollWas = scrollY; size(); if (!still.matches) requestAnimationFrame(loop);
  return o => { mode = o.mode; everywhere = o.everywhere; linked = o.linked; if (mode === 'pull') root.classList.remove('holed'); paintHole(); placeHole(); };
}
