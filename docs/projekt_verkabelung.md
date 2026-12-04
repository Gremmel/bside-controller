# Projektübersicht – ESPHome Bedside Controller

## Ziel
Kompaktes Bedside-Controller-Projekt mit:
- `Wemos LoLin32 V1.0.0 (ESP32-WROOM-32)`
- `TM1638` (8 Tasten + 8 LEDs + 8x7-Segment)
- `4-Kanal Pegelwandler (BSS138/2N7002)` zwischen ESP32 und TM1638
- `ST7789V2` 1,69" TFT (240x280)
- `DS18B20` Temperatursensor
- Steuerung/Anbindung per `MQTT`

## Ordnerstruktur
- [components/tastenfeld.md](components/tastenfeld.md)
- [components/ds18b20_datenblatt.md](components/ds18b20_datenblatt.md)
- [components/display_zjy169_st7789v2_datenblatt.md](components/display_zjy169_st7789v2_datenblatt.md)
- [components/wemos_lolin32_v1_datenblatt.md](components/wemos_lolin32_v1_datenblatt.md)
- [components/level_shifter_4ch_bss138_datenblatt.md](components/level_shifter_4ch_bss138_datenblatt.md)
- [raw/tastenfeld.txt](raw/tastenfeld.txt)
- [raw/TM1638-Datasheet.pdf](raw/TM1638-Datasheet.pdf)
- Bilder in [raw](raw)
- ESPHome-Konfiguration in [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml)

## Finale Pin-Matrix (konfliktarm)

## Versorgung (verbindlich)
- Einspeisung: `5V` über USB-Netzteil in den `Wemos LoLin32 V1.0.0`.
- Eingebaute blaue Status-LED: `GPIO5`, active-low.
- `3V3` wird **vom Onboard-Regler des Wemos/ESP32-Boards** bereitgestellt.
- Externer 3,3V-Regler (`MCP1702`) wird in diesem Projekt **nicht** verwendet.

Empfehlung Netzteil:
- mindestens `5V / 1A`, besser `5V / 2A` Reserve.

### ST7789V2 Display
| Display-Pin | ESP32-Pin |
|---|---|
| `GND` | `GND` |
| `VCC` | `3V3` (vom Wemos/ESP32-Board) |
| `SCL/SCK` | `GPIO18` |
| `SDA/MOSI` | `GPIO23` |
| `RES` | `GPIO17` |
| `DC` | `GPIO16` |
| `CS` | `GPIO21` |
| `BLK` | `GPIO27` (PWM, active-high) |

Das Display lädt Bilder per HTTP vom aktuellen Entwicklungsrechner unter `http://192.168.178.5:8080/display.jpg`. Das gerenderte Bild sollte ein JPEG mit `240 × 280` Pixeln und möglichst kleiner als 50 kB sein.

ESPHome-Parameter für dieses 240×280-Modul: `offset_width: 20` (Panelbeginn im 240×320-ST7789-RAM des verwendeten Treibers) und `data_rate: 10MHz`.

Das JPEG wird zur Speicherentlastung des ESP32 intern auf `120×140` Pixel dekodiert und anschließend pixelgenau 2-fach auf `240×280` skaliert. Dadurch wird ein etwa 134-KB großer Vollbildpuffer vermieden.

MQTT-Steuerung:
- Neue URL setzen und sofort laden: `bedside_controller/display/image_url/set`
- Letzte URL erneut laden: `bedside_controller/display/refresh`
- Status (`loading`, `ready`, `ready_cached`, `error`): `bedside_controller/display/image_status/state`

### Pegelwandler (4-Kanal BSS138)
| Pegelwandler | Verbindung |
|---|---|
| `HV` | `5V` |
| `LV` | `3V3` (vom Wemos/ESP32-Board) |
| `GND` | `GND` (gemeinsam) |
| `LV1` | `ESP32 GPIO25` |
| `HV1` | `TM1638 STB` |
| `LV2` | `ESP32 GPIO26` |
| `HV2` | `TM1638 CLK` |
| `LV3` | `ESP32 GPIO33` |
| `HV3` | `TM1638 DIO` |
| `LV4/HV4` | frei (Reserve) |

### TM1638
#### Empfohlene Variante mit Pegelwandler
| TM1638-Pin | Verbindung |
|---|---|
| `VCC` | `5V` |
| `GND` | `GND` |
| `STB` | `HV1` (Pegelwandler) |
| `CLK` | `HV2` (Pegelwandler) |
| `DIO` | `HV3` (Pegelwandler) |

