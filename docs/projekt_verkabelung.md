# Projektübersicht – ESPHome Bedside Controller

## Ziel
Kompaktes Bedside-Controller-Projekt mit:
- `ESP32-S3-N16R8`
- Waveshare 3,5" Capacitive Touch LCD (ST7796S/FT6336U, 320 × 480)
- `VL53L0X V2` Laser-Distanzsensor
- `APDS-9960` RGB-, Näherungs- und Umgebungslichtsensor
- `DS18B20` Temperatursensor
- Steuerung/Anbindung per `MQTT`

## Ordnerstruktur
- [components/ds18b20_datenblatt.md](components/ds18b20_datenblatt.md)
- [components/vl53l0x_v2_datenblatt.md](components/vl53l0x_v2_datenblatt.md)
- [components/apds_9960_datenblatt.md](components/apds_9960_datenblatt.md)
- [components/display_waveshare_3_5_cap_touch_datenblatt.md](components/display_waveshare_3_5_cap_touch_datenblatt.md)
- [components/esp32_s3_n16r8_pinout_datenblatt.md](components/esp32_s3_n16r8_pinout_datenblatt.md)
- [components/ky_040_datenblatt.md](components/ky_040_datenblatt.md)
- KiCad-Schaltplan in [kicad/bedside_controller.kicad_sch](kicad/bedside_controller.kicad_sch)
- Bilder in [raw](raw)
- ESPHome-Konfiguration in [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml)

## Finale Pin-Matrix (konfliktarm)

