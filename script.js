/* =========================================================
   Bruno Esposto — script
   ========================================================= */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;

/* ---------- Marcas del carrusel ----------
   [archivo, nombre, ancho, alto, alto en pantalla, brillo]

   Los PNG estan recortados al logo: cero aire transparente alrededor.
   Importa, porque el CSS le da la altura a la CAJA del archivo: si el
   archivo tiene 70% de aire --como venia el de OSDE, 213x160 de caja
   para un logo de 161x64-- el logo se dibuja a menos de la mitad de alto
   que el de al lado y la tira queda despareja.

   ALTO EN PANTALLA: medido, no a ojo. Conte la tinta real de cada
   archivo (pixeles opacos pesados por su alpha) y escale cada logo para
   que todos tengan la misma cantidad. No alcanza con darles el mismo
   alto: un emblema compacto y un wordmark largo al mismo alto no pesan
   igual a la vista.

   BRILLO: los logos venian de 0 (Axe, negro puro) a 187 (bplay, casi
   blanco). El CSS los pasa a gris igual, pero un gris claro sobre crema
   no se ve. Este factor los lleva a todos al mismo tono. Va como filtro
   en el <img> y no tocando el PNG, asi el archivo conserva el color real
   de la marca por si hace falta en otro lado. */
const MARCAS = [
  ['uala',           'Ualá',             286,  66, 27, 1   ],
  ['iol',            'IOL',              664, 158, 38, 0.55],
  ['ypf',            'YPF',              482, 121, 29, 0.73],
  ['osde',           'OSDE',             161,  64, 31, 1   ],
  ['swiss-medical',  'Swiss Medical',    502, 126, 35, 0.81],
  ['enterogermina',  'Enterogermina',    911, 160, 26, 0.32],
  ['head-shoulders', 'Head & Shoulders',1313, 160, 30, 0.87],
  ['coto',           'Coto',             508, 136, 31, 0.77],
  ['chery',          'Chery',            282, 153, 42, 0.44],
  ['axe',            'Axe',              269,  60, 25, 1   ],
  ['buscapina',      'Buscapina',        301, 106, 32, 0.33],
  ['mostaza',        'Mostaza',          133, 121, 49, 0.75],
  ['gadnic',         'Gadnic',           678, 102, 26, 1   ],
  ['dean-dennys',    'Dean & Dennys',    292, 160, 49, 1   ],
  ['bensimon',       'Bensimon',        1108, 160, 35, 1   ],
  ['cat',            'CAT',              267, 144, 38, 1   ],
  ['bplay',          'Bplay',            533, 160, 38, 0.29],
];
/* Sin loading="lazy" a proposito. El navegador sólo baja una imagen
   diferida cuando su caja entra en pantalla, y la tira se duplica para
   dar la vuelta: la segunda copia tardaba en bajar y en el medio se veian
   huecos en blanco donde faltaba un logo. Son diez PNG chicos.
*/
(function marquee() {
  const html = MARCAS.map(([slug, name, w, h, px, br]) =>
    `<li><img src="assets/img/logos/${slug}.png" alt="${name}" width="${w}" height="${h}" decoding="async" style="--logo-h:${px}px;--logo-b:${br}"></li>`
  ).join('');
  document.querySelectorAll('.marquee__row').forEach((row, i) => {
    row.innerHTML = html;
    if (i) row.querySelectorAll('img').forEach(img => (img.alt = ''));
  });
})();

/* ---------- Entrada del hero: una sola secuencia ---------- */
addEventListener('load', () => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded')));
setTimeout(() => document.documentElement.classList.add('is-loaded'), 1600); // por si tarda una fuente

/* ---------- Observador genérico ---------- */
function onView(els, cb, opts = { rootMargin: '0px 0px -12% 0px', threshold: .15 }) {
  if (!('IntersectionObserver' in window)) { els.forEach(cb); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } }), opts);
  els.forEach(el => io.observe(el));
}

/* Recuadros que se dibujan */
onView(document.querySelectorAll('[data-draw]'), el => el.classList.add('is-drawn'), { threshold: .6 });

/* Grilla de videos y pasos: entran una vez, escalonados */
document.querySelectorAll('.reel, .step, .guarantee, .about__text, .chips').forEach((el, i, all) => el.classList.add('rise'));
document.querySelectorAll('.reels .reel').forEach((el, i) => el.style.setProperty('--rd', (i % 4) * 90 + 'ms'));
document.querySelectorAll('.steps .step').forEach((el, i) => el.style.setProperty('--rd', i * 120 + 'ms'));
onView(document.querySelectorAll('.rise'), el => el.classList.add('is-in'));

/* Ilustraciones: arrancan cuando se ven */
onView(document.querySelectorAll('[data-live]'), el => setTimeout(() => el.classList.add('is-live'), 250), { threshold: .45 });

