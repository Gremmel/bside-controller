# MQTT Status Viewer

Lokale Node.js-Webanwendung für Live-Anzeige aller MQTT-Statuswerte eines ESPHome-Geräts.

## Start

```bash
npm install
npm start
```

Danach: http://localhost:3000

Standard-MQTT-Einstellungen:
- Broker: `pi4`
- Port: `1883`
- Authentifizierung: keine
- Topic-Präfix: `bedside_controller`

Optional per Umgebungsvariablen:

```bash
MQTT_HOST=pi4 MQTT_PORT=1883 HTTP_PORT=3000 npm start
```

Die Ansicht zeigt aktuell:
- Gerätestatus
- blaue Status-LED
- Raumtemperatur (`DS18B20` auf GPIO32)

Rohe MQTT-Topics, Discovery-/Debug-JSON und unverwendete Hardware werden nicht dargestellt.
