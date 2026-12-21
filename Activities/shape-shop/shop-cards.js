'use strict';

function showCards() {
  const selected = $('which').value;
  const pages = document.createDocumentFragment();
  C.forEach((color, i) => {
    if (selected !== 'all' && Number(selected) !== i) return;
    const page = document.createElement('section');
    S.forEach((shape, j) => {
      const card = document.createElement('article');
      const n = i * S.length + j + 1;
      const label = document.createElement('div');
      label.textContent = color + ' ' + shape + '   No. ' + n;
      card.append(icon(i, j, undefined, 420), qr(n), label);
      page.append(card);
    });
    pages.append(page);
  });
  $('prints').replaceChildren(pages);
}

C.forEach((color, i) => $('which').add(new Option(color + '（1枚）', i)));
$('which').onchange = showCards;
$('printBtn').onclick = () => window.print();
showCards();
