# Display-Testbildserver

Kleiner Node.js-Server für die Entwicklung des Waveshare-ST7796S-Bilddownloads. Er erzeugt beim Start ein JPEG mit `320 × 480` Pixeln.

## Start

```bash
cd esphome/displayImageServer
npm install
npm start
```

Standard-Port: `8080`

- Bild: `http://192.168.178.5:8080/display.jpg`
- Browser-Vorschau: `http://192.168.178.5:8080/`

Bei geänderter Netzwerkadresse kann `PUBLIC_HOST` angepasst werden:

```bash
PUBLIC_HOST=neue-adresse npm start
```

Anderen Port wählen:

```bash
PORT=8090 npm start
```

Das Bild wird mit deaktiviertem Browser-/Proxy-Cache ausgeliefert.
