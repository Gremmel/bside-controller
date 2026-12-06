# ESPHome Bedside Controller – Übergabe für neuen Chat

Dieses Repository enthält die aktuelle Planung für einen Nachttisch-Controller auf Basis eines `ESP32-S3-N16R8` mit `ESPHome` und `MQTT`.

## Wichtige Arbeitsregel für jeden neuen Chat/Assistenten
**Diese Datei ist die zentrale Übergabequelle.**

Jeder Assistent/Bot soll bei jeder relevanten Änderung **zwingend** diese Datei aktualisieren, sodass die Chat-Historie nicht benötigt wird.

Pflicht-Updates in dieser Datei nach Änderungen:
- geänderte Pinbelegung
- neue/verschobene Dateien
- Änderungen an `esphome/bedside_controller.yaml`
- neue Entscheidungen (z. B. Komponenten ja/nein)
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
- Temperaturmessung via `DS18B20`
- Helligkeitsmessung via `Fotowiderstand/LDR` (Spannung und 0–100 %)
- Dimmbarer Display-Hintergrundbeleuchtung (`BLK` per PWM)
- Audioausgabe geplant: `MAX98357A/I2S` für Töne, Alarm-/Bestätigungstöne und später MP3.

## Aktueller Stand
- Aktuelles Controller-Board: `ESP32-S3-N16R8`.
- Komponenten-Dokumentation ist erstellt.
- Verdrahtungsübersicht ist erstellt.
- Erste ESPHome-Hauptkonfiguration ist erstellt.
- Mehrere Schaltplan-Formate sind vorhanden (SVG, Mermaid, Draw.io).
- Pinbelegung auf den ESP32-S3-N16R8 angepasst: Display-SPI auf GPIO12/11/10, DS18B20 auf GPIO8 und LDR auf ADC1 GPIO4.
- `MAX98357A/I2S` ist geplant und als Pinreservierung dokumentiert.
- MQTT-Konfiguration auf Broker **ohne Benutzer/Passwort** angepasst.
- Die RGB-LED des ESP32-S3-Boards an `GPIO48` zeigt den Betriebszustand: Rot ohne WLAN, Orange mit WLAN ohne MQTT, Grün bei vollständiger MQTT-Verbindung.
- Foto­widerstand numerisch über ADC1 `GPIO4` (Spannung und 0–100 %).
- Hauptkonfiguration enthält DS18B20 und den LDR-Wert.
- ST7789-CUSTOM-Konfiguration mit `offset_width: 0` und `offset_height: 0` validiert.
- Lokale MQTT-Weboberfläche: [esphome/mqttView](esphome/mqttView), inklusive LDR und Statusinformationen.

## Aktiver Inbetriebnahme-Schritt
- Aktiv: WLAN, MQTT, OTA, API und DS18B20 auf GPIO8.
- DS18B20-Pull-up: `4.7kΩ` zwischen DQ und 3V3.
- LDR aktiv auf `GPIO4` (ADC1, Spannung und normalisierte 0–100-%-Stufe).
- ST7789V2 aktiv mit HTTP-Bildanzeige. Standardbild: `http://192.168.178.5:8080/display.jpg` (JPEG, 240 × 280).
- ST7789V2: `offset_width: 20` für den 20-Zeilen-Startbereich im 240×320-RAM des Controllers und SPI mit 10 MHz für stabile Steckbrettleitungen.
- Online-Bilder werden wegen des begrenzten ESP32-RAM intern auf 120×140 dekodiert und beim Zeichnen 2-fach auf 240×280 skaliert.
- Node.js-Testbildserver unter [esphome/displayImageServer](esphome/displayImageServer) liefert ein passendes 240 × 280-JPEG auf Port 8080.
- Display-Bild per MQTT: URL an `bedside_controller/display/image_url/set`, Reload an `bedside_controller/display/refresh`, Status unter `bedside_controller/display/image_status/state`.
- Noch deaktiviert: MAX98357A.
- Ziel: WLAN-/MQTT-/OTA-Verbindung testen, bevor Hardware schrittweise wieder aktiviert wird.

## Pflege-Checkliste (bei jeder Session aktualisieren)
- **Stand zuletzt aktualisiert am:** 06.12.2026
- **Zuletzt geändert von:** Chat-Assistent
- **Aktueller Stand:** Fotowiderstand und MQTT-Weboberfläche aktiviert; der Übergabeplan enthält keine TM1638-/Pegelwandler-Komponenten mehr.
- **Nächster sinnvoller Schritt:** Hauptkonfiguration über OTA oder USB übertragen und WLAN/MQTT/OTA testen
- **Blocker/Probleme:** Aktive MAX98357A-Audio-Implementierung ist noch offen

## Wichtige Dateien
- Projektverdrahtung: [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md)
- ESPHome-Basis: [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml)
- Secrets-Vorlage: [esphome/secrets.yaml.example](esphome/secrets.yaml.example)
- DS18B20-Doku: [docs/components/ds18b20_datenblatt.md](docs/components/ds18b20_datenblatt.md)
- Display-Doku: [docs/components/display_zjy169_st7789v2_datenblatt.md](docs/components/display_zjy169_st7789v2_datenblatt.md)
- ESP32-S3-N16R8-Board-Doku: [docs/components/esp32_s3_n16r8_pinout_datenblatt.md](docs/components/esp32_s3_n16r8_pinout_datenblatt.md)
- MAX98357A-Doku: [docs/components/max98357a_datenblatt.md](docs/components/max98357a_datenblatt.md)
- Draw.io-Schaltplan: [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio)
- Normstil-SVG-Plan: [docs/projekt_schaltplan_normstil.svg](docs/projekt_schaltplan_normstil.svg)
- Mermaid-Plan: [docs/projekt_schaltplan_mermaid.md](docs/projekt_schaltplan_mermaid.md)

