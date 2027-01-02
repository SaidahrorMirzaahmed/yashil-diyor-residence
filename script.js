// Prices and room areas: edit here when they change.
// Each room is [name, m², outline on the plan image in its own pixels].
const MENEJER = 'https://t.me/Menejer_yashildiyor';
const XONADONLAR = {
  2: {
    maydon: 70, reja: 'images/reja-2.jpg', olcham: [800, 766],
    narx: { tayyor: 560000000, qurilish: 525000000 },
    xonalar: [
      ['Kirish yo‘lagi', 14.92, '72,40 295,40 295,219 513,219 513,312 72,312'],
      ['Oshxona', 12.65, '72,326 281,326 281,672 72,672'],
      ['Mehmonxona', 16.8, '527,218 754,218 754,606 527,606'],
      ['Yotoqxona', 11.17, '299,326 513,326 513,606 299,606'],
      ['Dush xonasi', 3.3, '326,38 433,38 433,191 326,191'],
      ['Hojatxona', 1.98, '447,64 526,64 526,191 447,191'],
      ['Balkon', 3.83, '324,643 600,643 600,668 566,708 324,708'],
    ],
  },
  3: {
    maydon: 80, reja: 'images/reja-3.jpg', olcham: [800, 716],
    narx: { tayyor: 640000000, qurilish: 600000000 },
    xonalar: [
      ['Mehmonxona va yo‘lak', 22.23, '404,62 590,62 590,582 404,582 404,280 232,280 232,206 404,206'],
      ['Yotoqxona', 16.8, '44,206 222,206 222,524 44,524'],
      ['Bolalar xonasi', 11.2, '232,291 396,291 396,524 232,524'],
      ['Oshxona', 9.9, '600,346 758,346 758,582 600,582'],
      ['Hojatxona', 1.98, '214,84 278,84 278,186 214,186'],
      ['Dush xonasi', 1.9, '289,62 377,62 377,186 289,186'],
      ['Balkon', 3.83, '166,554 376,554 376,608 196,608 166,580'],
    ],
  },
};

const $ = (id) => document.getElementById(id);
const som = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0so‘m';
const kv = (n) => n.toFixed(2).replace('.', ',') + ' m²';
const xabar = (matn) => `${MENEJER}?text=${encodeURIComponent(matn)}`;

// Floor plan: pointing at a room (or its row in the list) lifts it and names it.
const svgEl = (tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
};
let yoq = () => {}; // clears the current highlight
let chizilgan = null;
function rejaChiz(x) {
  if (chizilgan === x) return;
  chizilgan = x;
  const [w, h] = x.olcham, svg = $('reja-svg'), quti = $('reja-quti'), nomi = $('reja-nom');
  const joylar = [], qatorlar = [];
  let tanlangan = -1;
  const yoqish = (i) => {
    if (i === tanlangan) return;
    tanlangan = i;
    joylar.forEach((g, n) => g.classList.toggle('on', n === i));
    qatorlar.forEach((q, n) => q.classList.toggle('on', n === i));
    quti.classList.toggle('active', i >= 0);
    if (i < 0) return;
    const [nom, m, shakl] = x.xonalar[i];
    const b = document.createElement('b');
    b.textContent = nom;
    nomi.replaceChildren(b, kv(m));
    const p = shakl.split(' ').map((s) => s.split(',').map(Number));
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const past = Math.min(...ys) < h * 0.2; // rooms along the top edge get the label underneath
    const k = quti.clientWidth / w, kh = quti.clientHeight, yarim = nomi.offsetWidth / 2;
    const bosh = (kh - h * k) / 2;
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2 * k;
    nomi.style.left = `${Math.min(Math.max(cx, yarim), quti.clientWidth - yarim)}px`;
    nomi.style.top = `${bosh + (past ? Math.max(...ys) * k + 10 : Math.min(...ys) * k - 10 - nomi.offsetHeight)}px`;
  };
  yoq = () => yoqish(-1);
  yoq();
  quti.classList.remove('active');

  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const defs = svgEl('defs', {}), parda = svgEl('rect', { class: 'veil', width: w, height: h });
  const nishonlar = svgEl('g', {});
  x.xonalar.forEach(([nom, m, shakl], i) => {
    const clip = svgEl('clipPath', { id: `xona-${i}` });
    clip.append(svgEl('polygon', { points: shakl }));
    defs.append(clip);
    const g = svgEl('g', { class: 'room' }), ichi = svgEl('g', { 'clip-path': `url(#xona-${i})` });
    ichi.append(svgEl('image', { href: x.reja, width: w, height: h }));
    g.append(ichi, svgEl('polygon', { points: shakl, class: 'edge' }));
    joylar.push(g);
    const nishon = svgEl('polygon', { points: shakl, class: 'hit' });
    nishon.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') yoqish(i); });
    nishon.addEventListener('click', () => yoqish(i));
    nishonlar.append(nishon);

    const li = document.createElement('li'), q = document.createElement('button'), b = document.createElement('b');
    q.type = 'button';
    b.textContent = kv(m);
    q.append(nom, b);
    q.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') yoqish(i); });
    q.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') yoq(); });
    q.addEventListener('focus', () => yoqish(i));
    q.addEventListener('blur', () => yoq());
    q.addEventListener('click', () => yoqish(i));
    li.append(q);
    qatorlar.push(q);
  });
  svg.replaceChildren(defs, parda, ...joylar, nishonlar);
  $('f-xonalar').replaceChildren(...qatorlar.map((q) => q.parentNode));
}
$('reja-svg').addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') yoq(); });
$('reja-svg').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.target.classList.contains('hit')) yoq(); });
document.addEventListener('click', (e) => { if (!e.target.closest('#reja-svg, #f-xonalar')) yoq(); });
addEventListener('resize', () => yoq());

