// Le Fil du Soin · interface, routes, composants et chorégraphie
import { A, PRACTICE, CARE, PLACES, STEPS, ORIENT, FAQ, NAV, ICONS } from './data.js';
import { coverageLookup, COVERAGE_TEXT, tabKey, wrap, parseRoute, suffixMin, progressAt, heartPoints } from './logic.js';
import { sampleCurve } from './thread.js';

const doc = document, H = doc.documentElement;
const $ = (s, r = doc) => r.querySelector(s), $$ = (s, r = doc) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = id => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
const RM = H.classList.contains('rm');
const MOB = () => matchMedia('(max-width: 760px)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const svgIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
function toast(m) { const t = doc.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').append(t); setTimeout(() => t.remove(), 3200); }
let lenis = null, world = null, hasG = false;

/* ═════════ ThreadNavigation : menu ouvert explicitement, image unique liée au lien actif ═════════ */
const menu = $('#menu'), tt = $('#tt');
$('#mlist').innerHTML = NAV.map((n, i) => `<li><a href="${n.route}" data-i="${i}"><span class="n">0${i + 1}</span><span class="l">${esc(n.label)}</span><span class="d">${esc(n.note)}</span></a></li>`).join('');
let menuImgs = false, back = null;
function menuImg(i) {
  if (!menuImgs) { $('#mimg').innerHTML = NAV.map((n, k) => `<img src="${A(n.img)}" alt="" data-k="${k}">`).join(''); menuImgs = true; }
  $$('#mimg img').forEach(im => im.classList.toggle('on', +im.dataset.k === i));
  $$('#mlist a').forEach(a => a.classList.toggle('act', +a.dataset.i === i));
}
$('#mlist').addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) { $('#mlist').classList.add('dim'); menuImg(+a.dataset.i); } });
$('#mlist').addEventListener('pointerleave', () => $('#mlist').classList.remove('dim'));
$('#mlist').addEventListener('focusin', e => { const a = e.target.closest('a'); if (a) menuImg(+a.dataset.i); });
const OUTSIDE = ['#main', '#fin', '.hd .brand', '.hd .hn', '.hd .ha .btn', '.skip'];
function openMenu() {
  back = doc.activeElement; menu.hidden = false; menu.classList.add('open'); tt.setAttribute('aria-expanded', 'true'); tt.setAttribute('aria-label', 'Fermer le menu');
  OUTSIDE.forEach(s => $$(s).forEach(el => el.inert = true)); doc.body.style.overflow = 'hidden'; H.classList.add('menu-open'); lenis && lenis.stop();
  const cur = NAV.findIndex(n => location.hash.startsWith(n.route)); menuImg(cur < 0 ? 0 : cur);
  setTimeout(() => $('#mlist a')?.focus(), 30);
}
function closeMenu(restore = true) {
  if (menu.hidden) return; menu.hidden = true; menu.classList.remove('open'); tt.setAttribute('aria-expanded', 'false'); tt.setAttribute('aria-label', 'Ouvrir le menu');
  OUTSIDE.forEach(s => $$(s).forEach(el => el.inert = false)); doc.body.style.overflow = ''; H.classList.remove('menu-open'); lenis && lenis.start();
  if (restore && back && doc.contains(back)) back.focus();
}
tt.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());
$('#mClose').addEventListener('click', () => closeMenu());
menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(false); });
doc.addEventListener('keydown', e => {
  if (menu.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
  if (e.key === 'Tab') { const f = [tt, ...$$('a, button', menu)].filter(x => !x.closest('[hidden]')); const i = f.indexOf(doc.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});

/* ═════════ Correspondance image → section (object-fit: cover) ═════════ */
function docRect(el) { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }
function mapper(stage, [iw, ih], doc_ = true) {
  const r = doc_ ? docRect(stage) : (() => { const b = stage.getBoundingClientRect(); return { x: 0, y: 0, w: b.width, h: b.height }; })();
  const img = $('.plate img', stage) || $('img', stage); const op = img ? getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100) : [.5, .5];
  const s = Math.max(r.w / iw, r.h / ih), ox = (r.w - iw * s) * (op[0] ?? .5), oy = (r.h - ih * s) * (op[1] ?? .5);
  return (x, y) => [r.x + ox + x * s, r.y + oy + y * s];
}

/* ═════════ 01 · Hero ═════════ */
const heroXf = { s: 1, tx: 0, ty: 0 };
function applyHeroXf() { const t = `translate(${heroXf.tx.toFixed(2)}px, ${heroXf.ty.toFixed(2)}px) scale(${heroXf.s.toFixed(4)})`; $('#heroPlate').style.transform = t; $('#hero .front').style.transform = t; }

/* ═════════ 02 · Galerie : GlassOrbit + CareEditorial (obturateur) ═════════ */
let care = 0;
const live = doc.createElement('p'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); $('#soins').append(live);
$('#ctabs').innerHTML = CARE.map((c, i) => `<button role="tab" id="tab-${c.id}" aria-controls="cpanel" aria-selected="false" tabindex="-1" data-i="${i}">${esc(c.title)}</button>`).join('');
$('#orbit').innerHTML = CARE.map((c, i) => `<button class="slab" tabindex="-1" data-i="${i}" aria-hidden="true">${svgIcon(c.icon)}</button>`).join('');
const slabel = doc.createElement('p'); slabel.className = 'slabel'; slabel.setAttribute('aria-hidden', 'true'); $('#careStage').append(slabel);
$('#cfig').innerHTML = `<img src="${A(CARE[0].img)}" alt="" class="base"><span class="cap">Illustration</span>`;
let shutterT = null;
function shutter(src) {
  const fig = $('#cfig'), base = $('img.base', fig);
  $$('.strip', fig).forEach(s => s.remove()); clearTimeout(shutterT);
  if (RM) { base.src = src; return; }
  const n = 5, wrapEl = doc.createElement('div'); wrapEl.className = 'strips';
  for (let i = 0; i < n; i++) { const s = doc.createElement('div'); s.className = 'strip'; s.style.cssText = `--i:${i};left:${i * 100 / n}%;width:${100 / n + .2}%`;
    s.innerHTML = `<img src="${src}" alt="" style="width:${n * 100}%;left:${-i * 100}%">`; wrapEl.append(s); }
  wrapEl.querySelectorAll('.strip').forEach(s => s.classList.add('strip')); fig.append(...wrapEl.children);
  requestAnimationFrame(() => requestAnimationFrame(() => $$('.strip', fig).forEach(s => s.classList.add('in'))));
  shutterT = setTimeout(() => { base.src = src; $$('.strip', fig).forEach(s => s.remove()); }, 900);
}
function setCare(i, { focus = false, announce = false } = {}) {
  i = wrap(i, CARE.length); const changed = i !== care; care = i; const c = CARE[i];
  $$('#ctabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  $('#cpanel').setAttribute('aria-labelledby', `tab-${c.id}`);
  $('#cpanel').innerHTML = `<h3>${esc(c.title)}</h3><p>${esc(c.line)}</p><a class="lnk" href="#/soins/${c.slug}">En savoir plus ${ico('i-arrow')}</a>`;
  $('#cCount').textContent = `${i + 1} sur ${CARE.length}`;
  if (changed || !$('#cfig img.base').getAttribute('src')?.includes(c.img)) shutter(A(c.img));
  if (focus) $(`#tab-${c.id}`).focus();
  if (announce) live.textContent = `${c.title}, ${i + 1} sur ${CARE.length}`;
  slabel.textContent = c.title;
  world && world.galleryActive(i);
  placeOrbit();
}
$('#ctabs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) setCare(+b.dataset.i); });
$('#ctabs').addEventListener('keydown', e => { const k = tabKey(e.key, care, CARE.length, !MOB()); if (k == null) return; e.preventDefault(); setCare(k, { focus: true }); });
$('#cPrev').onclick = () => setCare(care - 1, { announce: true });
$('#cNext').onclick = () => setCare(care + 1, { announce: true });
$('#orbit').addEventListener('click', e => { const b = e.target.closest('.slab'); if (b) setCare(+b.dataset.i, { announce: true }); });
// glissé horizontal facultatif ; le défilement vertical reste natif
(() => { let x0 = null, y0 = 0; const st = $('#careStage'); st.style.touchAction = 'pan-y';
  st.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  st.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) setCare(care + (dx < 0 ? 1 : -1), { announce: true }); }); })();
let careAnchor = [.62, .66];
function careLayout() {
  const st = $('#careStage'), mob = MOB();
  const m = mapper(st, mob ? [432, 768] : [1376, 768], false), [ax, ay] = mob ? m(311, 505) : m(865, 505), r = st.getBoundingClientRect();
  careAnchor = [ax / r.width, ay / r.height];
  world && world.galleryLayout(careAnchor, mob ? 1.35 : 1);
  placeOrbit();
}
function placeOrbit() {
  const st = $('#careStage'), r = st.getBoundingClientRect(), mob = MOB(), w = (mob ? .3 : .19) * r.height * 1.15 / 1.25;
  $$('#orbit .slab').forEach((b, i) => { const d = i - care, ad = Math.abs(d), on = mob ? ad < 1 : ad <= 1;
    b.classList.toggle('off', !on); b.style.setProperty('--x', `${(careAnchor[0] + d * (mob ? .7 : .19)) * 100}%`); b.style.setProperty('--y', `${(careAnchor[1] + ad * .02) * 100}%`);
    b.style.setProperty('--w', `${w * (ad ? .84 : 1)}px`); b.style.transform = `rotateY(${-d * 18}deg)`; b.style.zIndex = 10 - ad; });
}

/* ═════════ 03 · Deux lieux : Twin Place Reveal ═════════ */
let place = 'domicile';
const ISLANDS = { domicile: [344, 655], cabinet: [1054, 655] };
function placeLayout() { const m = mapper($('#placeStage'), [1376, 768], false); const W = $('#placeStage').clientWidth; $$('.pbtn').forEach(b => { const [x, y] = m(...ISLANDS[b.dataset.place]), hw = b.offsetWidth / 2 + 8; b.style.setProperty('--x', Math.min(Math.max(x, hw), W - hw) + 'px'); b.style.setProperty('--y', Math.min(y, $('#placeStage').clientHeight - 70) + 'px'); }); }
function inkReveal(img, ox, oy) {
  if (RM) return;
  const w = img.clientWidth, h = img.clientHeight, R = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) * 1.15, ph = Math.random() * 6, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 950), e = 1 - Math.pow(1 - k, 3), r = R * e; let d = '';
    for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = r * (1 + (.09 * Math.sin(5 * th + ph) + .05 * Math.sin(11 * th - ph * 1.7)) * (1 - e * .8)); d += (a ? 'L' : 'M') + (ox + Math.cos(th) * rr).toFixed(1) + ' ' + (oy + Math.sin(th) * rr).toFixed(1); }
    img.style.clipPath = `path("${d}Z")`; if (k < 1) requestAnimationFrame(step); else img.style.clipPath = ''; };
  requestAnimationFrame(step);
}
function setPlace(id, fromUser) {
  place = id; const p = PLACES[id];
  $$('.pbtn').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === id));
  const img = $('#placePlate img'); if (!RM) { img.style.translate = id === 'domicile' ? '1.4% 0' : '-1.4% 0'; img.style.scale = '1.035'; }
  $('#pdetail').innerHTML = `<figure class="reveal"><img src="${A(p.img)}" alt="${id === 'domicile' ? 'Illustration : une infirmière en visite chez une personne âgée' : 'Illustration : la façade d\'un cabinet en pierre et colombages'}"></figure>
    <div class="ptext"><p class="eyebrow">${esc(p.label)}</p><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><ul>${p.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn line" href="${p.route}">${id === 'domicile' ? 'Les soins à domicile' : 'Le cabinet'} ${ico('i-arrow')}</a></div>`;
  if (fromUser && !RM) { const im = $('#pdetail .reveal img'); requestAnimationFrame(() => inkReveal(im, id === 'domicile' ? im.clientWidth * .2 : im.clientWidth * .8, im.clientHeight * .5)); }
}
$$('.pbtn').forEach(b => b.addEventListener('click', () => setPlace(b.dataset.place, true)));

