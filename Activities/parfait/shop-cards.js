'use strict';

const { shopGroups } = window.ParfaitCatalog;
const requestedGroup = new URLSearchParams(window.location.search).get('group');
const activeGroup = shopGroups.find(group => group.id === requestedGroup) ?? shopGroups[0];
const sheets = document.querySelector('#sheets');
const sheetTemplate = document.querySelector('#sheet-template');
const cardTemplate = document.querySelector('#card-template');
const quantities = [
  { count: 1, phrase: 'One, please.' },
  { count: 2, phrase: 'Two, please.' },
  { count: 3, phrase: 'Three, please.' }
];

function qrDataUrl(group, shop, ingredient, count) {
  const code = qrcode(0, 'M');
  code.addData(`dekiru:parfait:v3:${group.id}:${shop.id}:${ingredient.id}:${count}`);
  code.make();
  // SVG printing keeps the code sharp at any resolution, with a four-module quiet zone.
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag(4, 16));
}

function shopCard(group, shop, ingredient, quantity) {
  const card = cardTemplate.content.cloneNode(true);
  card.querySelector('.card-shop').textContent = shop.name;
  card.querySelector('.card-quantity').textContent = quantity.count;
  card.querySelector('.card-title').textContent = ingredient.english;
  card.querySelector('.card-name').textContent = ingredient.name;
  card.querySelector('.card-ingredient').src = ingredient.image;
  const qr = card.querySelector('.card-qr');
  qr.alt = `${shop.name}・${ingredient.name}・${quantity.count}個用QRコード`;
  qr.src = qrDataUrl(group, shop, ingredient, quantity.count);
  const phrase = document.createElement('p');
  phrase.className = 'card-quantity-phrase';
  phrase.lang = 'en';
  phrase.textContent = quantity.phrase;
  card.querySelector('.card-product').append(phrase);
  return card;
}

const groupNav = document.querySelector('.shop-groups');
for (const group of shopGroups) {
  const link = document.createElement('a');
  link.href = `?group=${group.id}`;
  link.textContent = group.name;
  if (group === activeGroup) link.setAttribute('aria-current', 'page');
  groupNav.append(link);
}

const { id, name, shops, items } = activeGroup;
const sheetsPerShop = quantities.length;
document.title = `MY PARFAIT ${name} お店用カード | DEKIRU`;
document.querySelector('#group-description').textContent = `${name}はA〜Fの6店舗です。各店舗に${items.length}種類ずつ、1個・2個・3個用のカードがそろいます。1店舗につきA4で${sheetsPerShop}枚です。`;
document.querySelector('#open-pdf').href = `parfait-${id}-shop-cards.pdf?v=12`;

for (const shop of shops) {
  for (const quantity of quantities) {
    const page = sheetTemplate.content.cloneNode(true);
    page.querySelector('.shop-name').textContent = shop.name;
    page.querySelector('.shop-group-name').textContent = name;
    page.querySelector('.sheet-number').textContent = `${quantity.count} / ${sheetsPerShop} 枚目`;
    page.querySelector('.sheet-quantity').textContent = `${quantity.count}  ·  ${quantity.phrase}`;
    const cards = items.map(ingredient => shopCard(activeGroup, shop, ingredient, quantity));
    page.querySelector('.cards').append(...cards);
    sheets.append(page);
  }
}

document.querySelector('#print').addEventListener('click', () => window.print());
