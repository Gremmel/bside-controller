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
- Schaltpläne: [docs/kicad/bedside_controller.kicad_sch](docs/kicad/bedside_controller.kicad_sch), [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio), [docs/projekt_schaltplan_mermaid.md](docs/projekt_schaltplan_mermaid.md), [docs/projekt_schaltplan_normstil.svg](docs/projekt_schaltplan_normstil.svg)
- Komponentenblätter unter [docs/components](docs/components)

Abschlussregel: Eine Änderung gilt erst als fertig, wenn die Dokumente synchron sind.

## Ziel des Projekts
Ein kompakter Controller neben dem Bett mit:
- Anzeige und Touchbedienung über Waveshare 3,5" IPS (ST7796S/FT6336U, 320 × 480)
- Abstandsmessung über `VL53L0X V2`
- Temperaturmessung via `DS18B20`
- Helligkeits-, RGB- und Näherungserkennung über `APDS-9960`
- Dimmbarer Display-Hintergrundbeleuchtung (`BLK` per PWM)
- Audioausgabe geplant: `MAX98357A/I2S` für Töne, Alarm-/Bestätigungstöne und später MP3.

## Aktueller Stand
- Aktuelles Controller-Board: `ESP32-S3-N16R8`.
- Komponenten-Dokumentation ist erstellt.
- Verdrahtungsübersicht ist erstellt.
- Erste ESPHome-Hauptkonfiguration ist erstellt.
- Mehrere Schaltplan-Formate sind vorhanden (SVG, Mermaid, Draw.io).
- Pinbelegung auf den ESP32-S3-N16R8 angepasst: Display-SPI auf GPIO9/11/12/10; Touch auf I²C GPIO38/39, APDS-9960 und VL53L0X testweise gemeinsam auf einem zweiten I²C-Bus mit GPIO19/20; DS18B20 auf GPIO8.
- `MAX98357A/I2S` ist über die ESPHome-I²S-Lautsprecherausgabe eingebunden; der
  Shutdown-Pin bleibt beim Start aus.
- MQTT-Konfiguration auf Broker **ohne Benutzer/Passwort** angepasst.
- Die RGB-LED des ESP32-S3-Boards an `GPIO48` zeigt den Betriebszustand: Rot ohne WLAN, Grün mit WLAN ohne MQTT, Lila bei vollständiger MQTT-Verbindung.
- Der APDS-9960 ersetzt den bisherigen LDR und gibt Helligkeit, RGB und Näherung digital aus; die Gestenerkennung ist deaktiviert.
- Waveshare-ST7796S-Display und FT6336U-Touch sind in der ESPHome-Konfiguration aktiviert.
- Lokale MQTT-Weboberfläche: [esphome/mqttView](esphome/mqttView), inklusive APDS-9960- und Statusinformationen.

## Aktiver Inbetriebnahme-Schritt
- Aktiv: WLAN, MQTT, OTA, Logger, die Onboard-RGB-LED auf GPIO48, der DS18B20 auf GPIO8, das Waveshare-Display, der FT6336U-Touch und der KY-040 samt Drucktaster auf GPIO40/41/42.
- Die Display-Navigation enthält Home, die vorgeladene Bildseite,
  Einstellungen sowie Sensor- und Aktortestseiten im Inbetriebnahmemodus.
- Nach jedem Start öffnet das Display automatisch den Inbetriebnahmemodus
  auf der Sensorwert-Seite.
- Der Drehencoder wechselt Seiten und bestätigt Menüpunkte. Im Aktortest
  lassen sich RGB-LED, Backlight, MAX98357A und Touch-Farbflächen prüfen;
  ein kurzer Testton wird lokal erzeugt. Die Testwerte werden auf dem Display
  angezeigt.
- Auf der Einstellungsseite öffnet der erste Rotary-Druck den Menümodus; der
  zweite Druck öffnet den markierten Menüpunkt. Die Zustandsstruktur ist für
  spätere Zahlenwerte mit einem separaten Editiermodus vorbereitet.
- Deaktiviert: API. VL53L0X, APDS-9960, MAX98357A und die vier zusätzlichen
  Taster sind in ESPHome aktiviert und müssen vor dem Flashen verdrahtet sein.
- Der KiCad-Schaltplan bleibt bis zum erfolgreichen Steckbrett-Prototyp auf seinem bisherigen Stand; APDS-9960 und VL53L0X werden dort später nachgezogen.
- Ziel: WLAN-/MQTT-/OTA-Verbindung testen, bevor Hardware schrittweise wieder aktiviert wird.