/* ═════════ 04 · Atlas : CoverageExplorer ═════════ */
$('#cov').addEventListener('submit', e => {
  e.preventDefault(); const r = coverageLookup(PRACTICE, $('#covIn').value), out = $('#covOut');
  out.className = 'covout ' + r.status;
  out.textContent = r.status === 'covered' ? COVERAGE_TEXT.covered(r.commune) : COVERAGE_TEXT[r.status];
});

/* ═════════ 05 · Parcours : CareSteps ═════════ */
const STONES = [[900, 352], [780, 440], [850, 505], [1010, 580]];
$('#steps').innerHTML = STEPS.map((s, i) => `<li data-i="${i}"><b>${esc(s.title)}</b><span>${esc(s.text)}</span></li>`).join('');
$('#stones').innerHTML = STEPS.map((s, i) => `<span class="stone" data-i="${i}">${i + 1}</span>`).join('');
function stonesLayout() { const m = mapper($('#parcours .stage'), [1344, 756], false); $$('.stone').forEach((el, i) => { const [x, y] = m(...STONES[i]); el.style.left = x + 'px'; el.style.top = (y - 6) + 'px'; }); }
function litSteps(n) { $$('#steps li').forEach((li, i) => li.classList.toggle('lit', i < n)); $$('.stone').forEach((s, i) => s.classList.toggle('lit', i < n)); }
$('#steps').addEventListener('pointerover', e => { const li = e.target.closest('li'); $$('.stone').forEach(s => s.classList.toggle('hl', li && s.dataset.i === li.dataset.i)); });
$('#steps').addEventListener('pointerleave', () => $$('.stone').forEach(s => s.classList.remove('hl')));
$('#ochips').innerHTML = ORIENT.map(o => `<button aria-pressed="false" data-o="${o.id}">${esc(o.label)}</button>`).join('');
$('#ochips').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true';
  $$('#ochips button').forEach(x => x.setAttribute('aria-pressed', on && x === b)); const o = ORIENT.find(x => x.id === b.dataset.o);
  $('#oout').innerHTML = on ? `<p>${esc(o.text)}</p><p>${o.links.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join('')}</p>` : ''; }); // choix éphémère, jamais stocké

