'use strict';

let color = 1;
let shape = 3;

function showOrder() {
  const n = color * S.length + shape + 1;
  const article = C[color] === 'orange' ? 'an' : 'a';
  $('phrase').textContent = 'I want ' + article + ' ' + C[color] + ' ' + S[shape] + '.';
  $('num').textContent = 'No. ' + n;
  icon(color, shape, $('sample'), 240);
  qr(n, $('code'));

  Array.from($('colors').children).forEach((button, i) => {
    button.setAttribute('aria-pressed', i === color);
  });
  Array.from($('shapes').children).forEach((button, i) => {
    button.setAttribute('aria-pressed', i === shape);
    icon(color, i, button.firstChild);
  });
}

function choice(id, label, image, choose) {
  const button = document.createElement('button');
  button.lang = 'en';
  button.append(image, label);
  button.onclick = () => {
    window.speechSynthesis?.cancel();
    choose();
    showOrder();
  };
  $(id).append(button);
}

C.forEach((name, i) => choice('colors', name, icon(i, 0), () => { color = i; }));
S.forEach((name, i) => choice('shapes', name, icon(color, i), () => { shape = i; }));
showOrder();

$('say').disabled = !window.speechSynthesis;
$('say').onclick = () => {
  const line = 'What do you want? ' + $('phrase').textContent + ' Here you are! Thank you!';
  const audio = new SpeechSynthesisUtterance(line);
  audio.lang = 'en-US';
  audio.rate = .8;
  speechSynthesis.cancel();
  speechSynthesis.speak(audio);
};
window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
