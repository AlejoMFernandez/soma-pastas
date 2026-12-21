// SOMA · Pastas — intro, hero, atelier (WOW), carta vidriera, noches, galería y mapa.

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const fmt = n => '$' + Number(n).toLocaleString('es-AR');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- intro que desemboca en el hero ---------------- */
const intro = $('.intro'), heroA = $('.heroA');
let heroArrancado = false;
function arrancaHero() { if (heroArrancado) return; heroArrancado = true; heroA.classList.add('listo'); rotaPlatos(); }
const EASE = 'cubic-bezier(.7,0,.18,1)';
function tf(a, b) { a = a.getBoundingClientRect(); const r = b.getBoundingClientRect(); return `translate(${a.left - r.left}px,${a.top - r.top}px) scale(${a.width / r.width})`; }
function cerrarIntro() {
  if (!root.classList.contains('con-intro')) { arrancaHero(); return; }
  const celu = innerWidth < 768, ms = celu ? 820 : 950;
  const manosH = $('.heroA__manos'), somaH = $('.heroA__marca .svg-soma'), pl = $('.heroA__plato .pl'), tr = $('.heroA__marca .svg-tratt');
  const am = manosH.animate([
    { offset: 0, transformOrigin: '0 0', transform: tf($('.intro__manos svg'), manosH), clipPath: 'inset(0 0 0% 0)', opacity: 1 },
    { offset: .55, clipPath: 'inset(0 0 0% 0)', opacity: 1 },
    { offset: 1, transformOrigin: '0 0', transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0 0 44% 0)', opacity: 1 }], { duration: ms, easing: EASE, fill: 'both' });
  const as = somaH.animate([{ transformOrigin: '0 0', transform: tf($('.intro__soma svg'), somaH), opacity: 1 }, { transformOrigin: '0 0', transform: 'translate(0px,0px) scale(1)', opacity: 1 }], { duration: ms, easing: EASE, fill: 'both' });
  const ap = pl.animate([{ transform: 'translateY(38%) scale(.5) rotate(-80deg)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: ms + 150, delay: ms * .3, easing: 'cubic-bezier(.2,.8,.25,1.08)', fill: 'both' });
  const trI = $('.intro__tr svg'), trVis = trI && parseFloat(getComputedStyle(trI.parentElement).opacity) > .5;
  const at = trVis
    ? tr.animate([{ transformOrigin: '0 0', transform: tf(trI, tr), opacity: 1 }, { transformOrigin: '0 0', transform: 'translate(0px,0px) scale(1)', opacity: 1 }], { duration: ms, delay: 40, easing: EASE, fill: 'both' })
    : tr.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: ms * .55, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
  const atope = $('.tope').animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: ms * .5, easing: 'ease-out', fill: 'both' });
  intro.remove(); root.classList.remove('con-intro');
  setTimeout(arrancaHero, ms * .45);
  const todas = [am, as, ap, at, atope];
  Promise.all(todas.map(a => a.finished)).then(() => todas.forEach(a => a.cancel())).catch(() => {});
}
{
  const celu = innerWidth < 768, t0 = 0, minimo = celu ? 1350 : 1800;
  const platoListo = () => { const i = $('.heroA__plato img'); return (i.decode ? i.decode() : Promise.resolve()).catch(() => {}); };
  Promise.race([Promise.all([document.fonts.ready, platoListo()]), new Promise(r => setTimeout(r, celu ? 1450 : 2100))])
    .then(() => setTimeout(() => requestAnimationFrame(cerrarIntro), Math.max(0, minimo - (performance.now() - t0))));
}

/* el plato gira y cambia; la nota se reescribe */
const notas = ['pappardelle con pomarola', 'lasagna de la casa', 'rellenos con manteca de hierbas', 'bigoli con pomarola', '…y el plato limpio'];
function rotaPlatos() {
  $$('.heroA__plato img[data-src]').forEach(im => { im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-src'); });
  const imgs = $$('.heroA__plato img'), nota = $('.heroA__nota'), txt = $('.txt', nota); let i = 0;
  nota.classList.add('ve');
  if (reduce) return;
  setInterval(() => {
    if (document.hidden || !heroVisible) return;
    imgs[i].classList.remove('ve'); i = (i + 1) % imgs.length; imgs[i].classList.add('ve');
    nota.classList.remove('ve'); txt.style.opacity = 0;
    setTimeout(() => { txt.textContent = notas[i]; txt.style.opacity = 1; void nota.offsetWidth; nota.classList.add('ve'); }, 300);
  }, 3200);
}

/* ---------------- barra y menú ---------------- */
const tope = $('.tope');
let heroVisible = true;
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; tope.classList.toggle('solida', !e.isIntersecting); }, { rootMargin: '-70px 0px 0px 0px' }).observe(heroA);
const secLinks = $$('.tope__links a');
const ioSec = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; secLinks.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['mostrador', 'trattoria', 'noches', 'reservar', 'llegar'].forEach(id => { const s = document.getElementById(id); s && ioSec.observe(s); });

const menu = $('#menu'); let scrollY0 = 0;
function abrirMenu() { menu.classList.add('abierto'); scrollY0 = scrollY; document.body.style.overflow = 'hidden'; setTimeout(() => $('.menu__x').focus(), 50); }
function cerrarMenu() { menu.classList.remove('abierto'); document.body.style.overflow = ''; }
$('.tope__menu').addEventListener('click', abrirMenu);
$('.menu__x').addEventListener('click', cerrarMenu);
$$('#menu a').forEach(a => a.addEventListener('click', cerrarMenu));
addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarMenu(); cerrarVisor(); } });

