'use strict';

const { shops, ingredients } = window.PizzaCatalog;
const sheets = document.querySelector('#sheets');
const sheetTemplate = document.querySelector('#sheet-template');
const cardTemplate = document.querySelector('#card-template');
const quantities = [
  { count: 1, phrase: 'One, please.' },
  { count: 2, phrase: 'Two, please.' },
  { count: 3, phrase: 'Three, please.' },
  { count: 4, phrase: 'Four, please.' }
];

// The back of a long-edge printed sheet reflects the column order.
function ingredientsForPage(isBack) {
  if (!isBack) return ingredients;
  const mirrored = [];
  for (let start = 0; start < ingredients.length; start += 3) {
    mirrored.push(...ingredients.slice(start, start + 3).reverse());
  }
  return mirrored;
}

function qrDataUrl(shop, ingredient, count) {
  const code = qrcode(0, 'M');
  code.addData(`dekiru:pizza:v3:${shop.id}:${ingredient.id}:${count}`);
  code.make();
  // Vector QR for sharp printing, with a four-module quiet zone.
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag(4, 16));
}

function shopCard(shop, ingredient, quantity) {
  const card = cardTemplate.content.cloneNode(true);
  card.querySelector('.card-shop').textContent = shop.name;
  card.querySelector('.card-quantity').textContent = quantity.count;
  card.querySelector('.card-quantity-phrase').textContent = quantity.phrase;
  card.querySelector('.card-title').textContent = ingredient.english;
  card.querySelector('.card-name').textContent = ingredient.name;
  card.querySelector('.card-ingredient').src = ingredient.image;
  const qr = card.querySelector('.card-qr');
  qr.alt = `${shop.name}・${ingredient.name}・${quantity.count}個用QRコード`;
  qr.src = qrDataUrl(shop, ingredient, quantity.count);
  return card;
}

for (const shop of shops) {
  for (const quantity of quantities) {
    const isBack = quantity.count % 2 === 0;
    const page = sheetTemplate.content.cloneNode(true);
    page.querySelector('.shop-name').textContent = shop.name;
    page.querySelector('.sheet-number').textContent = `${Math.ceil(quantity.count / 2)}枚目・${isBack ? '裏' : '表'}（両面・長辺とじ）`;
    page.querySelector('.sheet-quantity').textContent = `${quantity.count}  ·  ${quantity.phrase}`;
    const cards = ingredientsForPage(isBack).map(ingredient => shopCard(shop, ingredient, quantity));
    page.querySelector('.cards').append(...cards);
    sheets.append(page);
  }
}

document.querySelector('#print').addEventListener('click', () => window.print());