/* ═════════ 06 · Équipe ═════════ */
$('#tcapBtn').addEventListener('click', e => { const b = e.currentTarget, open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); $('#tcap').hidden = !open; });

/* ═════════ 07 · FAQ (Highlighter) et 08 · Contact ═════════ */
const HL = 'M2 9 C 30 5, 60 11, 98 6';
function faqHTML(prefix, perma) {
  return FAQ.map(f => `<div class="qa" id="${prefix}-${f.id}"><h3><button aria-expanded="false" aria-controls="${prefix}-a-${f.id}" id="${prefix}-b-${f.id}"><span class="q">${esc(f.q)}<svg class="hl" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${HL}"/></svg></span><svg class="pm" aria-hidden="true"><use href="#i-plus"/></svg></button></h3>
    <div class="ans" id="${prefix}-a-${f.id}" role="region" aria-labelledby="${prefix}-b-${f.id}" hidden>${f.a.map(p => `<p>${esc(p)}</p>`).join('')}${perma ? `<a class="perma" href="#/informations-pratiques/${f.id}">Lien direct vers ce thème</a>` : ''}</div></div>`).join('');
}
function bindFaq(root) { root.addEventListener('click', e => { const b = e.target.closest('.qa button'); if (!b) return; const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); $('#' + b.getAttribute('aria-controls')).hidden = !open; }); }
$('#faqHome').innerHTML = faqHTML('h', true); bindFaq($('#faqHome'));
function contactHTML() {
  const v = x => x ? esc(x) : '<span class="todo">À renseigner — démonstration</span>';
  return `<p class="ktag">Coordonnées à renseigner — démonstration</p>
    <dl class="kdl"><div><dt>Téléphone du cabinet</dt><dd>${PRACTICE.phone ? `<a href="tel:${esc(PRACTICE.phone)}">${esc(PRACTICE.phone)}</a>` : v(null)}</dd></div>
    <div><dt>Adresse</dt><dd>${v(PRACTICE.address)}</dd></div><div><dt>Horaires</dt><dd>${PRACTICE.hours.length ? PRACTICE.hours.map(esc).join('<br>') : v(null)}</dd></div>
    <div><dt>Prise de rendez-vous</dt><dd>${PRACTICE.bookingUrl ? `<a href="${esc(PRACTICE.bookingUrl)}">Service de rendez-vous</a>` : 'Aucun service en ligne configuré'}</dd></div></dl>
    <div class="urgent" role="note"><svg aria-hidden="true"><use href="#i-phone"/></svg><div><strong>En cas d'urgence médicale, appelez le 15 ou le 112.</strong>Le cabinet n'assure pas de service d'urgence.
    <div class="tels"><a href="tel:15">Appeler le 15</a><a href="tel:112">Appeler le 112</a></div></div></div>`;
}
$('#contactBlock').innerHTML = contactHTML();

