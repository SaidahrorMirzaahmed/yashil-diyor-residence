// Prices and room areas: edit here when they change.
const MENEJER = 'https://t.me/Menejer_yashildiyor';
const XONADONLAR = {
  2: {
    maydon: 70, reja: 'images/reja-2.jpg',
    narx: { tayyor: 560000000, qurilish: 525000000 },
    xonalar: [['Kirish yo‘lagi', 14.92], ['Oshxona', 12.65], ['Mehmonxona', 16.8], ['Yotoqxona', 11.17], ['Dush xonasi', 3.3], ['Hojatxona', 1.98], ['Balkon', 3.83]],
  },
  3: {
    maydon: 80, reja: 'images/reja-3.jpg',
    narx: { tayyor: 640000000, qurilish: 600000000 },
    xonalar: [['Mehmonxona va yo‘lak', 22.23], ['Yotoqxona', 16.8], ['Bolalar xonasi', 11.2], ['Oshxona', 9.9], ['Hojatxona', 1.98], ['Dush xonasi', 1.9], ['Balkon', 3.83]],
  },
};

const $ = (id) => document.getElementById(id);
const som = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0so‘m';
const kv = (n) => n.toFixed(2).replace('.', ',') + ' m²';
const xabar = (matn) => `${MENEJER}?text=${encodeURIComponent(matn)}`;

function xonadon() {
  const f = new FormData($('tanlov'));
  const son = f.get('xona'), blok = f.get('blok'), x = XONADONLAR[son];
  const tayyor = blok === 'tayyor';
  $('reja').src = x.reja;
  $('reja').alt = `${son} xonali xonadon rejasi`;
  $('f-nom').textContent = `${son} xonali xonadon, ${x.maydon} m²`;
  $('f-holat').textContent = `${tayyor ? 'Tayyor' : 'Qurilayotgan'} blokda, yevrota’mir bilan`;
  $('f-xonalar').replaceChildren(...x.xonalar.map(([nom, m]) => {
    const li = document.createElement('li'), b = document.createElement('b');
    b.textContent = kv(m);
    li.append(nom, b);
    return li;
  }));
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
