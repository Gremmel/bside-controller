# ESPHome Bedside Controller – Übergabe für neuen Chat

Dieses Repository enthält die aktuelle Planung für einen Nachttisch-Controller auf Basis eines `Wemos LoLin32 V1.0.0 (ESP32-WROOM-32)` mit `ESPHome` und `MQTT`.

## Wichtige Arbeitsregel für jeden neuen Chat/Assistenten
**Diese Datei ist die zentrale Übergabequelle.**

Jeder Assistent/Bot soll bei jeder relevanten Änderung **zwingend** diese Datei aktualisieren, sodass die Chat-Historie nicht benötigt wird.

Pflicht-Updates in dieser Datei nach Änderungen:
- geänderte Pinbelegung
- neue/verschobene Dateien
- Änderungen an `esphome/bedside_controller.yaml`
- neue Entscheidungen (z. B. Pegelwandler ja/nein)
- aktueller Teststand (was funktioniert / was offen ist)

Wenn etwas nicht in dieser Datei steht, gilt es als nicht übergeben.

## Verbindliche Synchronisationsregel (Dokumente immer gleichziehen)
Bei **jeder** technischen Änderung müssen **alle betroffenen Artefakte** im selben Schritt aktualisiert werden.

Mindestens zu prüfen/anzupassen:
- [README.md](README.md)
- [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md)
- [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml) (falls Konfig betroffen)
- Schaltpläne: [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio), [docs/projekt_schaltplan_mermaid.md](docs/projekt_schaltplan_mermaid.md), [docs/projekt_schaltplan_normstil.svg](docs/projekt_schaltplan_normstil.svg)
- Komponentenblätter unter [docs/components](docs/components)

Abschlussregel: Eine Änderung gilt erst als fertig, wenn die Dokumente synchron sind.

