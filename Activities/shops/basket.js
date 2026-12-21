'use strict';

if (new URLSearchParams(location.search).get('teacher') === '1') {
  document.getElementById('roles').href += '&teacher=1';
}

// The menu is for looking and listening. Only a scanned order fills the basket.
document.getElementById('show-menu').addEventListener('click', () => {
  const pizza = window.PizzaCatalog;
  const products = pizza ? pizza.ingredients : ParfaitCatalog.shopGroups.flatMap(group => group.items);
  const menu = document.createElement('dialog');
  menu.id = 'product-menu';
  menu.setAttribute('aria-labelledby', 'menu-title');
  menu.innerHTML = '<div class="menu-heading"><h2 id="menu-title" lang="en"></h2>'
    + '<span>商品をタップして英語を聞こう</span><button type="button" autofocus>とじる</button></div>'
    + '<div class="menu-grid"></div>';
  menu.querySelector('h2').textContent = pizza ? 'MY PIZZA' : 'MY PARFAIT';
  menu.querySelector('button').onclick = () => menu.close();
  const grid = menu.querySelector('.menu-grid');
  if (pizza) grid.classList.add('pizza-menu');
  if (!window.speechSynthesis) menu.querySelector('span').hidden = true;
  for (const product of products) {
    const tile = document.createElement(window.speechSynthesis ? 'button' : 'div');
    tile.className = 'menu-item';
    const image = document.createElement('img');
    image.src = product.image;
    image.alt = '';
    const name = document.createElement('span');
    name.lang = 'en';
    name.textContent = product.english;
    const caption = document.createElement('small');
    caption.textContent = product.name;
    tile.append(image, name, caption);
    if (window.speechSynthesis) {
      tile.type = 'button';
      tile.onclick = () => {
        const speech = new SpeechSynthesisUtterance(product.english);
        speech.lang = 'en-US';
        speech.rate = .84;
        speechSynthesis.cancel();
        speechSynthesis.speak(speech);
      };
    }
    grid.append(tile);
  }
  document.body.append(menu);
  menu.onclose = () => {
    window.speechSynthesis?.cancel();
    menu.remove();
  };
  menu.showModal();
});

// Keep every piece in saved work. Only combine unplaced pieces on screen.
// A previously selected piece stays accessible after it returns to the basket.
window.ShopBasket = {
  group(pieces, selected) {
    const groups = new Map();
    for (const piece of pieces) {
      // Placed pieces and legacy individual nut/sprinkle fragments stand alone.
      const key = piece.layer || piece.x !== null || piece.scatterPart ? piece : piece.ingredient;
      let group = groups.get(key);
      if (!group) {
        group = { piece, quantity: 0 };
        groups.set(key, group);
      }
      if (piece.id === selected) group.piece = piece;
      group.quantity++;
    }
    return groups.values();
  },
  label(button, quantity) {
    if (quantity < 2) return;
    button.dataset.quantity = quantity;
    button.setAttribute('aria-label', button.getAttribute('aria-label') + '・残り' + quantity + '個');
  },
  read(code, kind, products) {
    const match = /^dekiru:(pizza|parfait):v4:([a-z-]+):([1-9]|1[0-9]|20)$/.exec(code);
    if (!match || match[1] !== kind) return null;
    const product = products.find(item => item.id === match[2]);
    return product ? { product, count: Number(match[3]) } : null;
  }
};
