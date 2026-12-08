const http = require('http');
const { encode } = require('jpeg-js');

const width = 320;
const height = 480;
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '0.0.0.0';
const publicHost = process.env.PUBLIC_HOST || '192.168.178.5';

function blend(a, b, amount) {
  return Math.round(a + (b - a) * amount);
}

function renderTestImage() {
  const data = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      const xRatio = x / (width - 1);
      const yRatio = y / (height - 1);
      let red = blend(12, 39, xRatio);
      let green = blend(25, 112, yRatio);
      let blue = blend(48, 196, (xRatio + yRatio) / 2);

      if (y > 48 && y < 432 && x > 16 && x < 304) {
        const panelAmount = Math.min(1, ((x - 16) + (y - 48)) / 480);
        red = blend(15, 24, panelAmount);
        green = blend(28, 41, panelAmount);
        blue = blend(55, 72, panelAmount);
      }

      const border = y === 48 || y === 432 || x === 16 || x === 304;
      if (border) {
        red = 101;
        green = 167;
        blue = 255;
      }

      if ((x >= 30 && x < 120 && y >= 370 && y < 410)
          || (x >= 140 && x < 290 && y >= 370 && y < 410)) {
        red = 94;
        green = 211;
        blue = 154;
      }

      data[offset] = red;
      data[offset + 1] = green;
      data[offset + 2] = blue;
      data[offset + 3] = 255;
    }
  }

  drawText(data, 30, 80, 'BEDSIDE');
  drawText(data, 30, 120, 'DISPLAY');
  drawText(data, 30, 200, '320 X 480');
  drawText(data, 30, 380, 'MQTT OK');

  return encode({ data, width, height }, 88).data;
}

const glyphs = {
  ' ': ['0000', '0000', '0000', '0000', '0000'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  D: ['1110', '1001', '1001', '1001', '1110'],
  E: ['1111', '1000', '1110', '1000', '1111'],
  I: ['1111', '0110', '0110', '0110', '1111'],
  K: ['1001', '1010', '1100', '1010', '1001'],
  L: ['1000', '1000', '1000', '1000', '1111'],
  M: ['1001', '1111', '1111', '1001', '1001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  P: ['1110', '1001', '1110', '1000', '1000'],
  Q: ['0110', '1001', '1001', '1011', '0111'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  T: ['1111', '0110', '0110', '0110', '0110'],
  X: ['1001', '1001', '0110', '1001', '1001'],
  Y: ['1001', '1001', '0110', '0110', '0110'],
  '0': ['1111', '1001', '1001', '1001', '1111'],
  '2': ['1111', '0001', '1111', '1000', '1111'],
  '3': ['1111', '0001', '0111', '0001', '1111'],
  '4': ['1001', '1001', '1111', '0001', '0001'],
  '8': ['1111', '1001', '1111', '1001', '1111'],
};

function drawText(buffer, startX, startY, text) {
  const scale = 4;
  let cursor = startX;

  for (const char of text) {
    const glyph = glyphs[char] || glyphs[' '];
    glyph.forEach((row, rowIndex) => {
      [...row].forEach((pixel, columnIndex) => {
        if (pixel !== '1') return;
        for (let py = 0; py < scale; py++) {
          for (let px = 0; px < scale; px++) {
            const x = cursor + columnIndex * scale + px;
            const y = startY + rowIndex * scale + py;
            const offset = (y * width + x) * 4;
            buffer[offset] = 237;
            buffer[offset + 1] = 243;
            buffer[offset + 2] = 255;
          }
        }
      });
    });
    cursor += 5 * scale;
  }
}

const testImage = renderTestImage();

const server = http.createServer((request, response) => {
  if (request.url === '/display.jpg') {
    response.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Content-Length': testImage.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    response.end(testImage);
    return;
  }

  if (request.url === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(`<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bedside Display Testbild</title></head><body><img src="/display.jpg" width="${width}" height="${height}" alt="Testbild"></body></html>`);
    return;
  }

  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Nicht gefunden');
});

server.listen(port, host, () => {
  console.log(`Testbild: http://${publicHost}:${port}/display.jpg (${width}x${height}, ${testImage.length} Bytes)`);
});
