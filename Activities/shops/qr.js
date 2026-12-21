'use strict';

function drawShopCode(canvas, payload) {
  const qr = qrcode(0, 'M');
  qr.addData(payload);
  qr.make();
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