/* ---------------- arrastre con el mouse en filas deslizables ---------------- */
function arrastre(el) {
  let x0 = 0, s0 = 0, activo = false, movio = false;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; activo = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft; });
  addEventListener('pointermove', e => { if (!activo) return; const dx = e.clientX - x0; if (!movio && Math.abs(dx) > 6) { movio = true; el.classList.add('arrastrando'); } if (movio) el.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => {
    if (!activo) return; activo = false;
    if (movio) {
      el.classList.remove('arrastrando');
      // el clic que sigue al arrastre no abre nada
      const corta = ev => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click', corta, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', corta, { capture: true }), 60);
    }
  });
  el.addEventListener('dragstart', e => e.preventDefault());
}
$$('.js-arrastre').forEach(arrastre);

/* ---------------- fotos de más abajo: se piden al acercarse ---------------- */
{
  const cargar = im => { if (im.dataset.lsrcset) im.srcset = im.dataset.lsrcset; im.src = im.dataset.lsrc; im.removeAttribute('data-lsrc'); };
  const lz = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cargar(e.target); lz.unobserve(e.target); } }), { rootMargin: '700px 700px' });
  $$('img[data-lsrc]').forEach(im => lz.observe(im));
}

/* ---------------- entradas al scroll ---------------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv2').forEach(e => io.observe(e));

/* ---------------- noches: afiches que se dan vuelta ---------------- */
$$('.afiche').forEach(b => b.addEventListener('click', () => { const v = b.classList.toggle('vuelta'); b.setAttribute('aria-pressed', v); }));

/* ---------------- galería + visor ---------------- */
const visor = $('.visor'), vImg = $('.visor__caja img'), fotos = $$('[data-galeria] button'); let vi = 0;
function mostrarFoto(i) { vi = (i + fotos.length) % fotos.length; const b = fotos[vi]; vImg.src = b.dataset.foto; vImg.alt = b.querySelector('img').alt; $('.js-cap').textContent = b.dataset.cap; }
function cerrarVisor() { if (!visor.classList.contains('abierto')) return; visor.classList.remove('abierto'); document.body.style.overflow = ''; }
fotos.forEach((b, i) => b.addEventListener('click', () => { mostrarFoto(i); visor.classList.add('abierto'); document.body.style.overflow = 'hidden'; $('.visor__x').focus(); }));
$('.visor__x').addEventListener('click', cerrarVisor);
visor.addEventListener('click', e => { if (e.target === visor || e.target.classList.contains('visor__caja')) cerrarVisor(); });
$('.js-vant').addEventListener('click', () => mostrarFoto(vi - 1)); $('.js-vsig').addEventListener('click', () => mostrarFoto(vi + 1));
addEventListener('keydown', e => { if (!visor.classList.contains('abierto')) return; if (e.key === 'ArrowRight') mostrarFoto(vi + 1); if (e.key === 'ArrowLeft') mostrarFoto(vi - 1); });