In allen folgenden Anschlusstabellen bezeichnet „Stiftleiste / Pin-Nr.“ die
physische Position am ESP-Devboard, nicht die GPIO-Nummer. Die Zählung erfolgt
je Stiftleiste von oben nach unten gemäß dem
[dokumentierten ESP32-S3-Board-Pinout](components/esp32_s3_n16r8_pinout_datenblatt.md#2-pin-belegung-pinout-table).
Vor dem Anschließen die Signalbeschriftung am Board abgleichen.

## Versorgung (verbindlich)
- Einspeisung: `5V` über USB-Netzteil in das ESP32-S3-N16R8-Board.
- Das Board verfügt über eine adressierbare RGB-LED an `GPIO48`.
- Statusfarbe: Rot ohne WLAN, Grün mit WLAN ohne MQTT, Lila bei vollständiger MQTT-Verbindung.
- `3V3` wird **vom Onboard-Regler des ESP32-S3-Boards** bereitgestellt.
- Externer 3,3V-Regler (`MCP1702`) wird in diesem Projekt **nicht** verwendet.

Empfehlung Netzteil:
- mindestens `5V / 1A`, besser `5V / 2A` Reserve.

ESPHome-Boardprofil:
- `board: esp32-s3-devkitc1-n16r8`
- `flash_size: 16MB`
- Octal-PSRAM: `psram: mode: octal`
- `GPIO35` bis `GPIO37` sowie `GPIO33`/`GPIO34` bleiben aufgrund der Octal-PSRAM-Belegung im Projekt unbelegt.

### Waveshare 3,5" Display und Touch
| Modul-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `GND` | `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |
| `VCC` | `3V3` (vom ESP32-S3-Board) | rechts / 21 oder 22 |
| `3V3` | nicht verbunden | – |
| `MISO` | `GPIO9` | rechts / 8 |
| `MOSI` | `GPIO11` | rechts / 6 |
| `SCLK` | `GPIO12` | rechts / 5 |
| `SD_CS` | nicht verbunden | – |
| `LCD_CS` | `GPIO10` | rechts / 7 |
| `LCD_DC` | `GPIO16` | rechts / 14 |
| `LCD_RST` | `GPIO17` | rechts / 13 |
| `LCD_BL` | `GPIO15` (PWM, active-high) | rechts / 15 |
| `TP_SDA` | `GPIO38` | links / 13 |
| `TP_SCL` | `GPIO39` | links / 14 |
| `TP_INT` | `GPIO21` | links / 5 |
| `TP_RST` | `GPIO47` | links / 6 |

Der ST7796S nutzt SPI, der FT6336U-Touchcontroller I²C. Die Display-Navigation
enthält Home, die vorgeladene Bildseite, Einstellungen sowie Sensor- und
Aktortestseiten. Die Sensorseite zeigt die Messwerte von DS18B20, VL53L0X und
APDS-9960 sowie die Zustände der Taster und des Drehgebers.

Die Farbtasten wählen von links nach rechts Rot, Grün, Blau, Lila, Weiß und
„Aus“. Die gewählte Farbe wird umrandet. Ein Farbtipp schaltet die LED mit
der zuletzt eingestellten Helligkeit ein; „Aus“ behält Farbe und Helligkeit
für das nächste Einschalten bei. Der Schieber regelt durch Tippen oder Ziehen
von 0 bis 100 %. Bei 0 % ist die LED aus; ein höherer Wert schaltet sie wieder
ein. Ziehen wird nur übernommen, wenn die Berührung auf dem Schieber begann.
Änderungen werden ohne Überblendung direkt an die Onboard-LED übergeben,
nicht an die Display-Hintergrundbeleuchtung.

Die bisherigen WLAN-/MQTT-Statusfarben bleiben aktiv: Verbindungswechsel
können die manuell gewählte LED-Farbe und Helligkeit wieder überschreiben.

Im Aktortest können RGB-LED und Touch-Farbflächen geprüft werden. Der
Inbetriebnahmemodus wird über Einstellungen geöffnet und beim Rücksprung zur
Home-Seite verlassen. Der SPI-Takt beträgt 20 MHz. Bei Bildfehlern mit langen
Steckbrettleitungen zunächst wieder auf 10 MHz zurückgehen.
Zum Prüfen nacheinander die Ecken berühren: oben links entspricht ungefähr
`X=0, Y=0`, unten rechts `X=319, Y=479`. Bei Abweichungen müssen die
Touchachsen anhand des Hardwaretests angepasst werden.

Der MQTT-Schalter „Display Inbetriebnahme“ ist standardmäßig eingeschaltet
und speichert seine Einstellung. Nach jedem Einschalten startet die Ansicht
automatisch auf der Inbetriebnahmeseite mit den Sensorwerten.
Ausgeschaltet zeigt er wieder das HTTP-Testbild.
Die lokale Live-Anzeige benötigt weder WLAN noch einen laufenden Bildserver.
Die Bilddownload-Funktion bleibt verfügbar und lädt per HTTP unter
`http://192.168.178.5:8080/display.jpg`. Das Testbild hat 320 × 480 Pixel.

Das JPEG wird in ESPHome mit voller Auflösung von 320 × 480 Pixeln dekodiert
und ohne Skalierung gezeichnet. Die endgültige Rotation und
Touchachsen-Transformation werden beim ersten Hardwaretest festgelegt.

MQTT-Steuerung:
- Neue URL setzen und sofort laden: `bedside_controller/display/image_url/set`
- Letzte URL erneut laden: `bedside_controller/display/refresh`
- Status (`loading`, `ready`, `ready_cached`, `error`): `bedside_controller/display/image_status/state`

### VL53L0X V2 Laser-Distanzsensor
| VL53L0X-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `VIN` | `3V3` | rechts / 21 oder 22 |
| `GND` | `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |
| `SDA` | `GPIO19` | links / 3 |
| `SCL` | `GPIO20` | links / 4 |
| `GPIO1` | nicht verbunden | – |
| `XSHUT` | nicht verbunden | – |

Der VL53L0X nutzt mit der Standardadresse `0x29` einen eigenen I²C-Bus auf
GPIO19/GPIO20. Der FT6336U-Touchcontroller bleibt auf GPIO38/GPIO39.
Für diesen separaten Bus müssen SDA und SCL jeweils über einen Pull-up
(typischerweise 4,7 kΩ) an `3V3` gezogen werden, sofern das VL53L0X-Breakout
keine eigenen I²C-Pull-ups besitzt.
`XSHUT` wird erst benötigt, wenn mehrere VL53L0X am selben Bus verwendet
werden sollen.

### DS18B20
| DS18B20-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `VDD` | `3V3` (vom ESP32-S3-Board) | rechts / 21 oder 22 |
| `GND` | `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |
| `DQ` | `GPIO8` | rechts / 11 |

### TO-92-Gehäuse (flache Seite vorne, Pins nach unten)

```text
  flache Seite zeigt zum Betrachter
        ┌─────────┐
        │ DS18B20 │
        └──┬──┬──┬┘
           │  │  │
         GND  DQ VDD
```

Zusatz:
- `4,7 kΩ` Pull-up zwischen `DQ` und `3V3`.

### APDS-9960 RGB- und Gestensensor
| APDS-9960-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `VCC` / `VIN` | `3V3` | rechts / 21 oder 22 |
| `VL`, falls vorhanden | `3V3` | rechts / 21 oder 22 |
| `GND` | `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |
| `SDA` | `GPIO19` | links / 3 |
| `SCL` | `GPIO20` | links / 4 |
| `INT` | nicht verbunden | – |

Der APDS-9960 ersetzt den LDR und dessen 10-kΩ-Spannungsteiler vollständig.
Für den aktuellen Bustest teilt er sich GPIO19/GPIO20 mit dem VL53L0X.
Aktiviert ist zunächst nur der Clear-Kanal für Umgebungslicht; die
Gestenerkennung bleibt deaktiviert.
Der Sensor verwendet die
I²C-Adresse `0x39`; damit kollidiert er weder mit dem FT6336U-Touchcontroller
auf `0x38` noch mit dem VL53L0X auf `0x29`. Ein vorhandener `VL`-Pin versorgt
die IR-LED für Näherungs- und Gestenerkennung und muss ebenfalls an `3V3`.

### KY-040 Drehgeber mit Drucktaster
| KY-040-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `CLK` | `GPIO40` | links / 15 |
| `DT` | `GPIO41` | links / 16 |
| `SW` | `GPIO42` | links / 17 |
| `+` / `VCC` | `3V3` | rechts / 21 oder 22 |
| `GND` | gemeinsames `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |

Das vorhandene Modul besitzt auf der Rückseite drei `10-kΩ`-Pull-up-Widerstände für `CLK`, `DT` und `SW`. Zusätzliche externe Pull-ups sind daher nicht erforderlich. Der Encoder wird mit `3V3` betrieben; das Modul darf nicht mit `5V` an die ESP32-S3-Eingänge angeschlossen werden.

Der KY-040 ist in ESPHome aktiviert. Der Zähler startet nach jedem Neustart
bei `0` und zählt in beide Richtungen (`resolution: 1`). Auf der
Inbetriebnahmeseite erscheinen Zählerstand, letzte Drehrichtung und
Tastenzustand (`frei` / `gedrueckt`). Der active-low-Taster ist beim Drücken
und Loslassen mit jeweils 10 ms entprellt. Zähler und Taste stehen auch
über MQTT als „Navigationsgeber“ und „Navigationsgeber Taste“ zur Verfügung.
Der Drehencoder regelt die Display-Hintergrundbeleuchtung: rechts um
5 Prozentpunkte heller, links um 5 Prozentpunkte dunkler, begrenzt auf
0–100 %. Bei 0 % ist das Display dunkel; ein Schritt nach rechts schaltet
es mit 5 % wieder ein. Die Änderung erfolgt ohne Überblendung und funktioniert
auch bei angezeigtem HTTP-Testbild. Auf der Inbetriebnahmeseite steht die
aktuelle Einstellung als „Display: …%“ beim Drehgeber.
Der Drucktaster dient weiterhin nur der Diagnose; die Onboard-RGB-LED wird
unabhängig davon über die Touchflächen gesteuert.

Beim Test eine Rastung nach rechts und links drehen und den Taster drücken:
Zählrichtung und Schritte pro Rastung am konkreten Modul prüfen. Bei
vertauschter Richtung `pin_a` und `pin_b` in der Konfiguration tauschen.

### Vier zusätzliche Taster
| Taster | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. | Beschaltung |
|---|---|---|---|
| `Taster 1` | `GPIO1` | links / 19 | eine Seite am GPIO, andere an `GND` |
| `Taster 2` | `GPIO2` | links / 18 | eine Seite am GPIO, andere an `GND` |
| `Taster 3` | `GPIO5` | rechts / 18 | eine Seite am GPIO, andere an `GND` |
| `Taster 4` | `GPIO6` | rechts / 17 | eine Seite am GPIO, andere an `GND` |

Gemeinsames `GND`: rechts / 1, alternativ links / 1, 2 oder 22.

Die Taster sind in ESPHome als active-low-Binary-Sensoren mit den internen
Pull-ups des ESP32-S3 und 10 ms Software-Entprellung umgesetzt. Ihre Zustände
werden über MQTT veröffentlicht.

Verbindliche erste Bedienzuordnung:

| Taster | Aktion |
|---|---|
| `Taster 1` | „Alles aus“, zur Sicherheit als langer Tastendruck |
| `Taster 2` | Schlafzimmerlicht an/aus |
| `Taster 3` | Menü öffnen/schließen |
| `Taster 4` | Zur Hauptseite zurückkehren |

Die Bildschirmseiten werden nicht über separate Direktwahltasten gewählt:

- Drehgeber drehen: zwischen Seiten oder Menüpunkten wechseln
- Drehgeber kurz drücken: Auswahl bestätigen
- Drehgeber optional lange drücken: zur Hauptseite zurückkehren

### MAX98357A Audioverstärker
| MAX98357A-Pin | ESP32-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `DIN` | `GPIO14` | rechts / 3 |
| `BCLK` | `GPIO13` | rechts / 4 |
| `LRCLK/LRC` | `GPIO18` | rechts / 12 |
| `SD/Shutdown` | `GPIO7` | rechts / 16 |
| `VIN` | `5V` oder `3V3` gemäß Modul | `5V`: rechts / 2; `3V3`: rechts / 21 oder 22 |
| `GND` | gemeinsames `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |

Ruhezustand: `GPIO7 = LOW` schaltet den Verstärker aus. Für die Wiedergabe `GPIO7 = HIGH`.
Die Lautstärke wird softwareseitig über ESPHome/HA geregelt. Geplante Fähigkeiten: System-/Alarmtöne und später optional MP3-Wiedergabe.

## Elektrische Hinweise
- Gemeinsame Masse (`GND`) für **alle** Module.
- Display läuft auf `3,3V` und passt direkt zum ESP32.
- Backlight (`BLK`) per PWM für Nachtmodus dimmbar.

### Display-Backlight
- Die Backlight-Ansteuerung ist im Waveshare-Modul integriert.
- Kein zusätzlicher externer MOSFET nötig.
- `LCD_BL = GND/LOW` -> Backlight aus.
- `LCD_BL = 3V3/HIGH` -> Backlight an.
- ESPHome-PWM über `GPIO15`: 0 % = aus, 100 % = volle Helligkeit.
- Der KY-040 regelt diese Helligkeit in 5-%-Schritten. Der Touch-Schieber
  bleibt ausschließlich für die Onboard-RGB-LED zuständig.

## Nächste Schritte
1. [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml) ohne externe Hardware flashen und WLAN/MQTT/OTA prüfen.
2. Anschließend schrittweise nach Pin-Matrix beziehungsweise [KiCad-Schaltplan](kicad/bedside_controller.kicad_sch) verdrahten.
3. Display und DS18B20 als erste externe Baugruppen aktivieren und testen.