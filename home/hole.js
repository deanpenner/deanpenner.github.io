// Black Hole Visualizer: a dark circle with its glowing disk bent up over the top, and the stars behind it smeared into arcs.
{
const q = rng(71), ring = (rx, ry, w, c, o = 1) => `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const smear = each(46, i => { const a = q() * 6.283, r = 176 + q() * q() * 190, s = (.05 + q() * .2) * 180 / r, p = t => `${f1(Math.cos(t) * r)} ${f1(Math.sin(t) * r)}`; return `<path d="M${p(a - s)}A${f1(r)} ${f1(r)} 0 0 1 ${p(a + s)}" stroke="${q() < .2 ? '#ffd9a0' : '#cfe0ff'}" stroke-width="${f1(1.2 + q() * 2)}" opacity="${f1(.3 + q() * .5)}"/>`; });
// The near half of the disk, as bands from the outside in.
const band = (R, H, r, h, c) => `<path d="M${-R} 0A${R} ${H} 0 0 0 ${R} 0H${r}A${r} ${h} 0 0 1 ${-r} 0Z" fill="${c}"/>`;
artHome.hole = `<svg viewBox="0 0 800 600" role="img" aria-label="A black hole with a glowing disk bent around it, stars stretched into arcs, and two small worlds in orbit"><defs><radialGradient id="h-glow"><stop offset=".2" stop-color="#f08a4b" stop-opacity=".5"/><stop offset="1" stop-color="#f08a4b" stop-opacity="0"/></radialGradient><linearGradient id="h-out" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#f58443"/><stop offset="1" stop-color="#8f3a1c"/></linearGradient><linearGradient id="h-mid" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#ffc36b"/><stop offset="1" stop-color="#d9622c"/></linearGradient><linearGradient id="h-in" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#fff3d6"/><stop offset="1" stop-color="#f5a85a"/></linearGradient><linearGradient id="h-sea" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#7fb8f5"/><stop offset="1" stop-color="#1c3f96"/></linearGradient></defs>
  <g transform="translate(400 300)"><g fill="none" stroke-linecap="round">${smear}</g>
  <g transform="rotate(-14)"><circle r="300" fill="url(#h-glow)"/>
  <path d="M-372 0A372 128 0 0 1 372 0" fill="none" stroke="#cfe0ff" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".7"/>
  <circle cx="255" cy="-93" r="11" fill="#f08a4b"/><path d="M255-104a11 11 0 0 1 0 22z" fill="#a8471f"/>
  ${ring(156, 150, 22, 'url(#h-out)')}${ring(138, 133, 18, 'url(#h-mid)')}${ring(124, 120, 12, 'url(#h-in)')}
  <circle r="116" fill="#04060f"/>${ring(110, 110, 2.5, '#fff3d6', .85)}
  ${band(318, 74, 262, 56, 'url(#h-out)')}${band(263, 56.5, 198, 38, 'url(#h-mid)')}${band(199, 38.5, 146, 24, 'url(#h-in)')}
  <path d="M-372 0A372 128 0 0 0 372 0" fill="none" stroke="#cfe0ff" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".7"/>
  <circle cx="-190" cy="110" r="23" fill="url(#h-sea)"/><path d="M-204 98q10-8 18-2 4 8-6 10-2 8-10 4zM-188 116q10-4 14 4-4 8-10 8-6-4-4-12z" fill="#4fa673"/></g></g></svg>`;
}