## Pflege-Checkliste (bei jeder Session aktualisieren)
- **Stand zuletzt aktualisiert am:** 08.12.2026
- **Zuletzt geändert von:** Chat-Assistent
- **Aktueller Stand:** ESPHome-Konfiguration mit DS18B20, VL53L0X, APDS-9960
  und MAX98357A; nativer KiCad-Zielschaltplan erstellt und mit ERC geprüft.
- **Nächster sinnvoller Schritt:** Sensorwerte und I²S-Ausgabe nach dem Verdrahten prüfen
- **Blocker/Probleme:** Für den MAX98357A muss der Shutdown-Schalter
  `MAX98357A Verstärker` zur Wiedergabe eingeschaltet werden.

## Wichtige Dateien
- Projektverdrahtung: [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md)
- KiCad-Schaltplan: [docs/kicad/bedside_controller.kicad_sch](docs/kicad/bedside_controller.kicad_sch)
- ESPHome-Basis: [esphome/bedside_controller.yaml](esphome/bedside_controller.yaml)
- Secrets-Vorlage: [esphome/secrets.yaml.example](esphome/secrets.yaml.example)
- DS18B20-Doku: [docs/components/ds18b20_datenblatt.md](docs/components/ds18b20_datenblatt.md)
- VL53L0X-Doku: [docs/components/vl53l0x_v2_datenblatt.md](docs/components/vl53l0x_v2_datenblatt.md)
- APDS-9960-Doku: [docs/components/apds_9960_datenblatt.md](docs/components/apds_9960_datenblatt.md)
- Display-/Touch-Doku: [docs/components/display_waveshare_3_5_cap_touch_datenblatt.md](docs/components/display_waveshare_3_5_cap_touch_datenblatt.md)
- ESP32-S3-N16R8-Board-Doku: [docs/components/esp32_s3_n16r8_pinout_datenblatt.md](docs/components/esp32_s3_n16r8_pinout_datenblatt.md)
- MAX98357A-Doku: [docs/components/max98357a_datenblatt.md](docs/components/max98357a_datenblatt.md)
- KY-040-Drehgeber-Doku: [docs/components/ky_040_datenblatt.md](docs/components/ky_040_datenblatt.md)
- Draw.io-Schaltplan: [docs/projekt_schaltplan.drawio](docs/projekt_schaltplan.drawio)
- Normstil-SVG-Plan: [docs/projekt_schaltplan_normstil.svg](docs/projekt_schaltplan_normstil.svg)
- Mermaid-Plan: [docs/projekt_schaltplan_mermaid.md](docs/projekt_schaltplan_mermaid.md)

## Vereinbarte Pinbelegung (aktuell)
### Waveshare 3,5" Display und Touch
- `MISO` -> `GPIO9`
- `SCK` -> `GPIO12`
- `MOSI` -> `GPIO11`
- `LCD_CS` -> `GPIO10`
- `LCD_DC` -> `GPIO16`
- `LCD_RST` -> `GPIO17`
- `LCD_BL` -> `GPIO15` (PWM, active-high)
- `TP_SDA` -> `GPIO38`
- `TP_SCL` -> `GPIO39`
- `TP_INT` -> `GPIO21`
- `TP_RST` -> `GPIO47`
- `VCC` -> `3V3`
- `GND` -> `GND`
- `3V3` und `SD_CS` am Modul bleiben unverbunden

### `VL53L0X V2`
- `VIN` -> `3V3`
- `GND` -> `GND`
- `SDA` -> `GPIO19` (zweiter I²C-Bus)
- `SCL` -> `GPIO20` (zweiter I²C-Bus)
- `GPIO1` -> nicht verbunden
- `XSHUT` -> nicht verbunden
- I²C-Adresse: `0x29`

### `APDS-9960`
- `VCC` / `VIN` -> `3V3`
- `VL`, falls vorhanden -> `3V3`
- `GND` -> `GND`
- `SDA` -> `GPIO19` (gemeinsam mit VL53L0X, Testbus)
- `SCL` -> `GPIO20` (gemeinsam mit VL53L0X, Testbus)
- `INT` -> nicht verbunden
- I²C-Adresse: `0x39`
- ersetzt LDR und 10-kΩ-Spannungsteiler; `GPIO4` bleibt frei

### `DS18B20`
- `DQ` -> `GPIO8`
- `VDD` -> `3V3` (vom ESP32-S3-Board)
- `GND` -> `GND`
- Pull-up: `4.7kΩ` zwischen `DQ` und `3V3`