/* ═════════ Pages ═════════ */
const page = $('#page');
const backHome = `<a class="back" href="#/">${ico('i-prev')}Accueil</a>`;
const PAGES = {
  'soins'(path) {
    if (path[1]) { const c = CARE.find(x => x.slug === path[1]); if (!c) return null; const i = CARE.indexOf(c), nx = CARE[wrap(i + 1, 6)];
      return { title: c.title, light: false, html: `<div class="wrap">${`<a class="back" href="#/soins">${ico('i-prev')}Tous les soins</a>`}<div class="dhero"><div><p class="eyebrow">Les soins · ${i + 1} sur 6</p><h1>${esc(c.title)}</h1><p class="demo-tag">Famille de soins de démonstration</p>
        <p class="lede" style="margin-top:18px">${esc(c.line)}</p><div class="prose"><ul>${c.detail.map(d => `<li>${esc(d)}</li>`).join('')}</ul><p class="note">Ces informations sont générales et ne remplacent pas l'avis du professionnel qui vous suit. En cas d'urgence médicale, appelez le 15 ou le 112.</p></div>
        <div class="acts"><a class="btn" href="#/contact">Informations de contact ${ico('i-arrow')}</a><a class="btn line" href="#/soins/${nx.slug}">${esc(nx.short)} ${ico('i-next')}</a></div></div>
        <img src="${A(c.img)}" alt="Illustration : ${esc(c.title.toLowerCase())}, objets posés sur un plateau"></div></div>` }; }
    return { title: 'Les soins', html: `<div class="wrap">${backHome}<p class="eyebrow">Les soins</p><h1>Six familles <em>de soins</em></h1><p class="lede" style="margin-top:16px">Liste de démonstration. Seules les prestations confirmées par le cabinet seront publiées.</p>
      <div class="lens" id="lens">${CARE.map((c, i) => `<div class="band${i ? '' : ' on'}" data-i="${i}"><img src="${A(c.img)}" alt=""><span class="num" aria-hidden="true">0${i + 1}</span>
        <button class="bh" aria-expanded="${!i}" aria-controls="band-${c.id}"><span class="vl">${esc(c.short)}</span><span class="sr">${esc(c.title)}</span></button>
        <div class="bc" id="band-${c.id}"><h2>${esc(c.title)}</h2><p>${esc(c.line)}</p><a class="lnk" href="#/soins/${c.slug}">En savoir plus ${ico('i-arrow')}</a></div></div>`).join('')}</div>
      <div class="carelist">${CARE.map(c => `<a href="#/soins/${c.slug}">${esc(c.title)} ${ico('i-arrow')}</a>`).join('')}</div></div>`,
      bind(root) { const lens = $('#lens', root); const sel = i => $$('.band', lens).forEach((b, k) => { b.classList.toggle('on', k === i); $('.bh', b).setAttribute('aria-expanded', k === i); });
        lens.addEventListener('click', e => { const b = e.target.closest('.bh'); if (b) { sel(+b.closest('.band').dataset.i); $('.bc a', b.closest('.band')).focus({ preventScroll: true }); } });
        if (FINE) lens.addEventListener('pointerover', e => { const b = e.target.closest('.band'); if (b && !b.classList.contains('on')) sel(+b.dataset.i); }); } };
  },
  'a-domicile'() { const p = PLACES.domicile; return { title: 'À domicile', html: `<div class="wrap">${backHome}<p class="eyebrow">À domicile</p><h1>Les soins <em>viennent à vous</em></h1><p class="demo-tag">Modalités de démonstration</p>
    <div class="p2"><div class="prose"><p class="lede">${esc(p.text)}</p><h2>Ce qu'il faut savoir</h2><ul>${p.points.map(x => `<li>${esc(x)}</li>`).join('')}<li>Les soins à domicile se font sur prescription lorsque le soin l'exige.</li></ul>
    <h2>Secteur</h2><p>Le secteur d'intervention autour de Terres-de-Caux reste à confirmer. Vérifiez votre commune auprès du cabinet.</p><div class="acts"><a class="btn" href="#/contact">Informations de contact ${ico('i-arrow')}</a><a class="btn line" href="#/informations-pratiques/secteur">Secteur desservi</a></div></div>
    <div style="display:grid;gap:18px"><img src="${A('27-home-care')}" alt="Illustration : une infirmière échange avec une personne âgée, dans un intérieur normand"><div class="mini"><img src="${A('09-home-miniature')}" alt="" style="border-radius:0"></div></div></div></div>` }; },
  'au-cabinet'() { const p = PLACES.cabinet; return { title: 'Au cabinet', html: `<div class="wrap">${backHome}<p class="eyebrow">Au cabinet</p><h1>Un lieu calme, <em>au bourg</em></h1><p class="demo-tag">Lieu illustratif — aucune adresse réelle</p>
    <div class="p2"><div class="prose"><p class="lede">${esc(p.text)}</p><h2>Accès et horaires</h2><ul>${p.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>Ces informations seront publiées après confirmation par le cabinet.</p>
    <div class="acts"><a class="btn" href="#/contact">Informations de contact ${ico('i-arrow')}</a><a class="btn line" href="#/informations-pratiques/acces-horaires">Accès et horaires</a></div></div>
    <div style="display:grid;gap:18px"><img src="${A('08-clinic-exterior')}" alt="Illustration : façade d'un cabinet en pierre"><div class="mini"><img src="${A('10-clinic-miniature')}" alt="" style="border-radius:0"></div></div></div></div>` }; },
  'informations-pratiques'(path) { return { title: 'Informations pratiques', light: true, focusTheme: path[1], html: `<div class="wrap">${backHome}<p class="eyebrow">Informations pratiques</p><h1>L'essentiel, <em>sans détour</em></h1>
    <p class="urg-box">En cas d'urgence médicale, appelez le <a href="tel:15">15</a> ou le <a href="tel:112">112</a>.</p>
    <div class="acts" style="margin:0 0 26px"><button class="btn line sm" id="pPrint" style="color:var(--petroleum);box-shadow:inset 0 0 0 1px var(--petroleum)">${ico('i-print')}Imprimer</button><button class="btn line sm" id="pShare" style="color:var(--petroleum);box-shadow:inset 0 0 0 1px var(--petroleum)">${ico('i-link')}Copier le lien</button></div>
    <div class="faq" id="faqPage">${faqHTML('p', false)}</div></div>`,
    bind(root, r) { bindFaq($('#faqPage', root)); $('#pPrint', root).onclick = () => print(); $('#pShare', root).onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => toast('Lien copié'), () => toast('Copiez l\'adresse depuis la barre du navigateur'));
      if (r.focusTheme) { const b = $(`#p-b-${r.focusTheme}`, root); if (b) { b.setAttribute('aria-expanded', 'true'); $(`#p-a-${r.focusTheme}`, root).hidden = false; setTimeout(() => { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); }, 60); return true; } } } }; },
  'contact'() { return { title: 'Contact', html: `<div class="wrap">${backHome}<p class="eyebrow">Contact</p><h1>Informations <em>de contact</em></h1><div class="p2"><div>${contactHTML()}<p class="note">Aucun formulaire : ce site ne collecte aucune donnée. Ne décrivez pas vos symptômes par écrit sur un site internet.</p></div>
    <img src="${A('31-thread-sculpture')}" alt="" style="max-height:70vh;border-radius:50% 50% 22px 22px / 30% 30% 22px 22px"></div></div>` }; },
  'mentions-legales'() { return { title: 'Mentions légales', light: true, html: `<div class="wrap prose">${backHome}<p class="eyebrow">Mentions légales</p><h1>Mentions <em>légales</em></h1>
    <p>Ce site est un concept de démonstration. Le Fil du Soin est un cabinet fictif : aucun éditeur, aucun hébergeur et aucune identité professionnelle ne sont déclarés ici, et aucune de ces informations ne doit être inventée.</p>
    <h2>Avant toute publication</h2><ul><li>Identité de l'éditeur et du ou des professionnels, vérifiée.</li><li>Hébergeur et contact.</li><li>Conformité aux règles de communication de la profession (article R4312-68-1 du Code de la santé publique, recommandations de l'Ordre national des infirmiers).</li><li>Relecture par le cabinet et, si nécessaire, avis d'un conseil compétent.</li></ul>
    <p>Les images sont des illustrations générées pour ce concept. Elles ne représentent ni des personnes réelles, ni un lieu existant.</p></div>` }; },
  'confidentialite'() { return { title: 'Confidentialité', light: true, html: `<div class="wrap prose">${backHome}<p class="eyebrow">Confidentialité</p><h1>Vos <em>données</em></h1>
    <p>Ce site de démonstration ne collecte aucune donnée personnelle et ne contient ni formulaire, ni mesure d'audience, ni outil publicitaire, ni service tiers de suivi.</p>
    <p>La recherche de commune se fait sur votre appareil, sans envoi. Le choix d'orientation du parcours n'est conservé que le temps de la visite de la page.</p>
    <p>Seule votre préférence « Réduire les animations » peut être enregistrée dans votre navigateur, si vous l'activez.</p>
    <p>Une politique de confidentialité définitive devra correspondre à la configuration réelle du site publié.</p></div>` }; },
  'accessibilite'() { return { title: 'Accessibilité', light: true, html: `<div class="wrap prose">${backHome}<p class="eyebrow">Accessibilité</p><h1>Un site <em>pour tous</em></h1>
    <p>Toutes les informations sont disponibles en texte, sans dépendre des effets visuels. Le fil lumineux et les sculptures de verre sont décoratifs : chaque sélection a son équivalent en bouton.</p>
    <ul><li>Navigation complète au clavier, lien « Aller au contenu ».</li><li>Bouton « Réduire les animations » en pied de page ; le réglage du système est respecté.</li><li>Le site reste complet sans WebGL.</li></ul>
    <p>Aucun audit de conformité n'a été réalisé sur ce concept : la déclaration d'accessibilité reste à établir.</p>
    <img src="${A('28-thread-reference')}" alt="La sculpture de verre qui a servi de référence au fil" style="border-radius:22px;margin-top:24px"></div>` }; },
};

