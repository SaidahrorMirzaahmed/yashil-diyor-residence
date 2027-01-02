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
const hero = document.querySelector('.hero');
let kutmoqda = false;
const ochilish = () => {
  kutmoqda = false;
  hero.style.setProperty('--p', Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1).toFixed(4));
};
const soragan = () => { if (!kutmoqda) { kutmoqda = true; requestAnimationFrame(ochilish); } };
addEventListener('scroll', soragan, { passive: true });
addEventListener('resize', soragan);
ochilish();
// The pinned hero sits under the page, so keyboard focus has to bring it back into view.
hero.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && scrollY > 80) scrollTo(0, 0); });