/* ---------------- reseñas: flechas ---------------- */
{
  const f = $('[data-resenas]'); const paso = () => (f.firstElementChild?.offsetWidth || 400) + 18;
  $('.js-ant').addEventListener('click', () => f.scrollBy({ left: -paso(), behavior: 'smooth' }));
  $('.js-sig').addEventListener('click', () => f.scrollBy({ left: paso(), behavior: 'smooth' }));
}

/* ---------------- horarios: abierto ahora ---------------- */
{
  const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
  const turnos = { 0: [[720, 960]], 3: [[720, 960], [1200, 1440]], 4: [[720, 960], [1200, 1440]], 5: [[720, 960], [1200, 1440]], 6: [[720, 960], [1200, 1440]] };
  const abierto = (turnos[d] || []).some(([a, b]) => m >= a && m < b);
  const est = $('.js-estado'); est.classList.toggle('cerrado', !abierto);
  $('span', est).textContent = abierto ? 'Abierto ahora' : 'Cerrado ahora · mirá los horarios';
  const dd = (d === 1 || d === 2) ? 1 : d;
  $$(`.js-horas [data-d="${dd}"]`).forEach(x => x.classList.add('hoy'));
}

/* ---------------- KIT: carta, encargo, reservas, panel ---------------- */
await new Promise(r => { const ya = () => (heroArrancado ? setTimeout(r, 250) : setTimeout(ya, 120)); ya(); });
const { initKit } = await import('../kit/kit.js?v=1');
const kit = await initKit({
  config: 'cliente.json',
  carrito: { label: 'Tu encargo', fab: false },
  badge: true,
  badgeTexto: 'Probá el panel del dueño',
  imagenes: { lqip: 'img/lqip.json' },
});

// contador del encargo en la barra
const KEY = 'kit:soma-pastas:carrito';
function contar(lineas) {
  if (!lineas) { try { lineas = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { lineas = []; } }
  const n = lineas.reduce((s, l) => s + (l.cant || 0), 0);
  $$('.js-n').forEach(b => { if (b.textContent != n) { b.textContent = n; const e = b.closest('.etq'); e.classList.remove('pum'); void e.offsetWidth; e.classList.add('pum'); } });
}
contar();
document.addEventListener('kit:carrito', e => contar(e.detail?.lineas));

// píldora del panel: no tapa el hero ni el atelier en el celu
{
  const pill = () => $('.kit-demo-pill');
  const tapan = new Set();
  const obs = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)); pill()?.classList.toggle('oculta', innerWidth < 1024 && tapan.size > 0); }, { threshold: .15 });
  [heroA, $('.atelier__mesa')].forEach(x => x && obs.observe(x));
}

const cats = await kit.store.getCategorias();
let prods = await kit.store.getProductos();
const dePor = id => prods.find(p => p.id === id);