### `KY-040` Drehgeber
- `CLK` -> `GPIO40`
- `DT` -> `GPIO41`
- `SW` -> `GPIO42`
- `VCC` -> `3V3`
- `GND` -> `GND`
- Drei vorhandene `10kΩ`-SMD-Pull-ups auf dem Modul; keine externen Pull-ups nötig

### Vier zusätzliche Taster
- `Taster 1` -> `GPIO1` -> `GND`
- `Taster 2` -> `GPIO2` -> `GND`
- `Taster 3` -> `GPIO5` -> `GND`
- `Taster 4` -> `GPIO6` -> `GND`
- Schaltung active-low mit internen ESP32-S3-Pull-ups und Software-Entprellung

Bedienkonzept:
- `Taster 1`: „Alles aus“, langer Tastendruck
- `Taster 2`: Schlafzimmerlicht an/aus
- `Taster 3`: Menü öffnen/schließen
- `Taster 4`: Zur Hauptseite zurückkehren
- Drehgeber drehen: Seiten oder Menüpunkte wechseln
- Drehgeber kurz drücken: Auswahl bestätigen
- Drehgeber optional lange drücken: zur Hauptseite zurückkehren

### `MAX98357A` (geplant)
- `DIN` -> `GPIO14`
- `BCLK` -> `GPIO13`
- `LRCLK/LRC` -> `GPIO18`
- `SD/Shutdown` -> `GPIO7` (LOW = lautlos aus, HIGH = Audio aktiv)
- `VIN` -> `5V` laut Modulangabe, alternativ `3V3` gemäß Boardbestückung
- `GND` -> gemeinsames `GND`

Die Lautstärke wird softwareseitig über ESPHome/Home Assistant geregelt. Zusätzlich kann der Verstärker über `GPIO7` lautlos abgeschaltet werden.

Geplante Audiofähigkeit:
- kurze System-/Warntöne
- Alarm-/Bestätigungstöne
- später MP3-Wiedergabe per ESPHome-Audio-/Media-Komponente, sofern Speicher und Firmware-Ressourcen ausreichen

## Hinweise zur Elektrik
- Alle Module müssen gemeinsame Masse (`GND`) haben.
- Display und Touch werden mit 3,3 V betrieben und passen damit direkt zum ESP32.

## Versorgungskonzept (5V-Netzteil)
- Gesamtversorgung über kleines, stabiles `5V`-USB-Netzteil.
- `ESP32-S3-N16R8` über USB oder den 5V-Pin versorgen.
- `3.3V` für Logik/Display bevorzugt vom Onboard-Regler des ESP32-Boards nutzen.
- Diese Entscheidung ist für das Projekt fest: **3.3V kommt vom ESP32-S3-Board**.

### MCP1702-3302E/TO vs. Onboard-Regler
- Für den aktuellen Aufbau ist der **Onboard-3.3V-Regler** des ESP32 meist die beste und einfachste Lösung.
- `MCP1702-3302E/TO` ist nur sinnvoll, wenn du bewusst eine separate 3.3V-Schiene aufbauen willst.
- Das Waveshare-Modul benötigt laut Hersteller etwa 63 mA bei 3,3 V. Netzteil und Onboard-Regler trotzdem mit Reserve betreiben (empfohlen mindestens `5V / 1A`, besser `2A`).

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
- ESP32-S3-Boardprofil `esp32-s3-devkitc1-n16r8`, `16MB` Flash und `8MB` Octal-PSRAM
- Aktiv: `wifi`, native OTA, `logger`, `mqtt` und die Onboard-RGB-LED
- MQTT aktuell ohne Auth (`username/password` nicht gesetzt)
- Aktiv: DS18B20 als Raumtemperatursensor über 1-Wire auf GPIO8
- Auskommentiert: API, SPI, I²C, Display, Touch, VL53L0X, APDS-9960 und Display-Backlight

## ESPHome kompilieren und übertragen

Alle Befehle werden im Stammverzeichnis dieses Projekts ausgeführt.

### Feste ESPHome-Version

Die für das Projekt verbindliche ESPHome-Version steht in
[requirements-esphome.txt](requirements-esphome.txt). Alle Repository-Skripte
verwenden automatisch die Python-Umgebung `.venv` und gleichen die installierte
ESPHome-Version bei Bedarf an. Dadurch werden `config`, `compile`, `run` und
`upload` auf allen Rechnern mit derselben ESPHome-Version ausgeführt.

Beim ersten Skriptaufruf wird `.venv` falls nötig automatisch erstellt. Die
Ausführung benötigt dann eine Internetverbindung, um die festgelegte Version und
ihre Abhängigkeiten zu installieren.

Manuell kann der projektspezifische ESPHome-Wrapper verwendet werden:

```bash
./esphome/esphome.sh config esphome/bedside_controller.yaml
```

Die bestehende virtuelle Umgebung kann alternativ explizit aktiviert werden:

```bash
source .venv/bin/activate
esphome version
```

Direkt verwendetes, global installiertes `esphome` ist ausdrücklich nicht Teil
des reproduzierbaren Projektablaufs, da es eine abweichende Version haben kann.

Vor dem ersten Kompilieren muss
[esphome/secrets.yaml](esphome/secrets.yaml) anhand von
[esphome/secrets.yaml.example](esphome/secrets.yaml.example) angelegt und mit
den eigenen WLAN- und MQTT-Daten gefüllt werden.

### Konfiguration prüfen

```bash
./esphome/esphome.sh config esphome/bedside_controller.yaml
```

Dieser Befehl prüft die YAML-Datei, kompiliert und überträgt aber noch nichts.

### Nur kompilieren

```bash
./esphome/esphome.sh compile esphome/bedside_controller.yaml
```

Damit wird die Firmware erzeugt, aber noch nicht auf das Board übertragen.

### Erstes Flashen über USB

Das ESP32-S3 per USB anschließen und ausführen:

```bash
./esphome/run_bedside.sh
```

ESPHome fragt bei mehreren verfügbaren Übertragungswegen nach dem gewünschten
USB-Gerät. Alternativ kann der Port ausdrücklich angegeben werden:

```bash
./esphome/esphome.sh run esphome/bedside_controller.yaml --device /dev/ttyACM0
```

Der tatsächliche Port kann auch `/dev/ttyACM1` oder `/dev/ttyUSB0` heißen.
Falls das Board nicht automatisch in den Flashmodus wechselt:

1. `BOOT` gedrückt halten.
2. `RESET` kurz drücken und wieder loslassen.
3. `BOOT` loslassen.
4. Den Flashbefehl erneut ausführen.

`esphome run` kompiliert, flasht und öffnet anschließend die seriellen Logs.

### Spätere Übertragung per OTA

Nach dem ersten erfolgreichen USB-Flash kann über WLAN aktualisiert werden:

```bash
./esphome/esphome.sh run esphome/bedside_controller.yaml --device bedside-controller.local
```

Wenn bereits kompiliert wurde und nur die vorhandene Firmware übertragen
werden soll:

```bash
./esphome/upload_bedside_controller.sh bedside-controller.local
```

Der Rechner und der ESP32 müssen sich dafür im selben Netzwerk befinden. Falls
die `.local`-Adresse nicht aufgelöst wird, kann statt
`bedside-controller.local` die IP-Adresse des Controllers verwendet werden.

## Was als Nächstes zu tun ist
1. `secrets.yaml` aus [esphome/secrets.yaml.example](esphome/secrets.yaml.example) erzeugen und echte Werte eintragen.
2. ESPHome konfigurieren, kompilieren und per OTA übertragen.
3. WLAN, MQTT, OTA, Status-RGB-LED und DS18B20-Messwerte prüfen.
4. Hardware nach [docs/projekt_verkabelung.md](docs/projekt_verkabelung.md) schrittweise verdrahten und aktivieren.

## Schnelltest ohne Verdrahtung
Der Smoke-Test wurde verworfen. Für den aktuellen Stand wird ausschließlich die Hauptkonfiguration verwendet.

## Eingebaute ESP32-S3-RGB-LED
- Die RGB-LED ist an `GPIO48` angebunden.
- **Rot:** keine WLAN-Verbindung oder Startphase
- **Grün:** WLAN verbunden, MQTT noch nicht verbunden
- **Lila:** WLAN und MQTT verbunden, Controller betriebsbereit

## Offene Entscheidungen
- Feine UI-Logik auf Display (Statusseiten, Uhrzeit, MQTT-States).
- Nachtmodus-Regeln für Backlight (`Zeit`, `Helligkeitsprofil`).
- MQTT-Kommandos beziehungsweise Home-Assistant-Aktionen für „Alles aus“ und Schlafzimmerlicht festlegen.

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
- APDS-9960-Helligkeits-, RGB-, Näherungs- und Gestenwerte
- Raumtemperatur aus dem DS18B20 auf GPIO8

Rohe MQTT-Topics, Discovery-/Debug-Daten und nicht aktive Hardware werden ausgeblendet.
Die Werte werden per WebSocket live aktualisiert.

## WLAN-Verhalten
- Kein WLAN-Access-Point/Fallback-Modus.
- Kein Captive Portal.
- Das Board versucht kontinuierlich, sich mit den in `secrets.yaml` gespeicherten WLAN-Daten zu verbinden.