/* ═════════ Routes ═════════ */
const route = { name: 'home' };
function setNav(name) { $$('[data-nav]').forEach(a => a.dataset.nav === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $$('#mlist a').forEach(a => a.getAttribute('href') === '#/' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); }
function router() {
  const r = parseRoute(location.hash);
  if (r.anchor !== undefined) { if (route.name !== 'home') { showHome(); } const t = doc.getElementById(r.anchor); if (t) { if (r.anchor === 'main') { $('#main').focus(); } else goChapter(r.anchor); } return; }
  closeMenu(false);
  const name = r.path[0] || 'home', prev = route.name;
  if (name === 'home') { showHome(); if (prev !== 'home') { scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true }); } doc.title = 'Le Fil du Soin · Concept de démonstration'; setNav(''); return; }
  const fn = PAGES[name], res = fn ? fn(r.path) : null;
  const pg = res || { title: 'Page introuvable', html: `<div class="wrap nf">${backHome}<p class="eyebrow">Erreur 404</p><h1>Ce fil <em>ne mène nulle part.</em></h1><p class="lede">La page demandée n'existe pas.</p><div class="acts"><a class="btn" href="#/">Accueil</a><a class="btn line" href="#/contact">Informations de contact</a></div></div>` };
  route.name = name; $('#home').hidden = true; page.hidden = false; page.className = 'view page' + (pg.light ? ' light' : ''); page.innerHTML = pg.html; doc.body.classList.remove('home');
  world && world.setActive(false); hd.classList.add('scrolled');
  scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true });
  const handled = pg.bind && pg.bind(page, pg);
  if (!handled) { const h = $('h1', page); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  doc.title = `${pg.title} · Le Fil du Soin (démonstration)`; setNav(fn ? name : '');
  window.ScrollTrigger && ScrollTrigger.refresh();
}
function showHome() { if (route.name === 'home' && !$('#home').hidden) return; route.name = 'home'; page.hidden = true; page.innerHTML = ''; $('#home').hidden = false; doc.body.classList.add('home'); world && world.setActive(true); requestAnimationFrame(() => { relayout(); window.ScrollTrigger && ScrollTrigger.refresh(); }); }
addEventListener('hashchange', router);
function flowY(el) { return el.getBoundingClientRect().top + scrollY; }
function goChapter(id) { const el = doc.getElementById(id); if (!el) return; const y = flowY(el); if (lenis && !RM) lenis.scrollTo(y, { duration: 1.3 }); else scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); const f = $('h2, h1', el); if (f) { f.tabIndex = -1; setTimeout(() => f.focus({ preventScroll: true }), RM ? 0 : 900); } }
doc.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); if (route.name !== 'home') { location.hash = '#/'; setTimeout(() => goChapter(a.dataset.go), 120); } else goChapter(a.dataset.go); });
const rmBtn = $('#rmBtn'); rmBtn.setAttribute('aria-pressed', RM); rmBtn.textContent = RM ? 'Réactiver les animations' : 'Réduire les animations';
rmBtn.onclick = () => { try { localStorage.setItem('fds-rm', RM ? '0' : '1'); } catch (e) {} location.reload(); };

