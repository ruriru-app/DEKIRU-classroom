'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const isPizza = !!window.PizzaCatalog;
  const kind = isPizza ? 'pizza' : 'parfait';
  const title = isPizza ? 'MY PIZZA' : 'MY PARFAIT';
  const groups = isPizza
    ? [{shops: PizzaCatalog.shops, items: PizzaCatalog.ingredients}]
    : ParfaitCatalog.shopGroups;
  const numbers = ['One', 'Two', 'Three', 'Four'];
  let group, shop, item, count;
  document.body.dataset.kind = kind;
  document.title = title + ' | お店屋さん';
  $('roles').href = '../shops/?activity=' + kind;
  $('title').textContent = title;

  function choice(label, key, value, action, image, sublabel) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset[key] = value;
    if (image) {
      const picture = document.createElement('img');
      picture.src = image;
      picture.alt = '';
      picture.draggable = false;
      button.append(picture);
    }
    const main = document.createElement('span');
    main.textContent = label;
    button.append(main);
    if (sublabel) {
      const small = document.createElement('small');
      small.textContent = sublabel;
      button.append(small);
    }
    button.addEventListener('click', action);
    return button;
  }

  function selectGroup(selected) {
    group = selected;
    for (const button of $('groups').children) {
      button.setAttribute('aria-pressed', String(button.dataset.group === selected.id));
    }
    $('shopHint').hidden = false;
    $('shops').replaceChildren(...group.shops.map(s =>
      choice(s.id.toUpperCase(), 'shop', s.id, () => openShop(s))));
  }

  function openShop(selected) {
    shop = selected;
    $('setup').hidden = true;
    $('counter').hidden = $('change').hidden = false;
    $('sign').textContent = shop.name;
    $('items').replaceChildren(...group.items.map(product =>
      choice(product.english, 'item', product.id, () => order(product), product.image, product.name)));
    order(null);
  }

  function drawCode(payload) {
    const qr = qrcode(0, 'M');
    qr.addData(payload);
    qr.make();
    const canvas = $('code');
    const m = qr.getModuleCount();
    canvas.width = canvas.height = (m + 8) * 12;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'black';
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      if (qr.isDark(y, x)) ctx.fillRect((x + 4) * 12, (y + 4) * 12, 12, 12);
    }
  }

  function order(product, quantity = 0) {
    window.speechSynthesis?.cancel();
    item = product;
    count = quantity;
    for (const b of $('items').children) b.setAttribute('aria-pressed', String(b.dataset.item === item?.id));
    for (const b of $('counts').children) {
      b.disabled = !item;
      b.setAttribute('aria-pressed', String(+b.dataset.count === count));
    }
    $('help').hidden = !!count;
    $('help').textContent = item ? '数をえらぶと、QRコードが出るよ' : 'たのまれたものをえらぼう';
    $('handover').hidden = $('number').hidden = $('next').hidden = !count;
    $('chosen').hidden = !item;
    $('speak').hidden = !window.speechSynthesis;
    if (item) $('chosen').src = item.image;
    $('want').textContent = item ? 'I want ' + item.english.toLowerCase() + ', please.' : '';
    $('please').textContent = count ? numbers[count - 1] + ', please.' : '';
    if (count) {
      $('number').textContent = '× ' + count;
      const store = isPizza ? shop.id : group.id + ':' + shop.id;
      drawCode(['dekiru', kind, 'v3', store, item.id, count].join(':'));
      if (matchMedia('(max-width:790px)').matches) $('handover').scrollIntoView({block:'center'});
    } else {
      $('code').width = 0;
    }
  }

  $('change').onclick = () => {
    order(null);
    $('counter').hidden = $('change').hidden = true;
    $('setup').hidden = false;
  };
  $('next').onclick = () => {
    order(null);
    window.scrollTo(0, 0);
  };
  $('speak').onclick = () => {
    const lines = ['What do you want?'];
    if (item) lines.push($('want').textContent, 'How many?');
    if (count) lines.push($('please').textContent, 'Here you are!', 'Thank you!');
    const speech = new SpeechSynthesisUtterance(lines.join(' '));
    speech.lang = 'en-US';
    speech.rate = .84;
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
  };
  window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
  $('counts').replaceChildren(...numbers.map((word, i) =>
    choice(i + 1, 'count', i + 1, () => order(item, i + 1), null, word)));
  if (isPizza) {
    $('groups').hidden = true;
    selectGroup(groups[0]);
  } else {
    $('shopHint').hidden = true;
    $('groups').replaceChildren(...groups.map(g =>
      choice(g.name, 'group', g.id, () => selectGroup(g),
        g.items.find(t => t.id.startsWith('strawberry')).image, g.english)));
  }
})();
