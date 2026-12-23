// Painted scenes for a trip from deep space to a cabin in the woods.
const artHome = (() => {
  const svg = (w, h, s, label, extra = '') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" ${extra}>${s}</svg>`;
  const glow = (id, c, o = .9) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const lin = (id, a, b, v = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  // Spiral galaxy made of dots
  const q = rng(11);
  const arms = each(1150, i => { const arm = i % 2, t = Math.pow(q(), .72) * 5.6, r = 26 + t * 74, a = t * 1.05 + arm * Math.PI + (q() - .5) * (.75 - t * .06), x = Math.cos(a) * r + (q() - .5) * 26, y = Math.sin(a) * r + (q() - .5) * 26, c = t < 1.3 ? '#ffe2b0' : q() < .1 ? '#f08a4b' : q() < .5 ? '#a9c4ff' : '#fff'; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.7 + q() * q() * 3.2)}" fill="${c}" opacity="${f1(.35 + q() * .6)}"/>`; });
  const galaxy = `<svg class="galaxy" viewBox="0 0 1000 720" aria-hidden="true"><defs>${glow('g-core', '#ffdca0', .95)}${glow('g-disc', '#3f62c9', .5)}</defs>${stars(150, 1000, 720, 2)}<g transform="translate(540 350) rotate(-22) scale(1 .52)"><circle r="470" fill="url(#g-disc)"/>${arms}<circle r="120" fill="url(#g-core)"/></g></svg>`;

  // Bob Map: probe leaving a trail between suns
  const suns = [[120, 470, 20, '#ffd27a'], [300, 330, 12, '#ff9a5c'], [250, 130, 14, '#cfe0ff'], [470, 220, 16, '#fff3d6'], [640, 90, 12, '#ff9a5c'], [700, 330, 22, '#a9c4ff'], [520, 480, 13, '#ffd27a']];
  const hop = (a, b, k) => { const [x, y] = suns[a], [X, Y] = suns[b]; return `M${x} ${y}Q${(x + X) / 2 + k} ${(y + Y) / 2 - k} ${X} ${Y}`; };
  const bobmap = svg(800, 600, `<defs>${suns.map((s, i) => glow('bs' + i, s[3])).join('')}${lin('hull', '#f3f5fa', '#7f8dad')}${glow('jet', '#7fb0ff', 1)}</defs>
    <path d="${hop(0, 1, 30)}${hop(1, 2, -40)}${hop(1, 3, 30)}${hop(3, 4, 30)}${hop(3, 5, -40)}${hop(3, 6, 50)}" fill="none" stroke="#8fb4ff" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>
    ${suns.map((s, i) => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2] * 4.2}" fill="url(#bs${i})" opacity=".7"/><circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="${s[3]}"/>`).join('')}
    <g transform="translate(395 392) rotate(-32)"><ellipse cx="-150" rx="90" ry="24" fill="url(#jet)"/><path d="M-100-15H45Q92-13 108 0 92 13 45 15H-100Z" fill="url(#hull)"/><path d="M-100-23h20v46h-20zM-40-15h9v30h-9zM5-15h6v30H5z" fill="#46547a"/><ellipse cx="-14" rx="17" ry="58" fill="none" stroke="#e8edf8" stroke-width="9"/><path d="M-14-58v43M-14 15v43" stroke="#aeb9d2" stroke-width="5"/><path d="M45-15Q92-13 108 0H45Z" fill="#fff"/><circle cx="66" cy="1" r="5" fill="#f08a4b"/></g>`, 'A small probe flying along a dotted route between seven suns');

  // DART
  const qd = rng(5);
  const debris = each(150, () => { const a = -2.55 + (qd() - .5) * 1.25, d = 26 + qd() * qd() * 270; return `<circle cx="${f1(395 + Math.cos(a) * d)}" cy="${f1(268 + Math.sin(a) * d)}" r="${f1(1 + qd() * 3.6)}" fill="${qd() < .3 ? '#ffb066' : '#f3e6d3'}" opacity="${f1(1 - d / 330)}"/>`; });
  const did = rock(620, 470, 250, 215, 4, .05), dim = rock(430, 295, 58, 47, 9, .08);
  const dart = svg(800, 620, `<defs>${lin('rk', '#b8a48e', '#4b4140', 0)}${glow('hit', '#ffe0a6', 1)}<clipPath id="cd"><path d="${did}"/></clipPath><clipPath id="cm"><path d="${dim}"/></clipPath></defs>
    <path d="${did}" fill="url(#rk)"/><g clip-path="url(#cd)"><circle cx="730" cy="540" r="250" fill="#231f2c" opacity=".38"/>${[[500, 420, 34], [570, 340, 20], [600, 500, 44], [470, 520, 18], [690, 390, 26], [560, 590, 24]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#5e5150"/><path d="M${x - r} ${y}a${r} ${r * .8} 0 0 0 ${r * 2} 0a${r} ${r * .62} 0 0 1-${r * 2} 0z" fill="#d0bca3"/>`).join('')}</g>
    <path d="${dim}" fill="url(#rk)"/><g clip-path="url(#cm)"><circle cx="462" cy="318" r="54" fill="#231f2c" opacity=".4"/></g>
    <circle cx="392" cy="268" r="82" fill="url(#hit)"/>${debris}<circle cx="392" cy="268" r="13" fill="#fff"/>${craft(150, 132, 1.25, 118)}<path d="M200 160L352 246" stroke="#fff" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round" opacity=".75"/>`, 'The DART spacecraft heading for a small moonlet that throws out glowing debris beside a large asteroid').replace('viewBox="0 0 800', 'viewBox="40 0 840');

  // Orbital Breeze
  const orbit = svg(800, 640, `<defs><radialGradient id="air"><stop offset=".84" stop-color="#7fc0ff" stop-opacity=".75"/><stop offset="1" stop-color="#7fc0ff" stop-opacity="0"/></radialGradient>${lin('sea', '#4d9be8', '#173f9a', 0)}<clipPath id="ce"><circle cx="230" cy="440" r="170"/></clipPath></defs>
    <circle cx="230" cy="440" r="204" fill="url(#air)"/><circle cx="230" cy="440" r="170" fill="url(#sea)"/><g clip-path="url(#ce)"><path d="M88 340q60-60 120-46 48 12 38 52-8 30-46 34-10 40-54 38-28-4-22-36-36 0-36-42zM210 440q58-22 96 14 20 34-10 74-24 52-52 48-24-26-14-64-44-26-20-72zM330 330q40-22 80 10v70q-44 6-66-24-24-30-14-56z" fill="#4fa673"/><path d="M60 410q80-26 150 4M180 370q90 26 170-10M130 540q90 20 190-14" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".72"/><circle cx="330" cy="520" r="210" fill="#0a1a4a" opacity=".3"/></g>
    <path d="M56 612C-40 330 130 70 400 86 520 92 610 112 668 150" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M668 150C770 260 700 520 450 600" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 11" stroke-linecap="round" opacity=".7"/>
    <circle cx="676" cy="156" r="56" fill="#d8dce6"/><path d="M676 100a56 56 0 0 1 0 112a72 72 0 0 0 0-112z" fill="#7d86a3"/><circle cx="656" cy="140" r="11" fill="#b3bacb"/><circle cx="664" cy="178" r="8" fill="#b3bacb"/><circle cx="640" cy="164" r="5" fill="#b3bacb"/>
    <g transform="translate(400 86) rotate(3)"><path d="M-66-11l-64 11 64 11z" fill="#f2944f"/><path d="M-66-6l-34 6 34 6z" fill="#fff"/><path d="M-60-17H10v34H-60z" fill="#e8ecf4"/><path d="M10-17L46-7V7L10 17z" fill="#aab4cb"/><path d="M-60 4H10v13H-60z" fill="#8d99b7"/><path d="M-42-17v-34h26v34zM-42 17v34h26V17z" fill="#2f62d9"/></g>`, 'A spacecraft burning its engine on a path from Earth to the Moon');

  // Movie Dashboard: drive-in. Ground reaches the bottom edge so the text sits on the hill.
  const car = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 0Q-64-26-42-30L-24-52H24L42-30Q64-26 62 0Z" fill="${c}"/><path d="M-32-31L-19-47H19L32-31Z" fill="#ffe1ae" opacity=".75"/><path d="M-62 0H62V8H-62z" fill="#081a13"/><path d="M-50 8h20v9h-20zM30 8h20v9H30z" fill="#050f0b"/><path d="M-58-18h14v8h-14zM44-18h14v8H44z" fill="#ff5a36"/></g>`;
  const qf = rng(21);
  // The two landscapes are drawn 3680 wide, centred on a 1440 middle, so a wide window shows more country instead of cropping the top.
  const land = (s, label) => svg(3680, 760, s, label, 'preserveAspectRatio="xMidYMax slice"').replace('viewBox="0 0', 'viewBox="-1120 0');
  const sides = (step, seed, f) => { const q = rng(seed); return each(Math.ceil(1120 / step), i => f(f1(-30 - i * step - q() * step * .5), q) + f(f1(1470 + i * step + q() * step * .5), q)); };
  const film = land(`<defs>${glow('beam', '#fff2d8', .55)}</defs>
    <ellipse cx="720" cy="285" rx="560" ry="283" fill="url(#beam)"/><path d="M-1120 410Q-960 432-760 400Q-560 368-380 440Q-150 532 0 440Q180 330 380 410T800 380T1180 400T1500 440T1860 420T2260 400T2560 360V760H-1120Z" fill="#5a6f86"/><path d="M-1120 480Q-640 410-420 500Q-200 591 0 500Q220 400 470 480T960 450T1440 440T1900 450T2560 440V760H-1120Z" fill="#33604f"/>
    ${each(34, i => { const x = i * 44 - 10 + qf() * 20; return x > 370 && x < 1070 ? '' : pine(f1(x), 560 + qf() * 20, 110 + qf() * 110, qf() < .5 ? '#1f4d3a' : '#265845'); })}
    ${sides(44, 51, (x, q) => pine(x, f1(596 + q() * 20), f1(110 + q() * 110), q() < .5 ? '#1f4d3a' : '#265845'))}
    <path d="M470 520l30-60M970 520l-30-60" stroke="#0d251b" stroke-width="16"/><path d="M430 88H1010V476H430Z" fill="#0d251b"/><path d="M448 106H992V458H448Z" fill="#fdf6e6"/>${logogram(720, 282, 118, 7, '#1a1d22')}
    <path d="M-1120 590Q-860 575-620 590Q-300 610 0 560Q360 500 720 520T1440 540T2560 560V760H-1120Z" fill="#17402f"/>
    ${car(420, 604, .8, '#3f6fd9')}${car(610, 598, .8, '#d8c9a8')}${car(800, 600, .8, '#c9532a')}${car(1000, 606, .8, '#6d8f7d')}${car(300, 706, 1.25, '#c99532')}${car(560, 700, 1.25, '#e8622c')}${car(870, 700, 1.25, '#2f56b8')}${car(1150, 708, 1.25, '#dfe5ec')}`, 'A drive-in cinema at dusk, showing an ink ring on the big screen');

  // Penner Pages: cabin, stork and an arcade cabinet by the door
  const qp = rng(33);
  const pages = land(`<defs>${glow('lamp', '#ffcf7a', .6)}</defs>
    ${each(40, () => pine(f1(qp() * 1440), 420 + qp() * 30, 170 + qp() * 150, '#1d4f3a'))}${sides(38, 52, (x, q) => pine(x, f1(420 + q() * 30), f1(170 + q() * 150), '#1d4f3a'))}<path d="M-1120 410Q-400 440 0 410Q400 380 760 400T1440 390T2560 400V760H-1120Z" fill="#133a2a"/>${each(30, i => { const x = i * 50 + qp() * 26; return x > 330 && x < 1120 ? '' : pine(f1(x), 610 + qp() * 30, 260 + qp() * 170, '#0e2c20'); })}${sides(56, 53, (x, q) => pine(x, f1(620 + q() * 30), f1(260 + q() * 170), '#0e2c20'))}
    <ellipse cx="720" cy="560" rx="560" ry="250" fill="url(#lamp)" opacity=".55"/><path d="M-1120 620Q-300 652 0 610Q360 560 720 580T1440 600T2560 600V760H-1120Z" fill="#0e2c20"/>
    <rect x="830" y="170" width="52" height="130" fill="#5e4a3e"/><rect x="822" y="160" width="68" height="18" fill="#7a6152"/>
    <path d="M500 350H930V600H500Z" fill="#8a4f2e"/><path d="M500 390h430M500 430h430M500 470h430M500 510h430M500 550h430" stroke="#6f3d22" stroke-width="5"/><path d="M450 362L590 190H850L980 362Z" fill="#27365c"/><path d="M590 190H850L866 212H574Z" fill="#3a4d7e"/>
    <path d="M548 402H690V520H548Z" fill="#ffd98a"/><path d="M619 402v118M548 461h142" stroke="#5e3520" stroke-width="7"/><path d="M580 402v26" stroke="#5e3520" stroke-width="2"/><circle cx="580" cy="434" r="7" fill="#e8622c"/><path d="M655 402v14" stroke="#5e3520" stroke-width="2"/><path d="M655 414l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#2f56b8"/><path d="M540 394h158v134H540z" fill="none" stroke="#f1e2cc" stroke-width="10"/>
    <path d="M760 420H860V600H760Z" fill="#17402f"/><path d="M770 430h80v60h-80z" fill="#ffd98a"/><circle cx="846" cy="520" r="6" fill="#f2b84b"/>
    <path d="M440 596H1010V616H440Z" fill="#6f4a33"/>
    <g transform="translate(1010 610)"><path d="M0-14V-200L22-236H112V-14Z" fill="#c24e28"/><path d="M112-236l22 12V-26l-22 12z" fill="#8d3416"/><path d="M14-226h90v24H14z" fill="#ffd98a"/><path d="M12-190h90v72H12z" fill="#0b1230"/><g fill="#7fd1ff"><path d="M22-178h16v7H22zM46-178h28v7H46z"/></g><path d="M22-162h16v7H22zM46-162h42v7H46z" fill="#ffd24a"/><path d="M22-146h16v7H22zM46-146h20v7H46z" fill="#ff8a5c"/><path d="M-10-108h112l10 18H-14z" fill="#2f56b8"/><path d="M16-104v-22" stroke="#e8edf8" stroke-width="4"/><circle cx="16" cy="-128" r="7" fill="#f2b84b"/><circle cx="58" cy="-101" r="5" fill="#fff"/><circle cx="78" cy="-101" r="5" fill="#f2b84b"/></g>
    <g transform="translate(372 150)"><path d="M10 10Q-50-70-130-60-90-40-80-20-50 24 20 34Z" fill="#fff"/><path d="M-130-60q28-2 52 10l-16 8zM-108-32l34-6 6 12z" fill="#22304f"/><path d="M-60 20Q0-10 70 6 100 12 124-22L136-14Q116 40 60 44 0 50-60 20Z" fill="#f4f6fa"/><circle cx="132" cy="-24" r="13" fill="#fff"/><path d="M142-30l56 18-58 4z" fill="#e8622c"/><circle cx="136" cy="-27" r="2.6" fill="#15171c"/><path d="M-50 26l-70 22M-46 32l-66 30" stroke="#e8622c" stroke-width="4"/><path d="M190-10q-12 26-22 32 18-6 34 0-8-10-12-32z" fill="#cfe0ff"/><path d="M156 44q2-30 32-30t32 30-32 32-32-32z" fill="#cfe0ff"/><circle cx="190" cy="42" r="13" fill="#f2c9a5"/></g>
    ${pine(1190, 690, 300, '#0a2219')}${pine(230, 700, 290, '#0a2219')}${pine(120, 720, 360, '#0a2219')}${pine(1330, 720, 380, '#0a2219')}${sides(210, 54, (x, q) => pine(x, 725, f1(280 + q() * 110), '#0a2219'))}<path d="M-1120 700Q-400 730 0 690Q400 650 760 670T1440 680T2560 690V760H-1120Z" fill="#0e2c20"/>`, 'A cabin in the woods with an arcade cabinet on the porch and a stork flying in with a baby');
  return { galaxy, bobmap, dart, orbit, film, pages };
})();