/* ═════════ En-tête ═════════ */
const hd = $('#hd');
function onScroll() { if (route.name === 'home') hd.classList.toggle('scrolled', scrollY > 40); updateProgress(); }

/* ═════════ Le fil : courbe maîtresse en coordonnées de document ═════════ */
let sm = null;
const D = {
  hero: { el: '#hero .stage', img: [1344, 756], pts: [[-80, 440], [160, 470], [330, 565], [520, 690], [760, 702], [960, 645], [1140, 612], [1300, 690], [1180, 800]] },
  care: { el: '#careStage', img: [1376, 768], pts: [[1220, -40], [1190, 150], [1120, 360], [990, 470], [865, 548], [700, 566], [540, 630], [500, 720], [560, 800]] },
  places: { el: '#placeStage', img: [1376, 768], pts: [[180, -40], [210, 300], [344, 590], [530, 578], ['heart', 688, 440, 210], [850, 578], [1054, 605], [1230, 720], [1260, 800]] },
  detail: { el: '#pdetail', f: [[.94, .05], [.97, .5], [.9, 1.02]] },
  terr: { el: '#territoire .stage', img: [1376, 768], pts: [[1180, -30], [1010, 190], [1150, 330], [910, 455], [1060, 610], [880, 800]] },
  breath: { el: '#breath', f: [[.62, -.05], [.4, .5], [.22, 1.05]] },
  path: { el: '#parcours .stage', img: [1344, 756], pts: [[1250, -20], [1180, 160], [1040, 270], [900, 345], [780, 432], [850, 498], [1010, 572], [1190, 680], [1060, 790]] },
  hidden: { el: '#equipe', f: [[.5, .1], [.5, .95]] },
  hidden2: { el: '#contact', f: [[.5, .1], [.5, .95]] },
  fin: { el: '#fscene', img: [1376, 768], pts: [[160, -30], [140, 140], [330, 300], [690, 252], [1040, 330], [1250, 300], [1300, 236]] },
};
const M = {
  hero: { el: '#hero .stage', f: [[-.06, .56], [.3, .6], [.62, .66], [.9, .69], [1.05, .82], [.6, 1.02]] },
  care: { el: '#careStage', f: [[.6, -.03], [.88, .35], [.55, .86], [.2, .93], [.03, 1.02]] },
  care2: { el: '#soins .cwrap', f: [[.025, .02], [.025, .98]] },
  ptitle: { el: '#lieux .ptitle', f: [[.03, .05], [.03, .95]] },
  places: { el: '#placeStage', img: [1376, 768], pts: [[150, -20], [250, 420], [344, 600], [530, 585], ['heart', 688, 455, 200], [850, 585], [1054, 610], [1230, 720], [1300, 790]] },
  detail: { el: '#pdetail', f: [[.975, .02], [.975, .98]] },
  terr: { el: '#territoire .stage', f: [[.96, -.02], [.7, .45], [.85, .8], [.4, 1.03]] },
  terr2: { el: '#territoire .tcol', f: [[.025, .02], [.025, .98]] },
  path: { el: '#parcours .stage', f: [[.03, -.02], [.4, .3], [.7, .55], [.55, .85], [.96, 1.03]] },
  path2: { el: '#parcours .scol', f: [[.975, .02], [.975, .98]] },
  hidden: { el: '#equipe', f: [[.5, .1], [.5, .95]] },
  fin: { el: '#fscene', f: [[.96, -.02], [.85, .2], [.4, .26], [.1, .38], [.3, .5], [.8, .46]] },
};
function buildThread() {
  if (!world || route.name !== 'home') return;
  const set = MOB() ? M : D, P = [];
  for (const k of Object.keys(set)) {
    const s = set[k], el = $(s.el); if (!el || !el.offsetParent && el.id !== 'pdetail') continue;
    const r = docRect(el), map = s.img ? mapper(el, s.img) : (x, y) => [r.x + x * r.w, r.y + y * r.h];
    for (const p of (s.pts || s.f)) {
      if (p[0] === 'heart') { const [, cx, cy, hs] = p; for (const [hx, hy] of heartPoints(28)) P.push(s.img ? map(cx + hx * hs, cy - .3 * hs + hy * hs) : (() => { const ww = hs * r.h; return [r.x + cx * r.w + hx * ww, r.y + cy * r.h - .3 * ww + hy * ww]; })()); }
      else P.push(map(p[0], p[1]));
    }
  }
  // dédoublonnage des points trop proches (jonctions de chapitres)
  const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 6);
  const pts = sampleCurve(Q, MOB() ? 4 : 5); world.setThread(pts); window.__thread = { n: Q.length, first: Q.slice(0, 3), built: performance.now(), heights: $$('#home > *').map(e => e.offsetHeight) };
  const ys = new Float64Array(pts.length / 2); for (let i = 0; i < ys.length; i++) ys[i] = pts[2 * i + 1]; sm = suffixMin(ys);
  updateProgress();
}
function updateProgress(now) { if (!sm || !world) return; world.setProgress(progressAt(sm, scrollY + innerHeight * (.8 + .25 * Math.max(0, 1 - scrollY / innerHeight))), now); }