function xonadon() {
  const f = new FormData($('tanlov'));
  const son = f.get('xona'), blok = f.get('blok'), x = XONADONLAR[son];
  const tayyor = blok === 'tayyor';
  $('reja').src = x.reja;
  $('reja').alt = `${son} xonali xonadon rejasi`;
  $('f-nom').textContent = `${son} xonali xonadon, ${x.maydon} m²`;
  $('f-holat').textContent = `${tayyor ? 'Tayyor' : 'Qurilayotgan'} blokda, yevrota’mir bilan`;
  rejaChiz(x);
  $('f-narx').textContent = som(x.narx[blok]);
  $('f-tolov').textContent = tayyor ? 'Naqd pul, ipoteka krediti yoki subsidiya' : `Bo‘lib to‘lash: boshlang‘ich to‘lov ${som(x.narx[blok] * 0.3)}`;
  $('f-savol').href = xabar(`Assalomu alaykum! ${son} xonali, ${x.maydon} m² xonadon (${tayyor ? 'tayyor' : 'qurilayotgan'} blok) haqida ma’lumot bera olasizmi?`);
}
$('tanlov').addEventListener('change', xonadon);
xonadon();

function hisob() {
  const narx = +$('c-uy').value, foiz = +$('c-foiz').value, oy = +$('c-oy').value;
  const bosh = narx * foiz / 100;
  $('o-foiz').textContent = `${foiz}%, ${som(bosh)}`;
  $('o-oy').textContent = `${oy} oy`;
  $('o-oylik').textContent = som((narx - bosh) / oy);
}
$('hisob').addEventListener('input', hisob);
$('hisob').addEventListener('submit', (e) => e.preventDefault());
hisob();

$('ariza').addEventListener('submit', (e) => {
  e.preventDefault();
  const ism = $('a-ism').value.trim(), tel = $('a-tel').value.trim();
  if (tel.replace(/\D/g, '').length < 9) {
    $('a-xato').textContent = 'Telefon raqamini to‘liq kiriting, masalan +998 90 123 45 67.';
    $('a-tel').focus();
    return;
  }
  $('a-xato').textContent = '';
  window.open(xabar(`Assalomu alaykum! Ismim ${ism}. Menga qo‘ng‘iroq qiling: ${tel}`), '_blank', 'noopener');
});

const btn = document.querySelector('.menu-btn'), nav = $('menyu');
const menyu = (ochiq) => { nav.classList.toggle('open', ochiq); btn.setAttribute('aria-expanded', ochiq); };
btn.addEventListener('click', () => menyu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) menyu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menyu(false); });