/* ---------- el atelier: el paquete con su etiqueta ---------- */
const COLORES = { 's-pomarola': '#D7301F', 's-bolognesa': '#8A3A1E', 's-bechamel': '#F4ECD8', 's-hongos': '#9C7A54', 's-pesto': '#5C8A2E', 's-manteca': '#F1C84B', 's-pomarola-500': '#D7301F', 's-bolognesa-500': '#8A3A1E', 's-bechamel-500': '#F4ECD8' };
const SOMA = $('.heroA__marca .svg-soma').outerHTML, MANOS = $('.heroA__manos svg').outerHTML;
const bolsa = $('.bolsa'), pila = $('.bolsa__pila'), cont = $('.bolsa__cont'), chips = $('.chips'), filaS = $('.salsas__fila');
let P = [], S = [], cur = 0, salsa = 0;
const peso = p => (p.descripcion || '').match(/·\s*([\d.]+\s*g)/)?.[1] || (p.categoria === 'rellenas' ? '200 g' : '150 g');
const descr = p => (p.descripcion || '').replace(/\s*·\s*[\d.]+\s*g\s*$/, '');
function armarAtelier() {
  const elegida = P[cur]?.id;
  P = prods.filter(p => (p.categoria === 'rellenas' || p.categoria === 'simples') && p.disponible !== false);
  S = [{ id: '', nombre: 'Sin salsa', precio: 0 }, ...prods.filter(p => p.categoria === 'salsas' && !/-500$/.test(p.id) && p.disponible !== false)];
  cur = Math.max(0, P.findIndex(p => p.id === (elegida || 'pappardelle')));
  salsa = Math.min(salsa || S.findIndex(s => s.id === 's-pomarola'), S.length - 1); if (salsa < 0) salsa = 0;
  $$('.lista button').forEach(b => b.remove()); chips.innerHTML = '';
  ['rellenas', 'simples'].forEach(g => {
    const l = $(`.lista[data-grupo="${g}"]`), ej = P.find(p => p.categoria === g);
    if (ej) $('h3 b', l).textContent = `${peso(ej)} · ${fmt(ej.precio)}`;
    const sep = document.createElement('span'); sep.className = 'sep'; sep.textContent = g === 'rellenas' ? `Rellenas · ${ej ? peso(ej) : ''}` : `Simples · ${ej ? peso(ej) : ''}`; chips.appendChild(sep);
    P.forEach((p, i) => {
      if (p.categoria !== g) return;
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p.nombre.toLowerCase(); b.dataset.p = p.id;
      b.addEventListener('click', () => ir(i));
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && i !== cur) ir(i); });
      l.appendChild(b);
      const c = document.createElement('button'); c.type = 'button'; c.textContent = p.nombre.toLowerCase(); c.dataset.p = p.id; c.setAttribute('role', 'listitem'); c.addEventListener('click', () => ir(i)); chips.appendChild(c);
    });
  });
  filaS.innerHTML = '';
  S.forEach((s, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', COLORES[s.id] || 'transparent');
    b.innerHTML = `<i></i>${esc(s.nombre)}${s.precio ? ` <small>${fmt(s.precio)}</small>` : ''}`;
    b.setAttribute('aria-pressed', i === salsa);
    b.addEventListener('click', () => { salsa = i; $$('button', filaS).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); suma(); });
    filaS.appendChild(b);
  });
  pinta(0);
}
const cara = p => {
  const el = document.createElement('div'); el.className = 'bolsa__cara';
  el.innerHTML = `<div class="bolsa__plast"><img src="${esc(kit.asset(p.foto))}" decoding="async" alt="Paquete de ${esc(p.nombre)}" width="800" height="800" draggable="false"></div>
  <div class="etiqueta"><span class="etiqueta__at">Atelier de pastas</span>${SOMA}${MANOS}<span class="etiqueta__nom">${esc(p.nombre)}</span><span class="etiqueta__des">${esc(descr(p))}</span><span class="etiqueta__pre">${esc(peso(p))} · ${fmt(p.precio)}</span></div>`;
  return el;
};
function pinta(dir) {
  const p = P[cur]; if (!p) return;
  const nueva = cara(p), vieja = pila.lastElementChild;
  if (vieja && dir) {
    nueva.style.transform = `translateX(${dir * 60}%) rotate(${dir * 8}deg)`; nueva.style.opacity = 0; pila.appendChild(nueva);
    requestAnimationFrame(() => requestAnimationFrame(() => { nueva.style.transform = ''; nueva.style.opacity = 1; vieja.style.transform = `translateX(${-dir * 60}%) rotate(${-dir * 8}deg)`; vieja.style.opacity = 0; }));
    setTimeout(() => vieja.remove(), 520);
  } else { pila.innerHTML = ''; pila.appendChild(nueva); }
  cont.textContent = `${cur + 1} / ${P.length}`;
  $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p.id));
  const ch = chips.querySelector(`[data-p="${p.id}"]`);
  if (ch && chips.offsetParent) chips.scrollTo({ left: ch.offsetLeft - chips.clientWidth / 2 + ch.offsetWidth / 2, behavior: dir ? 'smooth' : 'auto' });
  suma();
}
function ir(i, dir) { bolsa.classList.add('tocada'); const d = dir || (i > cur ? 1 : -1); cur = (i + P.length) % P.length; pinta(d); }
function suma() { const p = P[cur], s = S[salsa]; if (!p) return; $('.atelier__suma').textContent = `${p.nombre}${s?.id ? ' + ' + s.nombre.toLowerCase() : ''} · ${fmt(p.precio + (s?.precio || 0))}`; }
{
  let x0 = null, dx = 0;
  bolsa.addEventListener('pointerdown', e => { if (e.target.closest('.bolsa__flecha')) return; x0 = e.clientX; dx = 0; bolsa.setPointerCapture(e.pointerId); const c = pila.lastElementChild; c && (c.style.transition = 'none'); });
  bolsa.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; const c = pila.lastElementChild; if (c) c.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; });
  const suelta = () => { if (x0 === null) return; const c = pila.lastElementChild; if (c) { c.style.transition = ''; c.style.transform = ''; } if (Math.abs(dx) > 50) ir(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); x0 = null; };
  bolsa.addEventListener('pointerup', suelta); bolsa.addEventListener('pointercancel', suelta);
  bolsa.addEventListener('dragstart', e => e.preventDefault());
  $('.bolsa__flecha--ant').addEventListener('click', () => ir(cur - 1, -1));
  $('.bolsa__flecha--sig').addEventListener('click', () => ir(cur + 1, 1));
  bolsa.tabIndex = 0; bolsa.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(cur + 1, 1); if (e.key === 'ArrowLeft') ir(cur - 1, -1); });
}
const av = $('.avisito'); let tav;
$('.js-sumar').addEventListener('click', e => {
  const p = P[cur], s = S[salsa]; if (!p) return;
  kit.carrito.agregar(p.id, 1, { origen: e.currentTarget });
  if (s?.id) kit.carrito.agregar(s.id, 1, { origen: e.currentTarget });
  av.textContent = `Listo: ${p.nombre.toLowerCase()}${s?.id ? ' con ' + s.nombre.toLowerCase() : ''} en tu encargo.`;
  av.classList.add('ve'); clearTimeout(tav); tav = setTimeout(() => av.classList.remove('ve'), 2400);
});