/* ═════════ Mise en page dépendante des images ═════════ */
function footerLayout() {
  const w = $('#fword'), st = $('#fscene'), mob = MOB();
  w.style.fontSize = '100px'; const bw = mob ? Math.max(...[...w.children].map(s => s.getBoundingClientRect().width)) : w.getBoundingClientRect().width; const fs = Math.min(100 * innerWidth * (mob ? .86 : .84) / bw, mob ? 200 : 250); w.style.fontSize = fs + 'px';
  const m = mapper(st, mob ? [768, 1376] : [1376, 768], false), [, hy] = m(0, mob ? 1376 * .55 : 768 * .5);
  const i = doc.createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0'; w.lastElementChild.append(i); const bl = i.getBoundingClientRect().top - w.getBoundingClientRect().top; i.remove();
  w.style.top = (hy - bl) + 'px';
}
function relayout() { if (route.name !== 'home') return; careLayout(); placeLayout(); stonesLayout(); footerLayout(); buildThread(); }
let rq = 0; addEventListener('resize', () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => { relayout(); window.ScrollTrigger && ScrollTrigger.refresh(); }); });
doc.fonts && doc.fonts.ready.then(() => relayout());
addEventListener('load', () => relayout());
$('#fscene').addEventListener('pointermove', e => { if (RM) return; const r = $('#fword').getBoundingClientRect(); $('#fword').style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); $('#fword').style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });

/* ═════════ Chorégraphie ═════════ */
function motion() {
  const plain = () => addEventListener('scroll', onScroll, { passive: true });
  if (!hasG) { plain(); litSteps(STEPS.length); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (!RM && window.Lenis) { lenis = new Lenis({ duration: 1.1, smoothWheel: true }); lenis.on('scroll', () => { ScrollTrigger.update(); onScroll(); }); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); } else plain();
  ScrollTrigger.create({ trigger: '#parcours', start: 'top 70%', end: 'bottom 60%', onUpdate: s => litSteps(RM ? 4 : Math.min(4, Math.floor(s.progress * 4.4))), onLeave: () => litSteps(4) });
  if (RM) { litSteps(4); return; }
  // Hero : entrée par lignes, puis micro-dolly vers l'eau (scale ≤ 1,045) ; le texte suit le flux, sans masque
  gsap.from('#hT .ln > span', { yPercent: 105, duration: 1.1, stagger: .09, ease: 'expo.out', delay: .1 });
  gsap.from('.hcopy .sub, .hcopy .acts, .hcopy .eyebrow', { y: 14, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out', delay: .35 });
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => { heroXf.s = 1 + .045 * s.progress; heroXf.ty = -innerHeight * .03 * s.progress; applyHeroXf(); } });
  if (FINE && !MOB()) { let mx = 0, cx = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; }, { passive: true });
    gsap.ticker.add((t, dt) => { if (route.name !== 'home' || scrollY > innerHeight) return; const a = 1 - Math.exp(-6 * Math.min(dt, 50) / 1000); cx += (mx - cx) * a; heroXf.tx = -cx * innerWidth * .008; applyHeroXf(); }); }
  // Soins → lieux : translation latérale et élargissement
  gsap.fromTo('#placePlate', { xPercent: 4, scale: 1.08 }, { xPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#lieux', start: 'top bottom', end: 'top top', scrub: .6 } });
  // Lieux → atlas : élévation et ouverture du cadre
  gsap.fromTo('#terrPlate', { rotateX: 16, scale: 1.16, yPercent: 6 }, { rotateX: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#territoire', start: 'top bottom', end: 'top 15%', scrub: .6 } });
  gsap.fromTo('#breath img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#breath', start: 'top bottom', end: 'bottom top', scrub: true } });
  // Atlas → parcours : ralentissement
  gsap.fromTo('#pathPlate', { scale: 1.07 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#parcours', start: 'top bottom', end: 'top top', scrub: .8 } });
  // Parcours → équipe : apparition éditoriale
  gsap.fromTo('.tfig img', { clipPath: 'inset(12% 18% 12% 18% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: '#equipe', start: 'top 85%', end: 'top 25%', scrub: .6 } });
  // Contact → final : l'horizon s'élargit, le nom monte de l'horizon (lisible à l'arrêt)
  gsap.fromTo('#fscene .plate, #fscene .front', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#fscene', start: 'top bottom', end: 'bottom bottom', scrub: .8, onUpdate: () => {} } });
  gsap.fromTo('#fword', { yPercent: 22, opacity: .2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#fscene', start: 'top 85%', end: 'top 10%', scrub: .6 } });
  $$('#home .ch:not(.hero) .t2, .solid .t2').forEach(t => gsap.from(t, { y: 24, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%', once: true } }));
}

/* ═════════ WebGL à la demande ═════════ */
function webglOK() { try { const c = doc.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
async function initWorld() {
  const save = navigator.connection && navigator.connection.saveData;
  const forced = new URLSearchParams(location.search).get('q'); // ?q=high|balanced|lite : forcer un niveau pour les essais
  if (!webglOK() || save || forced === 'lite') { H.classList.add('lite'); return; }
  const mob = MOB(), tier = ['high', 'balanced'].includes(forced) ? forced : mob || (navigator.hardwareConcurrency || 4) < 4 ? 'balanced' : 'high';
  try {
    const m = await import('./gl/world.js');
    world = m.createWorld({ rm: RM, tier, mobile: mob,
      onTier: t => { if (t === 'lite' && world) { world.dispose(); world = null; H.classList.add('lite'); } },
      onLabel: p => { if (!p) { slabel.style.opacity = 0; return; } const r = $('#careStage').getBoundingClientRect(); slabel.style.opacity = 1; slabel.style.left = (p.x - r.left) + 'px'; slabel.style.top = (p.y - r.top) + 'px'; } });
    world.addPlate($('#hero .stage'), A(mob ? '23-hero-mobile' : '17-hero-clean'), mob ? [768, 1376] : [1344, 756],
      mob ? { horizon: .52, zone: [.5, 0, 1, .52] } : { horizon: .495, zone: [.36, 0, 1, .5] }, () => heroXf);
    world.initGallery($('#careStage'), A(mob ? '24-care-gallery-mobile' : '18-care-gallery'), mob ? [432, 768] : [1376, 768], CARE.map(c => ({ ...c, icon: ICONS[c.icon] })), { horizon: .55, active: care, onSelect: i => setCare(i, { announce: true }) });
    careLayout(); world.galleryActive(care); world.setActive(route.name === 'home');
    buildThread(); if (RM) updateProgress(true);
  } catch (err) { console.warn('WebGL indisponible, version statique', err); H.classList.add('lite'); world = null; }
}

/* ═════════ Polices : fichiers locaux, Google Fonts seulement s'ils manquent ═════════ */
doc.fonts && doc.fonts.load('300 20px "FS Serif"').then(f => { if (!f.length) { const l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@400;500;600&display=swap'; l.onload = () => setTimeout(relayout, 300); doc.head.append(l); } }).catch(() => {});

/* ═════════ Démarrage ═════════ */
setCare(0); setPlace('domicile', false); litSteps(0);
router(); relayout(); onScroll();
(window.__libs || Promise.resolve()).catch(() => {}).then(() => {
  hasG = !!(window.gsap && window.ScrollTrigger);
  motion(); onScroll();
  const go = () => initWorld();
  'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 800 }) : setTimeout(go, 200);
});