## Ziel des Projekts
Ein kompakter Controller neben dem Bett mit:
- Anzeige auf `ST7789V2` TFT (1,69", 240x280)
- Eingabe/Status über `TM1638` (8 Tasten, 8 LEDs, 8x7-Segment)
- Temperaturmessung via `DS18B20`
- Helligkeitsmessung via `Fotowiderstand/LDR` (Spannung und 0–100 %)
- Dimmbarer Display-Hintergrundbeleuchtung (`BLK` per PWM)
- Audioausgabe geplant: `MAX98357A/I2S` für Töne, Alarm-/Bestätigungstöne und später MP3.

## Aktueller Stand
- Aktuelles Controller-Board: `Wemos LoLin32 V1.0.0 (ESP32-WROOM-32)`.
- Komponenten-Dokumentation ist erstellt.
- Verdrahtungsübersicht ist erstellt.
- Erste ESPHome-Hauptkonfiguration ist erstellt.
- Mehrere Schaltplan-Formate sind vorhanden (SVG, Mermaid, Draw.io).
- Entscheidung fixiert: `TM1638` wird über `4-Kanal-Pegelwandler (BSS138/2N7002)` angebunden.
- Robuste Pinanpassung umgesetzt: `Display CS` auf `GPIO21`, `DS18B20 DQ` auf `GPIO32`.
- `MAX98357A/I2S` ist geplant und als Pinreservierung dokumentiert.
- MQTT-Konfiguration auf Broker **ohne Benutzer/Passwort** angepasst.
- Blaue Board-LED am LoLin32: `GPIO5`, active-low (`LOW` = LED an).
- Foto­widerstand numerisch über `GPIO35` (Spannung und 0–100 %).
- Hauptkonfiguration enthält DS18B20 und den LDR-Wert.
- ST7789-CUSTOM-Konfiguration mit `offset_width: 0` und `offset_height: 0` validiert.
- Lokale MQTT-Weboberfläche: [esphome/mqttView](esphome/mqttView), inklusive LDR, TM1638-Tastern, LED-Schaltern und Anzeigefeld.

## Aktiver Inbetriebnahme-Schritt
- Aktiv: WLAN, MQTT, OTA, API, Status-LED und DS18B20 auf GPIO32.
- DS18B20-Pull-up: `4.7kΩ` zwischen DQ und 3V3.
- LDR aktiv auf `GPIO35` (Spannung und normalisierte 0–100-%-Stufe).
- TM1638 aktiv: 8 Tasten als MQTT-Binary-Sensoren, 8 LEDs als MQTT-Schalter, 8-stellige Anzeige und Helligkeit 0–8.
- ST7789V2 aktiv mit HTTP-Bildanzeige. Standardbild: `http://192.168.178.5:8080/display.jpg` (JPEG, 240 × 280).
- ST7789V2: `offset_width: 20` für den 20-Zeilen-Startbereich im 240×320-RAM des Controllers und SPI mit 10 MHz für stabile Steckbrettleitungen.
- Online-Bilder werden wegen des begrenzten ESP32-RAM intern auf 120×140 dekodiert und beim Zeichnen 2-fach auf 240×280 skaliert.
- Node.js-Testbildserver unter [esphome/displayImageServer](esphome/displayImageServer) liefert ein passendes 240 × 280-JPEG auf Port 8080.
- Display-Bild per MQTT: URL an `bedside_controller/display/image_url/set`, Reload an `bedside_controller/display/refresh`, Status unter `bedside_controller/display/image_status/state`.
- MQTT-Anzeigekommando: Text an `bedside_controller/tm1638_display/set` senden, maximal 8 Zeichen; kürzere Texte werden rechts aufgefüllt.
- Noch deaktiviert: MAX98357A.
- Ziel: WLAN-/MQTT-/OTA-Verbindung testen, bevor Hardware schrittweise wieder aktiviert wird.

## Pflege-Checkliste (bei jeder Session aktualisieren)
- **Stand zuletzt aktualisiert am:** 04.12.2026
- **Zuletzt geändert von:** Chat-Assistent
- **Aktueller Stand:** Fotowiderstand, MQTT-Weboberfläche und TM1638 mit Tasten/LEDs/Anzeige aktiviert.
- **Nächster sinnvoller Schritt:** Hauptkonfiguration über OTA oder USB übertragen und WLAN/MQTT/OTA testen
- **Blocker/Probleme:** TM1638-Implementierung und aktive MAX98357A-Audio-Implementierung sind noch offen

## Wichtige Dateien
- Projektverdrahtung: [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md)
- ESPHome-Basis: [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml)
- Secrets-Vorlage: [esphome/secrets.yaml.example](esphome/secrets.yaml.example)
- TM1638-Doku: [docs/components/tastenfeld.md](docs/components/tastenfeld.md)
- DS18B20-Doku: [docs/components/ds18b20_datenblatt.md](docs/components/ds18b20_datenblatt.md)
- Display-Doku: [docs/components/display_zjy169_st7789v2_datenblatt.md](docs/components/display_zjy169_st7789v2_datenblatt.md)
- LoLin32-Board-Doku: [docs/components/wemos_lolin32_v1_datenblatt.md](docs/components/wemos_lolin32_v1_datenblatt.md)
- Pegelwandler-Doku: [docs/components/level_shifter_4ch_bss138_datenblatt.md](docs/components/level_shifter_4ch_bss138_datenblatt.md)
- MAX98357A-Doku: [docs/components/max98357a_datenblatt.md](docs/components/max98357a_datenblatt.md)
- Draw.io-Schaltplan: [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio)
- Normstil-SVG-Plan: [docs/projekt_schaltplan_normstil.svg](docs/projekt_schaltplan_normstil.svg)
- Mermaid-Plan: [docs/projekt_schaltplan_mermaid.md](docs/projekt_schaltplan_mermaid.md)

## Vereinbarte Pinbelegung (aktuell)
### Display `ST7789V2`
- `SCK` -> `GPIO18`
- `MOSI` -> `GPIO23`
- `CS` -> `GPIO21`
- `DC` -> `GPIO16`
- `RES` -> `GPIO17`
- `BLK` -> `GPIO27` (PWM, active-high; kein zusätzlicher MOSFET nötig, onboard geschaltet)
- `VCC` -> `3V3`
- `GND` -> `GND`

### `TM1638`
- `STB` -> `GPIO25` -> `LV1/HV1` -> `TM1638 STB`
- `CLK` -> `GPIO26` -> `LV2/HV2` -> `TM1638 CLK`
- `DIO` -> `GPIO33` -> `LV3/HV3` -> `TM1638 DIO`
- `VCC` -> `5V`
- `GND` -> `GND`

### `4-Kanal Pegelwandler`
- `HV` -> `5V`
- `LV` -> `3V3` (vom Wemos/ESP32-Board)
- `GND` -> `GND`
- `LV4/HV4` frei (Reserve)

### `DS18B20`
- `DQ` -> `GPIO32`
- `VDD` -> `3V3` (vom Wemos/ESP32-Board)
- `GND` -> `GND`
- Pull-up: `4.7kΩ` zwischen `DQ` und `3V3`

### `MAX98357A` (geplant)
- `DIN` -> `GPIO14`
- `BCLK` -> `GPIO19`
- `LRCLK/LRC` -> `GPIO22`
- `SD/Shutdown` -> `GPIO13` (LOW = lautlos aus, HIGH = Audio aktiv)
- `VIN` -> `5V` laut Modulangabe, alternativ `3V3` gemäß Boardbestückung
- `GND` -> gemeinsames `GND`

Die Lautstärke wird softwareseitig über ESPHome/Home Assistant geregelt. Zusätzlich kann der Verstärker über `GPIO13` lautlos abgeschaltet werden.

Geplante Audiofähigkeit:
- kurze System-/Warntöne
- Alarm-/Bestätigungstöne
- später MP3-Wiedergabe per ESPHome-Audio-/Media-Komponente, sofern Speicher und Firmware-Ressourcen ausreichen

## Hinweise zur Elektrik
- Alle Module müssen gemeinsame Masse (`GND`) haben.
- `TM1638` wird für den Dauerbetrieb mit `5V` und Pegelwandler betrieben. Für den ersten Test ist alternativ eine 3,3V-Direktverdrahtung ohne Pegelwandler dokumentiert.
- Display-Logik ist 3,3V und passt direkt zum ESP32.

## Versorgungskonzept (5V-Netzteil)
- Gesamtversorgung über kleines, stabiles `5V`-USB-Netzteil.
- `Wemos LoLin32 V1.0.0` über USB oder kompatiblen 5V/VIN-Pfad versorgen.
- `TM1638` direkt aus `5V` versorgen.
- `3.3V` für Logik/Display bevorzugt vom Onboard-Regler des ESP32-Boards nutzen.
- Diese Entscheidung ist für das Projekt fest: **3.3V kommt vom Wemos/ESP32-Board**.

### MCP1702-3302E/TO vs. Onboard-Regler
- Für den aktuellen Aufbau ist der **Onboard-3.3V-Regler** des ESP32 meist die beste und einfachste Lösung.
- `MCP1702-3302E/TO` ist nur sinnvoll, wenn du bewusst eine separate 3.3V-Schiene aufbauen willst.
- Wichtiger Praxispunkt: Display-Backlight und TM1638 ziehen Strom. Netzteil mit Reserve wählen (empfohlen mindestens `5V / 1A`, besser `2A`).

## Verfügbare Messausrüstung (für Entwicklung)
- Labornetzteil: `Konrad KA3002PS`
- Multimeter
- Oszilloskop: `DSO2C10`

Einsatz im Projekt:
- Stromprofil/Spitzen mit `KA3002PS` beobachten
- `5V`/`3V3`-Pegel mit Multimeter prüfen
- Versorgungseinbrüche, Ripple und Signalqualität (`SPI`, `TM1638`) mit `DSO2C10` prüfen

## Was in der YAML schon enthalten ist
In [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml):
- `wifi`, `api`, native OTA, `logger`, `mqtt`
- MQTT aktuell ohne Auth (`username/password` nicht gesetzt)
- SPI-Grundsetup
- Display (`st7789v`) mit einfacher Textausgabe
- `DS18B20` über `one_wire` + `dallas_temp`
- LDR über `adc` auf `GPIO35`: Spannung und normalisierte 0–100-%-Stufe
- Backlight als `light` über PWM (`ledc`)

## Was als Nächstes zu tun ist
1. `secrets.yaml` aus [esphome/secrets.yaml.example](esphome/secrets.yaml.example) erzeugen und echte Werte eintragen.
2. Hardware nach [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md) verdrahten.
3. ESPHome kompilieren/flashen und zuerst Display + DS18B20 testen.
4. Danach `TM1638`-Integration ergänzen (Tasten-Events, LEDs, Anzeige, MQTT-Mapping) mit der bestehenden Pegelwandler-Verdrahtung.
5. Optional: Schaltplan in [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio) final optisch aufräumen.

## Schnelltest ohne Verdrahtung
Der Smoke-Test wurde verworfen. Für den aktuellen Stand wird ausschließlich die Hauptkonfiguration verwendet.

## Eingebaute LoLin32-LED
- `GPIO5`, active-low: `LOW` = LED an, `HIGH` = LED aus
- **500ms-Takt:** kein WLAN und kein MQTT
- **1s-Takt:** WLAN verbunden, MQTT noch nicht verbunden
- **Dauerlicht:** MQTT verbunden
- Die Zustände werden über ESPHome-`wifi.on_connect/on_disconnect` und `mqtt.on_connect/on_disconnect` gesetzt.

## Offene Entscheidungen
- Exakte `TM1638`-Implementierung in ESPHome (direkt/extern/Custom).
- Feine UI-Logik auf Display (Statusseiten, Uhrzeit, MQTT-States).
- Nachtmodus-Regeln für Backlight (`Zeit`, `Tastendruck`, `Helligkeitsprofil`).
- Ob `LV4/HV4` als Reserve-Kanal für spätere 5V-I/O genutzt wird.

## MQTT Status Viewer

Lokale Webansicht unter: http://localhost:3000

```bash
cd esphome/mqttView
npm install
npm start
```

Standardwerte:
- Broker: `pi4:1883`
- Authentifizierung: keine
- MQTT-Präfix: `bedside_controller`

Die App zeigt aktuell:
- Gerätestatus
- blaue Status-LED
- Raumtemperatur aus dem DS18B20 auf GPIO32

Rohe MQTT-Topics, Discovery-/Debug-Daten und nicht aktive Hardware werden ausgeblendet.
Die Werte werden per WebSocket live aktualisiert.

---
Wenn du diesen Stand in einen neuen Chat gibst, kann sofort mit der `TM1638`-Integration und dem Flash-Test weitergemacht werden.

## WLAN-Verhalten
- Kein WLAN-Access-Point/Fallback-Modus.
- Kein Captive Portal.
- Das Board versucht kontinuierlich, sich mit den in `secrets.yaml` gespeicherten WLAN-Daten zu verbinden.