/* ---------- para completar ---------- */
const COMPLETAR = ['lasagna-carne', 'lasagna-hongos', 'canelones-ricotta', 'canelones-pollo', 's-pomarola-500', 's-bolognesa-500', 's-bechamel-500', 'tiramisu-llevar', 'flan-llevar'];
function armarCompletar() {
  const f = $('[data-completar]');
  f.innerHTML = COMPLETAR.map(dePor).filter(p => p && p.disponible !== false).map(p => `
    <article class="mini">
      ${p.foto && /postres/.test(p.categoria) ? `<div class="mini__foto"><img src="${esc(kit.asset(p.foto))}" alt="${esc(p.nombre)}" width="480" height="360" loading="lazy" draggable="false"></div>` : (/^s-/.test(p.id) ? `<div class="mini__frasco" style="--c:${COLORES[p.id] || '#E8B6A7'}" aria-hidden="true"><i></i></div>` : `<div class="mini__fuente" aria-hidden="true"><span>${esc(p.nombre.replace(/^(Lasagna|Canelones) /,''))}</span><i>${esc(p.nombre.split(' ')[0].toLowerCase())}</i></div>`)}
      <div class="mini__txt"><b>${esc(p.nombre)}</b><span>${esc(p.descripcion || '')}</span></div>
      <div class="mini__pie"><strong>${p.precio != null ? fmt(p.precio) : 'Consultar'}</strong>${p.precio != null ? `<div data-kit-qty="${esc(p.id)}"></div>` : ''}</div>
    </article>`).join('');
  kit.carrito.sync(f);
}

