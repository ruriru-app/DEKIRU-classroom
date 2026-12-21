'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const isPizza = !!window.PizzaCatalog;
  const kind = isPizza ? 'pizza' : 'parfait';
  const title = isPizza ? 'MY PIZZA' : 'MY PARFAIT';
  const groups = isPizza ? [] : ParfaitCatalog.shopGroups;
  const menu = isPizza ? PizzaCatalog.ingredients : groups.flatMap(group => group.items);
  const numbers = [
    'One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
    'Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'
  ];
  let item, count;
  document.body.dataset.kind = kind;
  document.title = title + ' | お店屋さん';
  $('roles').href = '../shops/?activity=' + kind;
  if (new URLSearchParams(location.search).get('teacher') === '1') $('roles').href += '&teacher=1';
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
    if (key === 'item') main.lang = 'en';
    button.append(main);
    if (sublabel) {
      const small = document.createElement('small');
      small.textContent = sublabel;
      if (key === 'count') small.lang = 'en';
      button.append(small);
    }
    button.addEventListener('click', action);
    return button;
  }

  function showProducts(filter = 'all') {
    for (const button of $('filters').children) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    const products = filter === 'all' ? menu : groups.find(g => g.id === filter).items;
    $('items').classList.toggle('all-products', products.length > 12);
    $('items').replaceChildren(...products.map(product => {
      const button = choice(product.english, 'item', product.id, () => {
        order(product);
        if (matchMedia('(max-width:790px)').matches) $('receipt').scrollIntoView({block:'start'});
      }, product.image, product.name);
      button.title = product.name;
      return button;
    }));
    order(null);
  }

  function order(product, quantity = 0) {
    window.speechSynthesis?.cancel();
    item = product;
    count = quantity;
    for (const b of $('items').children) b.setAttribute('aria-pressed', String(b.dataset.item === item?.id));
    for (const b of $('counts').children) b.disabled = !item;
    $('summary').hidden = !item;
    $('next').hidden = $('handover').hidden = $('number').hidden = $('please').hidden = !count;
    $('quantity').hidden = !!count;
    $('speak').hidden = !window.speechSynthesis;
    if (item) {
      $('chosen').src = item.image;
      $('chosen').alt = item.name;
    }
    $('want').lang = item ? 'en' : 'ja';
    $('want').textContent = item ? 'I want ' + item.english.toLowerCase() + ', please.' : 'たのまれた商品をえらぼう';
    if (count) {
      $('number').textContent = '× ' + count;
      $('please').textContent = numbers[count - 1] + ', please.';
      drawShopCode($('code'), ['dekiru', kind, 'v4', item.id, count].join(':'));
    } else {
      $('code').width = 0;
      $('please').textContent = '';
    }
  }

  $('change-count').onclick = () => {
    const previous = count;
    order(item);
    $('counts').children[previous-1].focus({preventScroll:true});
  };
  $('next').onclick = () => {
    showProducts();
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
  if (!isPizza) {
    const labels = {all:'すべて',fruit:'フルーツ',jelly:'ゼリー',ice:'アイスなど'};
    $('filters').hidden = false;
    $('filters').replaceChildren(...Object.entries(labels).map(([id,label]) =>
      choice(label,'filter',id,() => showProducts(id))));
  }
  showProducts();
})();
