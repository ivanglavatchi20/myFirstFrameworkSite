const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const getFavs = () => { try { return JSON.parse(localStorage.getItem('jdm-favs')) || []; } catch { return []; } };
const setFavs = a => { try { localStorage.setItem('jdm-favs', JSON.stringify(a)); } catch {} };

const cardHTML = (c, i) => `
  <article class="reveal group relative overflow-hidden rounded-lg border border-line bg-surface opacity-0 translate-y-6 transition duration-500 ease-out hover:-translate-y-1.5 hover:border-accent focus-within:border-accent motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none max-md:shrink-0 max-md:basis-[82%] max-md:snap-start" style="transition-delay:${i * 80}ms">
    <a href="gallery.html#${c.id}" aria-label="${c.brand} ${c.name}, ${c.year}" class="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#242733] to-[#14161c]">
      <span class="absolute inset-0 grid place-items-center p-4 text-center font-display text-3xl font-bold leading-none text-[#3a3e4c]">${c.name}</span>
      <img src="img/${c.id}.jpg" alt="${c.brand} ${c.name}" loading="lazy" onerror="this.remove()" class="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105">
    </a>
    <button data-id="${c.id}" aria-pressed="${getFavs().includes(c.id)}" aria-label="Save ${c.name} to favourites" class="heart absolute right-2 top-2 h-11 w-11 rounded-full bg-bg/70 text-xl text-muted transition hover:scale-110 aria-pressed:text-accent">\u2665</button>
    <div class="p-4">
      <h3 class="font-display text-2xl font-bold leading-none">${c.brand} ${c.name}</h3>
      <p class="mt-1 text-sm text-muted">${c.year}, ${c.drive}</p>
      <p class="mt-2 text-[.95rem]">${c.note}</p>
    </div>
  </article>`;

const favItemHTML = c => `
  <li><a href="gallery.html#${c.id}" class="flex justify-between gap-2 rounded border border-l-[3px] border-line border-l-accent bg-surface p-4 transition hover:bg-[#242733]"><b>${c.brand} ${c.name}</b><span class="text-muted">${c.year}</span></a></li>`;

function renderFeatured() {
  $('#featured').innerHTML = CARS.filter(c => c.featured).map(cardHTML).join('');
}
function renderFavs() {
  const list = CARS.filter(c => getFavs().includes(c.id));
  $('#favs').hidden = !list.length;
  $('#favlist').innerHTML = list.map(favItemHTML).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('.heart');
  if (!b) return;
  const f = getFavs(), id = b.dataset.id, on = !f.includes(id);
  setFavs(on ? [...f, id] : f.filter(x => x !== id));
  $$(`.heart[data-id="${id}"]`).forEach(h => h.setAttribute('aria-pressed', on));
  renderFavs();
});

const totals = {
  cars: CARS.length,
  brands: new Set(CARS.map(c => c.brand)).size,
  decades: new Set(CARS.map(c => Math.floor(c.year / 10))).size
};
function countUp(el) {
  const end = totals[el.dataset.count];
  if (reduce) { el.textContent = end; return; }
  const t0 = performance.now(), dur = 1500;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target;
  if (el.dataset.count) countUp(el);
  else {
    el.classList.remove('opacity-0', 'translate-y-6');
    setTimeout(() => (el.style.transitionDelay = '0s'), 900); 
  }
  io.unobserve(el);
}), { threshold: .3 });

renderFeatured();
renderFavs();
$$('.reveal, [data-count]').forEach(el => io.observe(el));

const burger = $('.burger'), menu = $('#menu');
const setMenu = open => {
  menu.classList.toggle('max-md:max-h-80', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('header')) setMenu(false); });

if (!reduce) {
  let tick = false;
  addEventListener('scroll', () => {
    if (tick || innerWidth < 768) return;
    tick = true;
    requestAnimationFrame(() => { document.documentElement.style.setProperty('--py', scrollY * .18 + 'px'); tick = false; });
  }, { passive: true });
}
