// The list view: every project in one table, on the same sky as the scroll view.
// Each picture is moved between the two views, not copied, so its colours are only defined once.
function listView({ current, changed }) {
  const box = document.createElement('div'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');
  box.id = 'list';
  box.innerHTML = `<div class="rows" data-quiet><div class="cols heads" aria-hidden="true"><span>Project</span><span>What it is</span><span>Depth</span><span>Status</span></div>` +
    projects.map(p => `<div class="item" data-id="${p.id}"><h2><button type="button" class="row cols" aria-expanded="false" aria-controls="open-${p.id}"><span class="nm">${p.name}</span><span class="ab">${p.what}</span><span class="dp">${p.made}</span><span class="st${p.live ? '' : ' dev'}">${p.live ? 'Live' : p.status || 'In development'}</span><span class="pm" aria-hidden="true"></span></button></h2>
<div class="more" id="open-${p.id}"><div><div class="cols pc"><ul>${p.how.map(h => `<li>${h}</li>`).join('')}</ul>${p.more ? `<p>${p.more}</p>` : ''}${links(p)}<div class="pic"></div></div></div></div></div>`).join('') + '</div>' + treeline();
  document.querySelector('main').append(box);
  const item = id => box.querySelector(`[data-id="${id}"]`), button = document.getElementById('view');
  const isList = () => root.classList.contains('list');

  function set(list) {
    root.classList.toggle('list', list);
    for (const { id } of projects) { const a = document.querySelector(`#${id} .art`), b = item(id).querySelector('.pic'); const [from, to] = list ? [a, b] : [b, a]; if (from.firstElementChild) to.append(from.firstElementChild); }
    button.querySelector('span').textContent = list ? 'Scenic view' : 'List view';
    button.setAttribute('aria-label', list ? 'Switch to scenic view' : 'Switch to list view');
    changed();
  }
  // Switching keeps your place: the project on screen becomes the row on screen, and an opened row becomes the scene.
  function swap() {
    const list = !isList(), id = list ? current() : box.querySelector('[aria-expanded=true]')?.closest('.item').dataset.id;
    set(list);
    const to = id && (list ? item(id) : document.getElementById(id));
    if (to) to.scrollIntoView({ behavior: 'instant', block: 'start' }); else scrollTo({ top: 0, behavior: 'instant' });
    try { localStorage.setItem('view', list ? 'list' : 'scenic'); history.replaceState(null, '', list ? '#list' : location.pathname + location.search); } catch {} // storage can be blocked
  }
  button.addEventListener('click', () => document.startViewTransition && !still.matches ? document.startViewTransition(swap) : swap());
  box.addEventListener('click', e => {
    const b = e.target.closest('.row'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open); document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', open);
  });
  // A link to one project always opens its scene. Otherwise the page opens the way it was last left.
  let saved = ''; try { saved = localStorage.getItem('view'); } catch {}
  if (location.hash === '#list' || saved === 'list' && !location.hash) set(true);
  return isList;
}
// The woods from the end of the scroll view, seen from further away.
function treeline() {
  const q = rng(61), row = (n, y, lo, hi, c) => each(n, i => pine(f1((i + q() * .8) * 3680 / n), f1(y + q() * 12), f1(lo + q() * (hi - lo)), c));
  return `<svg class="woods" viewBox="0 0 3680 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${row(80, 214, 70, 150, '#1d4f3a')}<path d="M0 190Q900 160 1840 186T3680 180V230H0Z" fill="#17402f"/>${row(66, 226, 60, 130, '#0e2c20')}<path d="M0 214Q920 200 1840 212T3680 210V230H0Z" fill="#0e2c20"/></svg>`;
}