/* ---------- la trattoria: carta vidriera ---------- */
const SALSAS_SALON = [['bechamel', 'salsa blanca de manteca y leche', '#F4ECD8'], ['hongos', 'bechamel con hongos frescos salteados', '#9C7A54'], ['bolognesa', 'de carne de roastbeef picada', '#8A3A1E'], ['manteca', 'de salvia, romero, tomillo y orégano', '#F1C84B'], ['pesto', 'de albahaca, kale, nueces, ajo y sardo', '#5C8A2E'], ['pomarola', 'salsa de tomate perita', '#D7301F']];
const HOJAS = {
  cocina: [[{ c: 't-pastas', t: 'pasta a elección', sub: '+ salsa a elección', salsas: true }], [{ c: 't-entradas', t: 'para empezar' }, { c: 't-jueves', t: 'especial de jueves' }, { c: 't-compartir', t: 'para compartir', sub: 'para tres' }, { foto: 'img/milingui-480.webp', alt: 'Milingui: milanesa de pollo con linguine' }], [{ c: 't-menus', t: 'menús' }, { c: 't-postres', t: 'postres' }, { foto: 'img/focaccia-480.webp', alt: 'Focaccia con manteca de hierbas' }]],
  barra: [[{ c: 'b-vinos', t: 'carta de vinos' }], [{ c: 'b-copa', t: 'vino por copa' }, { c: 'b-cervezas', t: 'cervezas' }], [{ c: 'b-kombuchas', t: 'kombuchas eywa' }, { c: 'b-aguas', t: 'aguas y gaseosas' }]],
};
function precioHTML(p) {
  if (p.variantes?.length) return p.variantes.filter(v => v.precio != null).map(v => `<span class="it__p">${fmt(v.precio)}<small>${esc(v.nombre)}</small></span>`).join('');
  return `<span class="it__p">${p.precio != null ? fmt(p.precio) : 'Consultar'}</span>`;
}
function itemHTML(p) {
  if (p.variantes?.length) {
    return `<div class="it"><span class="it__n"><b>${esc(p.nombre)}</b></span><span class="it__d">${esc(p.descripcion || '')}</span></div>` +
      p.variantes.filter(v => v.precio != null).map(v => `<div class="it" style="padding-top:4px"><span class="it__d">· ${esc(v.nombre)}</span><span class="it__p">${fmt(v.precio)}</span></div>`).join('');
  }
  return `<div class="it"><span class="it__n"><b>${esc(p.nombre)}</b></span>${p.descripcion ? `<span class="it__d">${esc(p.descripcion)}</span>` : ''}<span class="it__p">${p.precio != null ? fmt(p.precio) : 'Consultar'}</span></div>`;
}
function armarVidriera() {
  Object.entries(HOJAS).forEach(([modo, cols]) => {
    const el = $(`[data-vid="${modo}"]`);
    el.innerHTML = cols.map(col => `<div class="vid__col">${col.map(g => {
      if (g.foto) return `<figure class="foto-plato"><img src="${g.foto}" alt="${esc(g.alt)}" width="480" height="480" loading="lazy" draggable="false"></figure>`;
      const items = prods.filter(p => p.categoria === g.c && p.disponible !== false);
      if (!items.length) return '';
      return `<div class="grupo"><h3>${esc(g.t)}${g.sub ? ` <small>${esc(g.sub)}</small>` : ''}</h3>${items.map(itemHTML).join('')}${g.salsas ? `<h3 style="margin-top:22px">+ salsa a elección <small>para cualquier pasta</small></h3><div class="salsalist">${SALSAS_SALON.map(([n, d, c]) => `<span title="${d}"><i style="--c:${c}"></i>${n}</span>`).join('')}</div>` : ''}</div>`;
    }).join('')}</div>`).join('');
  });
  puntos();
}
let modo = 'cocina';
function puntos() {
  const vid = $(`[data-vid="${modo}"]`), p = $('.puntos'), n = vid.children.length;
  p.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Hoja ${i + 1} de ${n}" ${i === 0 ? 'aria-current="true"' : ''}></button>`).join('');
  $$('button', p).forEach((b, i) => b.addEventListener('click', () => vid.scrollTo({ left: vid.children[i].offsetLeft - vid.offsetLeft - parseFloat(getComputedStyle(vid).paddingLeft) + vid.offsetLeft, behavior: 'smooth' })));
}
$$('.vid').forEach(vid => vid.addEventListener('scroll', () => {
  if (vid.hidden) return; const cols = [...vid.children]; if (!cols.length) return;
  const i = cols.reduce((m, c, k) => Math.abs(c.offsetLeft - vid.offsetLeft - vid.scrollLeft) < Math.abs(cols[m].offsetLeft - vid.offsetLeft - vid.scrollLeft) ? k : m, 0);
  $$('.puntos button').forEach((b, k) => b.toggleAttribute('aria-current', k === i));
}, { passive: true }));
$$('.modo button').forEach(b => b.addEventListener('click', () => {
  modo = b.dataset.modo;
  $$('.modo button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.vid').forEach(v => { v.hidden = v.dataset.vid !== modo; });
  const v = $(`[data-vid="${modo}"]`); v.scrollLeft = 0;
  v.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
  puntos();
}));

function todo() { armarAtelier(); armarCompletar(); armarVidriera(); }
// los paquetes se precargan de a poco, así pasar de pasta es instantáneo
setTimeout(() => P.forEach(p => { const i = new Image(); i.decoding = 'async'; i.src = kit.asset(p.foto); }), 1500);
todo();
// si el dueño edita la carta en /admin, la web se actualiza sola
kit.store.onChange?.(async () => { prods = await kit.store.getProductos(); todo(); });