## Vereinbarte Pinbelegung (aktuell)
### Display `ST7789V2`
- `SCK` -> `GPIO12`
- `MOSI` -> `GPIO11`
- `CS` -> `GPIO10`
- `DC` -> `GPIO16`
- `RES` -> `GPIO17`
- `BLK` -> `GPIO15` (PWM, active-high; kein zusätzlicher MOSFET nötig, onboard geschaltet)
- `VCC` -> `3V3`
- `GND` -> `GND`

### `DS18B20`
- `DQ` -> `GPIO8`
- `VDD` -> `3V3` (vom ESP32-S3-Board)
- `GND` -> `GND`
- Pull-up: `4.7kΩ` zwischen `DQ` und `3V3`

### `MAX98357A` (geplant)
- `DIN` -> `GPIO14`
- `BCLK` -> `GPIO13`
- `LRCLK/LRC` -> `GPIO18`
- `SD/Shutdown` -> `GPIO7` (LOW = lautlos aus, HIGH = Audio aktiv)
- `VIN` -> `5V` laut Modulangabe, alternativ `3V3` gemäß Boardbestückung
- `GND` -> gemeinsames `GND`

Die Lautstärke wird softwareseitig über ESPHome/Home Assistant geregelt. Zusätzlich kann der Verstärker über `GPIO13` lautlos abgeschaltet werden.

Geplante Audiofähigkeit:
- kurze System-/Warntöne
- Alarm-/Bestätigungstöne
- später MP3-Wiedergabe per ESPHome-Audio-/Media-Komponente, sofern Speicher und Firmware-Ressourcen ausreichen

## Hinweise zur Elektrik
- Alle Module müssen gemeinsame Masse (`GND`) haben.
- Display-Logik ist 3,3V und passt direkt zum ESP32.

## Versorgungskonzept (5V-Netzteil)
- Gesamtversorgung über kleines, stabiles `5V`-USB-Netzteil.
- `ESP32-S3-N16R8` über USB oder den 5V-Pin versorgen.
- `3.3V` für Logik/Display bevorzugt vom Onboard-Regler des ESP32-Boards nutzen.
- Diese Entscheidung ist für das Projekt fest: **3.3V kommt vom ESP32-S3-Board**.

### MCP1702-3302E/TO vs. Onboard-Regler
- Für den aktuellen Aufbau ist der **Onboard-3.3V-Regler** des ESP32 meist die beste und einfachste Lösung.
- `MCP1702-3302E/TO` ist nur sinnvoll, wenn du bewusst eine separate 3.3V-Schiene aufbauen willst.
- Wichtiger Praxispunkt: Display-Backlight zieht Strom. Netzteil mit Reserve wählen (empfohlen mindestens `5V / 1A`, besser `2A`).

## Verfügbare Messausrüstung (für Entwicklung)
- Labornetzteil: `Konrad KA3002PS`
- Multimeter
- Oszilloskop: `DSO2C10`

Einsatz im Projekt:
- Stromprofil/Spitzen mit `KA3002PS` beobachten
- `5V`/`3V3`-Pegel mit Multimeter prüfen
- Versorgungseinbrüche, Ripple und Signalqualität (`SPI`) mit `DSO2C10` prüfen

## Was in der YAML schon enthalten ist
In [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml):
- `wifi`, `api`, native OTA, `logger`, `mqtt`
- MQTT aktuell ohne Auth (`username/password` nicht gesetzt)
- SPI-Grundsetup
- Display (`st7789v`) mit einfacher Textausgabe
- `DS18B20` über `one_wire` + `dallas_temp`
- LDR über `adc` auf `GPIO4` (ADC1): Spannung und normalisierte 0–100-%-Stufe
- Backlight als `light` über PWM (`ledc`)

## Was als Nächstes zu tun ist
1. `secrets.yaml` aus [esphome/secrets.yaml.example](esphome/secrets.yaml.example) erzeugen und echte Werte eintragen.
2. Hardware nach [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md) verdrahten.
3. ESPHome kompilieren/flashen und zuerst Display + DS18B20 testen.
4. Optional: Schaltplan in [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio) final optisch aufräumen.

## Schnelltest ohne Verdrahtung
Der Smoke-Test wurde verworfen. Für den aktuellen Stand wird ausschließlich die Hauptkonfiguration verwendet.

## Eingebaute ESP32-S3-RGB-LED
- Die RGB-LED ist an `GPIO48` angebunden.
- **Rot:** keine WLAN-Verbindung oder Startphase
- **Orange:** WLAN verbunden, MQTT noch nicht verbunden
- **Grün:** WLAN und MQTT verbunden, Controller betriebsbereit

## Offene Entscheidungen
- Feine UI-Logik auf Display (Statusseiten, Uhrzeit, MQTT-States).
- Nachtmodus-Regeln für Backlight (`Zeit`, `Helligkeitsprofil`).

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
- LDR-Messwert
- Raumtemperatur aus dem DS18B20 auf GPIO8

Rohe MQTT-Topics, Discovery-/Debug-Daten und nicht aktive Hardware werden ausgeblendet.
Die Werte werden per WebSocket live aktualisiert.

## WLAN-Verhalten
- Kein WLAN-Access-Point/Fallback-Modus.
- Kein Captive Portal.
- Das Board versucht kontinuierlich, sich mit den in `secrets.yaml` gespeicherten WLAN-Daten zu verbinden.