Die ESPHome-Anbindung nutzt:
- Tasten `S1` bis `S8` als MQTT-Binary-Sensoren
- LEDs `LED1` bis `LED8` als MQTT-Schalter
- die acht 7-Segment-Stellen über ein MQTT-Textkommando auf `bedside_controller/tm1638_display/set`
- maximal 8 darstellbare Zeichen; Dezimalpunkte können nach dem jeweiligen Zeichen angegeben werden

#### Alternative Direktverdrahtung für einen ersten Test
Für einen Test ohne Pegelwandler kann versucht werden, das komplette TM1638-Modul mit `3,3V` zu betreiben:

| TM1638-Pin | Verbindung |
|---|---|
| `VCC` | `3V3` vom ESP32-Board |
| `GND` | `GND` |
| `STB` | `GPIO25` |
| `CLK` | `GPIO26` |
| `DIO` | `GPIO33` |

Die Direktverdrahtung ist nur ein Funktionsversuch. Ob Anzeige und Tasten bei `3,3V` zuverlässig arbeiten, hängt vom verwendeten TM1638-Modul ab. Die LEDs können dabei dunkler sein.

**Wichtig:** `DIO` ist bidirektional. Bei einer 5V-Versorgung des TM1638 darf es nicht ohne geeigneten Pegelwandler mit dem ESP32 verbunden werden. Bei Instabilität, Fehlinterpretation von Tasten oder unzuverlässiger Anzeige auf die 5V-Variante mit Pegelwandler zurückwechseln.

### DS18B20
| DS18B20-Pin | ESP32-Pin |
|---|---|
| `VDD` | `3V3` (vom Wemos/ESP32-Board) |
| `GND` | `GND` |
| `DQ` | `GPIO32` |

Zusatz:
- `4,7 kΩ` Pull-up zwischen `DQ` und `3V3`.

### Fotowiderstand / LDR (numerischer Messwert)
| LDR-Seite | Verbindung |
|---|---|
| `LDR 1` | `3V3` vom Wemos/ESP32-Board |
| `LDR 2 / 10kΩ` | `GPIO35` |
| `10kΩ` | `GND` |

Der `10kΩ`-Widerstand ist fest nach `GND` geschaltet. `GPIO35` ist nur Eingang und daher gut für ADC geeignet.

In der Hauptkonfiguration werden zwei Werte veröffentlicht:
- `Umgebungshelligkeit Spannung` in Volt
- `Umgebungshelligkeit` als normalisierte Prozentangabe von 0 bis 100

Die Prozentangabe dient zunächst als technisch einfache Helligkeitsstufe und wird später anhand deiner real gemessenen Helligkeits-/Dunkelwerte kalibriert.

### MAX98357A Audioverstärker (geplant)
| MAX98357A-Pin | ESP32-Pin |
|---|---|
| `DIN` | `GPIO14` |
| `BCLK` | `GPIO19` |
| `LRCLK/LRC` | `GPIO22` |
| `SD/Shutdown` | `GPIO13` |
| `VIN` | `5V` oder `3V3` gemäß Modul |
| `GND` | gemeinsames `GND` |

Ruhezustand: `GPIO13 = LOW` schaltet den Verstärker aus. Für die Wiedergabe `GPIO13 = HIGH`.
Die Lautstärke wird softwareseitig über ESPHome/HA geregelt. Geplante Fähigkeiten: System-/Alarmtöne und später optional MP3-Wiedergabe.

## Elektrische Hinweise
- Gemeinsame Masse (`GND`) für **alle** Module.
- TM1638 wird für den Dauerbetrieb über den Pegelwandler angebunden; eine direkte 3,3V-Versuchsverkabelung ist oben beschrieben.
- Display läuft auf `3,3V` und passt direkt zum ESP32.
- Backlight (`BLK`) per PWM für Nachtmodus dimmbar.

### Display-Backlight
- Rückseitenschaltung: onboard Transistor/MOSFET ist vorhanden.
- Kein zusätzlicher externen MOSFET nötig.
- `BLK = GND/LOW` -> Backlight aus.
- `BLK = 3V3/HIGH` -> Backlight an.
- ESPHome-PWM über `GPIO27`: 0 % = aus, 100 % = volle Helligkeit.

## Nächste Schritte
1. Verdrahten nach Pin-Matrix.
2. [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml) mit WLAN/MQTT-Secrets befüllen.
3. Flashen und zunächst nur `Display + DS18B20` testen.
4. TM1638 mit der 5V-Versorgung und den empfohlenen Pegelwandlerkanälen testen.