/* ---------- Contadores ---------- */
onView(document.querySelectorAll('[data-count]'), el => {
  if (reduce) return;
  const to = +el.dataset.count, pre = el.dataset.prefix || '', t0 = performance.now() + 500, dur = 1300;
  el.textContent = pre + '0';
  const step = now => {
    const p = Math.max(0, Math.min(1, (now - t0) / dur));
    el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, { threshold: .5 });

/* ---------- Código de tiempo del hero ---------- */
(function timecode() {
  const tc = document.getElementById('tc'), v = document.querySelector('.hero video');
  if (!tc || !v) return;
  const fmt = s => { const f = Math.floor((s % 1) * 30); s = Math.floor(s); return `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}:${String(f).padStart(2, '0')}`; };
  let base = 0, last = 0;
  const tick = () => { const t = v.currentTime; if (t < last) base += last; last = t; tc.textContent = fmt(base + t); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();

/* ---------- Inclinación sutil del celular del hero ---------- */
(function tilt() {
  const vf = document.querySelector('[data-tilt]'), hero = document.getElementById('hero');
  if (!vf || reduce || !canHover) return;
  let raf;
  hero.addEventListener('mousemove', e => {
    const r = vf.getBoundingClientRect(), x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => (vf.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`));
  });
  hero.addEventListener('mouseleave', () => (vf.style.transform = ''));
})();

/* ---------- Nav: fondo, progreso, sección actual y WhatsApp ---------- */
(function nav() {
  const nav = document.getElementById('nav'), bar = nav.querySelector('.nav__progress span');
  const wa = document.querySelector('.wa'), hero = document.getElementById('hero'), fin = document.getElementById('contacto');
  const giant = document.querySelector('.foot__giant');
  const links = [...nav.querySelectorAll('.nav__links a')];
  let finVisible = false;
  if (fin && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { finVisible = e.isIntersecting; tick(); }, { threshold: .05 }).observe(fin);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(s => io.observe(s));
  }
  function tick() {
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-solid', scrollY > 30);
    bar.style.setProperty('--p', max > 0 ? scrollY / max : 0);
    wa.classList.toggle('is-on', scrollY > hero.offsetHeight * .8 && !finVisible);
    if (giant) { const r = giant.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height * .8))); giant.style.setProperty('--fill', (p * 100).toFixed(1) + '%'); }
  }
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
})();

/* ---------- Pestañas por rubro con píldora ---------- */
(function tabs() {
  const wrap = document.querySelector('.tabs'), pill = wrap.querySelector('.tabs__pill');
  const tabs = [...wrap.querySelectorAll('.tab')], reels = [...document.querySelectorAll('.reel')];
  const place = t => { pill.style.width = t.offsetWidth + 'px'; pill.style.transform = `translateX(${t.offsetLeft}px)`; };
  const on = () => tabs.find(t => t.classList.contains('is-on'));
  /* Los reels con data-extra arrancan escondidos: en "Todos" van solo los
     destacados, y los extra aparecen al filtrar por su rubro. */
  reels.forEach(r => r.hasAttribute('data-extra') && r.classList.add('is-hidden'));
  requestAnimationFrame(() => place(on()));
  addEventListener('resize', () => place(on()));
  document.fonts && document.fonts.ready.then(() => place(on()));

  tabs.forEach(t => t.addEventListener('click', () => {
    if (t.classList.contains('is-on')) return;
    tabs.forEach(x => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
    place(t);
    t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    const f = t.dataset.filter;
    reels.forEach(r => { r.classList.add('is-out'); const v = r.querySelector('video'); v.pause(); r.classList.remove('is-playing'); });
    setTimeout(() => {
      reels.forEach(r => r.classList.toggle('is-hidden', f === 'all' ? r.hasAttribute('data-extra') : r.dataset.cat !== f));
      requestAnimationFrame(() => requestAnimationFrame(() => reels.forEach(r => r.classList.remove('is-out'))));
    }, reduce ? 0 : 280);
  }));
})();

/* ---------- Videos: visor, REC y sonido ---------- */
(function reels() {
  const btn = document.getElementById('sound'), txt = btn.querySelector('.sound__txt');
  let soundOn = false;
  const corners = '<span class="vf__c vf__c--tl"></span><span class="vf__c vf__c--tr"></span><span class="vf__c vf__c--bl"></span><span class="vf__c vf__c--br"></span>';
  const fmt = s => `00:00:${String(Math.floor(s)).padStart(2, '0')}`;

  const paint = () => { btn.dataset.state = soundOn ? 'on' : 'off'; btn.setAttribute('aria-pressed', String(soundOn)); txt.textContent = soundOn ? 'Silenciar' : 'Activar sonido'; };
  const stopAll = except => document.querySelectorAll('.reel.is-playing').forEach(o => { if (o !== except) { o.classList.remove('is-playing'); o.querySelector('video').pause(); } });
  const play = (fig, v) => { stopAll(fig); v.muted = !soundOn; fig.classList.add('is-playing'); const p = v.play(); p && p.catch(() => { v.muted = true; v.play().catch(() => {}); }); };
  const stop = (fig, v) => { v.pause(); fig.classList.remove('is-playing'); };

  document.querySelectorAll('.reel').forEach(fig => {
    const v = fig.querySelector('video'), ph = fig.querySelector('.phone');
    fig.insertAdjacentHTML('afterbegin', corners);
    ph.insertAdjacentHTML('beforeend', '<span class="play" aria-hidden="true"></span><div class="osd" aria-hidden="true"><span class="osd__rec"><i></i>REC</span><span class="osd__tc">00:00:00</span></div>');
    const tc = ph.querySelector('.osd__tc');
    v.addEventListener('timeupdate', () => (tc.textContent = fmt(v.currentTime)));
    if (canHover) { fig.addEventListener('mouseenter', () => play(fig, v)); fig.addEventListener('mouseleave', () => stop(fig, v)); }
    fig.addEventListener('click', () => (v.paused ? play(fig, v) : stop(fig, v)));
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); v.paused ? play(fig, v) : stop(fig, v); } });
  });

  // en celular: si el video sale de pantalla, se pausa
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) { const f = e.target; f.classList.remove('is-playing'); f.querySelector('video').pause(); } }), { threshold: .2 });
    document.querySelectorAll('.reel').forEach(f => io.observe(f));
  }

  btn.addEventListener('click', () => { soundOn = !soundOn; paint(); document.querySelectorAll('.reel video').forEach(v => { if (!v.paused) v.muted = !soundOn; }); });
  paint();
})();