// Opening: the building stays put and eases closer while the page slides over it.
// One scroll, swipe or key press plays the whole move, so it never rests halfway.
const hero = document.querySelector('.hero'), varaq = document.querySelector('.sheet'), asosiy = $('bosh');
const jonli = matchMedia('(min-height: 560px) and (prefers-reduced-motion: no-preference)');
const chegara = () => Math.round(varaq.getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight);
let kadr = 0;      // running animation frame, 0 when idle
let tugadi = 0;    // when the last glide finished
let oldingiY = scrollY, yonalish = 1, tinch = 0, barmoq = false;

function sirpan(maqsad) {
  cancelAnimationFrame(kadr);
  clearTimeout(tinch);
  const bosh = scrollY, yol = maqsad - bosh, t0 = performance.now();
  const davom = 450 + 500 * Math.min(Math.abs(yol) / chegara(), 1);
  const qadam = (t) => {
    const k = Math.min(Math.max((t - t0) / davom, 0), 1);
    const e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    scrollTo({ top: bosh + yol * e, behavior: 'instant' });
    if (k < 1) kadr = requestAnimationFrame(qadam);
    else { kadr = 0; tugadi = performance.now(); }
  };
  kadr = requestAnimationFrame(qadam);
}
const toxta = () => { cancelAnimationFrame(kadr); kadr = 0; };
// Where a move in this direction should glide to, or null to leave scrolling alone.
const qayerga = (past) => {
  const c = chegara();
  if (past) return scrollY < c - 2 ? c : null;
  return scrollY > 0 && scrollY <= c + 2 ? 0 : null;
};

let songgiGildirak = 0, songgiKuch = 0, inersiya = false;
addEventListener('wheel', (e) => {
  if (!jonli.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
  const hozir = performance.now(), kuch = Math.abs(e.deltaY);
  const yangi = hozir - songgiGildirak > 120 || kuch > songgiKuch * 1.6 + 8;
  songgiGildirak = hozir; songgiKuch = kuch;
  if (kadr) { e.preventDefault(); return; }
  // Trackpads keep sending events after the fingers lift: absorb that tail.
  if (inersiya && !yangi && hozir - tugadi < 1200) { e.preventDefault(); return; }
  inersiya = false;
  const m = qayerga(e.deltaY > 0);
  if (m === null) return;
  e.preventDefault();
  inersiya = true;
  sirpan(m);
}, { passive: false });

let tx = 0, ty = 0, ushladi = null; // null: not decided yet for this touch
addEventListener('touchstart', (e) => {
  barmoq = true;
  clearTimeout(tinch);
  ushladi = e.touches.length > 1 ? false : null;
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
}, { passive: true });
addEventListener('touchmove', (e) => {
  if (!jonli.matches) return;
  if (ushladi === null) {
    const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
    if (!dx && !dy) return;
    const m = kadr || Math.abs(dx) > Math.abs(dy) ? null : qayerga(dy < 0);
    ushladi = Boolean(kadr) || m !== null;
    if (m !== null) sirpan(m);
  }
  if (ushladi && e.cancelable) e.preventDefault();
}, { passive: false });
const qoyibYubor = () => { barmoq = false; kutish(); };
addEventListener('touchend', qoyibYubor, { passive: true });
addEventListener('touchcancel', qoyibYubor, { passive: true });

// Keys, scrollbar or leftover momentum: if the page comes to rest partway, finish the move.
function kutish() {
  clearTimeout(tinch);
  if (kadr || barmoq || !jonli.matches) return;
  tinch = setTimeout(() => {
    if (!kadr && !barmoq && scrollY > 2 && scrollY < chegara() - 2) sirpan(yonalish > 0 ? chegara() : 0);
  }, 140);
}

let kutmoqda = false;
const ochilish = () => {
  kutmoqda = false;
  asosiy.style.setProperty('--p', Math.min(Math.max(scrollY / chegara(), 0), 1).toFixed(4));
};
const soragan = () => { if (!kutmoqda) { kutmoqda = true; requestAnimationFrame(ochilish); } };
addEventListener('scroll', () => {
  if (scrollY !== oldingiY) yonalish = scrollY > oldingiY ? 1 : -1;
  oldingiY = scrollY;
  soragan();
  kutish();
}, { passive: true });
addEventListener('resize', soragan);
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) toxta(); });
ochilish();
// The pinned hero sits under the page, so keyboard focus has to bring it back into view.
hero.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && scrollY > 80) scrollTo(0, 0); });
