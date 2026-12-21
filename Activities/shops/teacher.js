'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const kind = document.body.dataset.kind;
  const studentPage = new URL('../shops/?activity=' + kind, location.href);
  const cards = window.ParfaitCatalog?.teacherItems || [];
  const dialog = document.querySelector('dialog');
  let payload;
  function show(item) {
    for (const button of document.querySelectorAll('[data-teacher-item]')) {
      button.setAttribute('aria-pressed', String(button.dataset.teacherItem === item?.id));
    }
    $('share')?.setAttribute('aria-pressed', String(!item));
    $('caption').lang = item ? 'en' : 'ja';
    $('caption').textContent = item ? item.english : '児童用ページの配布';
    $('meaning').textContent = item ? item.name : 'お店屋さん・お客さん';
    $('instructions').textContent = item
      ? '「お客さん」の画面で読み取ります。'
      : '端末のカメラで読み取ると、役を選ぶ画面が開きます。';
    payload = item ? 'dekiru:parfait:v1:teacher:' + item.id : studentPage.href;
    $('code').setAttribute('aria-label', (item ? item.name : '児童用ページ') + 'のQRコード');
    drawShopCode($('code'), payload);
  }
  for (const item of cards) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.teacherItem = item.id;
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = '';
    const label = document.createElement('span');
    label.lang = 'en';
    label.textContent = item.english;
    const name = document.createElement('small');
    name.textContent = item.name;
    button.append(image, label, name);
    button.addEventListener('click', () => {
      show(item);
      if (matchMedia('(max-width:690px)').matches) $('caption').scrollIntoView({block:'start'});
    });
    $('special-items').append(button);
  }
  $('share')?.addEventListener('click', () => {
    show(null);
    $('caption').scrollIntoView({block:'nearest'});
  });
  $('enlarge').onclick = () => {
    $('large-title').textContent = $('caption').textContent;
    $('large-title').lang = $('caption').lang;
    $('large-code').setAttribute('aria-label', $('code').getAttribute('aria-label'));
    drawShopCode($('large-code'), payload);
    dialog.showModal();
  };
  dialog.addEventListener('click', () => dialog.close());
  show(cards[0]);
})();
