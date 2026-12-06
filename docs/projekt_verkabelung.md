# Projektübersicht – ESPHome Bedside Controller

## Ziel
Kompaktes Bedside-Controller-Projekt mit:
- `ESP32-S3-N16R8`
- `ST7789V2` 1,69" TFT (240x280)
- `DS18B20` Temperatursensor
- Steuerung/Anbindung per `MQTT`

## Ordnerstruktur
- [components/ds18b20_datenblatt.md](components/ds18b20_datenblatt.md)
- [components/display_zjy169_st7789v2_datenblatt.md](components/display_zjy169_st7789v2_datenblatt.md)
- [components/esp32_s3_n16r8_pinout_datenblatt.md](components/esp32_s3_n16r8_pinout_datenblatt.md)
- Bilder in [raw](raw)
- ESPHome-Konfiguration in [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml)

## Finale Pin-Matrix (konfliktarm)

## Versorgung (verbindlich)
- Einspeisung: `5V` über USB-Netzteil in das ESP32-S3-N16R8-Board.
- Das Board verfügt über eine adressierbare RGB-LED an `GPIO48`.
- Statusfarbe: Rot ohne WLAN, Orange mit WLAN ohne MQTT, Grün bei vollständiger MQTT-Verbindung.
- `3V3` wird **vom Onboard-Regler des ESP32-S3-Boards** bereitgestellt.
- Externer 3,3V-Regler (`MCP1702`) wird in diesem Projekt **nicht** verwendet.

Empfehlung Netzteil:
- mindestens `5V / 1A`, besser `5V / 2A` Reserve.

### ST7789V2 Display
| Display-Pin | ESP32-Pin |
|---|---|
| `GND` | `GND` |
| `VCC` | `3V3` (vom ESP32-S3-Board) |
| `SCL/SCK` | `GPIO12` |
| `SDA/MOSI` | `GPIO11` |
| `RES` | `GPIO17` |
| `DC` | `GPIO16` |
| `CS` | `GPIO10` |
| `BLK` | `GPIO15` (PWM, active-high) |

Das Display lädt Bilder per HTTP vom aktuellen Entwicklungsrechner unter `http://192.168.178.5:8080/display.jpg`. Das gerenderte Bild sollte ein JPEG mit `240 × 280` Pixeln und möglichst kleiner als 50 kB sein.

ESPHome-Parameter für dieses 240×280-Modul: `offset_width: 20` (Panelbeginn im 240×320-ST7789-RAM des verwendeten Treibers) und `data_rate: 10MHz`.

Das JPEG wird zur Speicherentlastung des ESP32 intern auf `120×140` Pixel dekodiert und anschließend pixelgenau 2-fach auf `240×280` skaliert. Dadurch wird ein etwa 134-KB großer Vollbildpuffer vermieden.

MQTT-Steuerung:
- Neue URL setzen und sofort laden: `bedside_controller/display/image_url/set`
- Letzte URL erneut laden: `bedside_controller/display/refresh`
- Status (`loading`, `ready`, `ready_cached`, `error`): `bedside_controller/display/image_status/state`

### DS18B20
| DS18B20-Pin | ESP32-Pin |
|---|---|
| `VDD` | `3V3` (vom ESP32-S3-Board) |
| `GND` | `GND` |
| `DQ` | `GPIO8` |

Zusatz:
- `4,7 kΩ` Pull-up zwischen `DQ` und `3V3`.

### Fotowiderstand / LDR (numerischer Messwert)
| LDR-Seite | Verbindung |
|---|---|
| `LDR 1` | `3V3` vom ESP32-S3-Board |
| `LDR 2 / 10kΩ` | `GPIO4` |
| `10kΩ` | `GND` |

Der `10kΩ`-Widerstand ist fest nach `GND` geschaltet. `GPIO4` liegt auf ADC1 und bleibt damit für analoge Messungen bei aktivem WLAN geeignet.

In der Hauptkonfiguration werden zwei Werte veröffentlicht:
- `Umgebungshelligkeit Spannung` in Volt
- `Umgebungshelligkeit` als normalisierte Prozentangabe von 0 bis 100

Die Prozentangabe dient zunächst als technisch einfache Helligkeitsstufe und wird später anhand deiner real gemessenen Helligkeits-/Dunkelwerte kalibriert.

### MAX98357A Audioverstärker (geplant)
| MAX98357A-Pin | ESP32-Pin |
|---|---|
| `DIN` | `GPIO14` |
| `BCLK` | `GPIO13` |
| `LRCLK/LRC` | `GPIO18` |
| `SD/Shutdown` | `GPIO7` |
| `VIN` | `5V` oder `3V3` gemäß Modul |
| `GND` | gemeinsames `GND` |

Ruhezustand: `GPIO13 = LOW` schaltet den Verstärker aus. Für die Wiedergabe `GPIO13 = HIGH`.
Die Lautstärke wird softwareseitig über ESPHome/HA geregelt. Geplante Fähigkeiten: System-/Alarmtöne und später optional MP3-Wiedergabe.

## Elektrische Hinweise
- Gemeinsame Masse (`GND`) für **alle** Module.
- Display läuft auf `3,3V` und passt direkt zum ESP32.
- Backlight (`BLK`) per PWM für Nachtmodus dimmbar.

### Display-Backlight
- Rückseitenschaltung: onboard Transistor/MOSFET ist vorhanden.
- Kein zusätzlicher externen MOSFET nötig.
- `BLK = GND/LOW` -> Backlight aus.
- `BLK = 3V3/HIGH` -> Backlight an.
- ESPHome-PWM über `GPIO15`: 0 % = aus, 100 % = volle Helligkeit.

## Nächste Schritte
1. Verdrahten nach Pin-Matrix.
2. [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml) mit WLAN/MQTT-Secrets befüllen.
3. Flashen und zunächst nur `Display + DS18B20` testen.