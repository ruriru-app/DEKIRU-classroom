'use strict';

const { shopGroups } = window.ParfaitCatalog;
const params = new URLSearchParams(window.location.search);
const activeGroup = shopGroups.find(group => group.id === params.get('group')) ?? shopGroups[0];
const formats = [
  { id: 'single', name: '片面（1〜3個）' },
  { id: 'duplex', name: '両面（1〜4個）' }
];
const isDuplex = params.get('format') === 'duplex';
const activeFormat = isDuplex ? 'duplex' : 'single';
document.body.dataset.printFormat = activeFormat;
const sheets = document.querySelector('#sheets');
const sheetTemplate = document.querySelector('#sheet-template');
const cardTemplate = document.querySelector('#card-template');
const quantities = [
  { count: 1, phrase: 'One, please.' },
  { count: 2, phrase: 'Two, please.' },
  { count: 3, phrase: 'Three, please.' },
  ...(isDuplex ? [{ count: 4, phrase: 'Four, please.' }] : [])
];

// A4 portrait long-edge duplex reflects each row: keep the product at
// the same physical position when the sheet is turned over.
function itemsForPage(items, isBack) {
  if (!isBack) return items;
  const mirrored = [];
  for (let start = 0; start < items.length; start += 3) {
    mirrored.push(...items.slice(start, start + 3).reverse());
  }
  return mirrored;
}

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
  card.querySelector('.card-quantity-phrase').textContent = quantity.phrase;
  card.querySelector('.card-title').textContent = ingredient.english;
  card.querySelector('.card-name').textContent = ingredient.name;
  card.querySelector('.card-ingredient').src = ingredient.image;
  const qr = card.querySelector('.card-qr');
  qr.alt = `${shop.name}・${ingredient.name}・${quantity.count}個用QRコード`;
  qr.src = qrDataUrl(group, shop, ingredient, quantity.count);
  return card;
}

const groupNav = document.querySelector('.shop-groups');
for (const group of shopGroups) {
  const link = document.createElement('a');
  link.href = `?group=${group.id}&format=${activeFormat}`;
  link.textContent = group.name;
  if (group === activeGroup) link.setAttribute('aria-current', 'page');
  groupNav.append(link);
}

const formatNav = document.querySelector('.shop-formats');
for (const format of formats) {
  const link = document.createElement('a');
  link.href = `?group=${activeGroup.id}&format=${format.id}`;
  link.textContent = format.name;
  if (format.id === activeFormat) link.setAttribute('aria-current', 'page');
  formatNav.append(link);
}

const { id, name, shops, items } = activeGroup;
document.title = `MY PARFAIT ${name} お店用カード（${isDuplex ? '両面' : '片面'}） | DEKIRU`;
document.querySelector('#group-description').textContent = `${name}はA〜Fの6店舗です。各店舗に${items.length}種類ずつ、${isDuplex ? '1〜4個用の両面カードがそろいます。1店舗につきA4用紙2枚です。' : '1〜3個用の片面カードがそろいます。1店舗につきA4用紙3枚です。'}`;
document.querySelector('#print-instructions').textContent = isDuplex
  ? 'A4縦、両面印刷・長辺とじ、実際のサイズ（100%）で印刷してください。1個と2個、3個と4個が表裏で重なります。'
  : 'A4縦、片面印刷、実際のサイズ（100%）で印刷してください。';
document.querySelector('#open-pdf').href = `parfait-${id}-shop-cards${isDuplex ? '-duplex' : ''}.pdf?v=13`;

for (const shop of shops) {
  for (const quantity of quantities) {
    const isBack = isDuplex && quantity.count % 2 === 0;
    const page = sheetTemplate.content.cloneNode(true);
    page.querySelector('.shop-name').textContent = shop.name;
    page.querySelector('.shop-group-name').textContent = name;
    page.querySelector('.sheet-number').textContent = isDuplex
      ? `${Math.ceil(quantity.count / 2)}枚目・${isBack ? '裏' : '表'}（両面・長辺とじ）`
      : `${quantity.count} / ${quantities.length} 枚目`;
    page.querySelector('.sheet-quantity').textContent = `${quantity.count}  ·  ${quantity.phrase}`;
    const cards = itemsForPage(items, isBack).map(ingredient => shopCard(activeGroup, shop, ingredient, quantity));
    page.querySelector('.cards').append(...cards);
    sheets.append(page);
  }
}

document.querySelector('#print').addEventListener('click', () => window.print());
