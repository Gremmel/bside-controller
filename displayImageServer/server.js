const http = require('http');
const sharp = require('sharp');

const width = 320;
const height = 480;
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '0.0.0.0';
const publicHost = process.env.PUBLIC_HOST || '192.168.178.5';

function createDisplaySvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#101923"/>
      <stop offset="0.58" stop-color="#0B1520"/>
      <stop offset="1" stop-color="#08111B"/>
    </linearGradient>
    <linearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#172738"/>
      <stop offset="1" stop-color="#111E2C"/>
    </linearGradient>
    <linearGradient id="temperature" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#B9E6FF" stop-opacity="0.13"/>
      <stop offset="1" stop-color="#B9E6FF" stop-opacity="0.03"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="20%" r="70%">
      <stop offset="0" stop-color="#65AFFF" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#65AFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="320" height="480" fill="url(#background)"/>
  <rect width="320" height="480" fill="url(#glow)"/>

  <g font-family="DejaVu Sans, sans-serif" fill="#F4F8FC">
    <g transform="translate(24 28)">
      <circle cx="7" cy="7" r="7" fill="#8BC2FF" opacity="0.16"/>
      <circle cx="7" cy="7" r="4" fill="#8BC2FF"/>
      <text x="24" y="12" font-size="12" font-weight="700" letter-spacing="1.8" fill="#DDE8F2">BEDSIDE</text>
      <circle cx="272" cy="7" r="5" fill="#58D6A8"/>
      <text x="258" y="30" text-anchor="end" font-size="9" font-weight="700" letter-spacing="1.2" fill="#8EA1B3">ONLINE</text>
    </g>

    <text x="24" y="91" font-size="13" font-weight="600" letter-spacing="0.5" fill="#A9BAC9">Guten Morgen</text>
    <text x="24" y="160" font-size="68" font-weight="300" letter-spacing="-3" fill="#F7FAFD">10:24</text>
    <text x="27" y="188" font-size="12" font-weight="600" letter-spacing="1.4" fill="#7890A4">MONTAG, 11. DEZEMBER</text>

    <rect x="24" y="214" width="272" height="142" rx="22" fill="url(#hero)" stroke="#FFFFFF" stroke-opacity="0.06"/>
    <rect x="24" y="214" width="272" height="142" rx="22" fill="url(#temperature)"/>
    <text x="46" y="245" font-size="11" font-weight="700" letter-spacing="1.3" fill="#91A6B8">RAUMTEMPERATUR</text>

    <text x="45" y="317" font-size="58" font-weight="300" letter-spacing="-2" fill="#F7FAFD">21.4</text>
    <text x="181" y="313" font-size="23" font-weight="500" fill="#8BC2FF">°C</text>

    <circle cx="257" cy="284" r="22" fill="#8BC2FF" opacity="0.10"/>
    <path d="M257 264 C248 278 245 288 257 298 C269 288 266 278 257 264 Z"
          fill="none" stroke="#8BC2FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

    <rect x="24" y="372" width="130" height="84" rx="18" fill="#142233" stroke="#FFFFFF" stroke-opacity="0.06"/>
    <text x="44" y="397" font-size="10" font-weight="700" letter-spacing="1.2" fill="#91A6B8">LUFTFEUCHTE</text>
    <text x="43" y="439" font-size="34" font-weight="400" letter-spacing="-1" fill="#F7FAFD">48</text>
    <text x="104" y="438" font-size="16" font-weight="500" fill="#8BC2FF">%</text>

    <rect x="166" y="372" width="130" height="84" rx="18" fill="#142233" stroke="#FFFFFF" stroke-opacity="0.06"/>
    <text x="186" y="397" font-size="10" font-weight="700" letter-spacing="1.2" fill="#91A6B8">VERBINDUNG</text>
    <circle cx="191" cy="433" r="5" fill="#58D6A8"/>
    <text x="207" y="439" font-size="22" font-weight="600" fill="#58D6A8">MQTT</text>
  </g>
</svg>`;
}

async function createTestImage() {
  return sharp(Buffer.from(createDisplaySvg()))
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4', progressive: true })
    .toBuffer();
}

async function startServer() {
  let testImage;
  try {
    testImage = await createTestImage();
  } catch (error) {
    console.error('Testbild konnte nicht gerendert werden:', error);
    process.exitCode = 1;
    return;
  }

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
      response.end(`<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Bedside Display Testbild</title></head><body style="margin:24px;background:#111;color:#fff;font-family:sans-serif"><img src="/display.jpg" width="${width}" height="${height}" style="border-radius:12px" alt="Modernes Testbild"></body></html>`);
      return;
    }

    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Nicht gefunden');
  });

  server.listen(port, host, () => {
    console.log(`Modernes Testbild: http://${publicHost}:${port}/display.jpg (${width}x${height}, ${testImage.length} Bytes)`);
  });
}

startServer();
