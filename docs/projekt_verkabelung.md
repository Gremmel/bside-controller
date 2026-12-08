# Projektübersicht – ESPHome Bedside Controller

## Ziel
Kompaktes Bedside-Controller-Projekt mit:
- `ESP32-S3-N16R8`
- Waveshare 3,5" Capacitive Touch LCD (ST7796S/FT6336U, 320 × 480)
- `VL53L0X V2` Laser-Distanzsensor
- `APDS-9960` RGB-, Gesten-, Näherungs- und Umgebungslichtsensor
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
| Modul-Pin | ESP32-Pin |
|---|---|
| `GND` | `GND` |
| `VCC` | `3V3` (vom ESP32-S3-Board) |
| `3V3` | nicht verbunden |
| `MISO` | `GPIO9` |
| `MOSI` | `GPIO11` |
| `SCLK` | `GPIO12` |
| `SD_CS` | nicht verbunden |
| `LCD_CS` | `GPIO10` |
| `LCD_DC` | `GPIO16` |
| `LCD_RST` | `GPIO17` |
| `LCD_BL` | `GPIO15` (PWM, active-high) |
| `TP_SDA` | `GPIO38` |
| `TP_SCL` | `GPIO39` |
| `TP_INT` | `GPIO21` |
| `TP_RST` | `GPIO47` |

Der ST7796S nutzt SPI, der FT6336U-Touchcontroller I²C. Das Display lädt Bilder
per HTTP vom Entwicklungsrechner unter
`http://192.168.178.5:8080/display.jpg`. Das Testbild hat 320 × 480 Pixel.

Zur Speicherentlastung wird das JPEG in ESPHome zunächst auf 160 × 240 Pixel
dekodiert und beim Zeichnen zweifach auf 320 × 480 skaliert. Die endgültige
Rotation und Touchachsen-Transformation werden beim ersten Hardwaretest
festgelegt.

MQTT-Steuerung:
- Neue URL setzen und sofort laden: `bedside_controller/display/image_url/set`
- Letzte URL erneut laden: `bedside_controller/display/refresh`
- Status (`loading`, `ready`, `ready_cached`, `error`): `bedside_controller/display/image_status/state`

### VL53L0X V2 Laser-Distanzsensor
| VL53L0X-Pin | ESP32-Pin |
|---|---|
| `VIN` | `3V3` |
| `GND` | `GND` |
| `SDA` | `GPIO38` |
| `SCL` | `GPIO39` |
| `GPIO1` | nicht verbunden |
| `XSHUT` | nicht verbunden |

Der VL53L0X nutzt mit der Standardadresse `0x29` denselben I²C-Bus wie der
FT6336U-Touchcontroller. Die Adressen kollidieren nicht. `XSHUT` wird erst
benötigt, wenn mehrere VL53L0X am selben Bus verwendet werden sollen.

### DS18B20
| DS18B20-Pin | ESP32-Pin |
|---|---|
| `VDD` | `3V3` (vom ESP32-S3-Board) |
| `GND` | `GND` |
| `DQ` | `GPIO8` |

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
| APDS-9960-Pin | ESP32-Pin |
|---|---|
| `VCC` / `VIN` | `3V3` |
| `VL`, falls vorhanden | `3V3` |
| `GND` | `GND` |
| `SDA` | `GPIO38` |
| `SCL` | `GPIO39` |
| `INT` | nicht verbunden |

Der APDS-9960 ersetzt den LDR und dessen 10-kΩ-Spannungsteiler vollständig.
`GPIO4` wird nicht mehr benötigt und bleibt frei. Der Sensor verwendet die
I²C-Adresse `0x39`; damit kollidiert er weder mit dem FT6336U-Touchcontroller
auf `0x38` noch mit dem VL53L0X auf `0x29`. Ein vorhandener `VL`-Pin versorgt
die IR-LED für Näherungs- und Gestenerkennung und muss ebenfalls an `3V3`.

### KY-040 Drehgeber mit Drucktaster
| KY-040-Pin | ESP32-Pin |
|---|---|
| `CLK` | `GPIO40` |
| `DT` | `GPIO41` |
| `SW` | `GPIO42` |
| `+` / `VCC` | `3V3` |
| `GND` | gemeinsames `GND` |

Das vorhandene Modul besitzt auf der Rückseite drei `10-kΩ`-Pull-up-Widerstände für `CLK`, `DT` und `SW`. Zusätzliche externe Pull-ups sind daher nicht erforderlich. Der Encoder wird mit `3V3` betrieben; das Modul darf nicht mit `5V` an die ESP32-S3-Eingänge angeschlossen werden.

### Vier zusätzliche Taster
| Taster | ESP32-Pin | Beschaltung |
|---|---|---|
| `Taster 1` | `GPIO1` | eine Seite am GPIO, andere an `GND` |
| `Taster 2` | `GPIO2` | eine Seite am GPIO, andere an `GND` |
| `Taster 3` | `GPIO5` | eine Seite am GPIO, andere an `GND` |
| `Taster 4` | `GPIO6` | eine Seite am GPIO, andere an `GND` |

Die Taster sind active-low und nutzen die internen Pull-ups des ESP32-S3. Eine Software-Entprellung ist in ESPHome einzuplanen.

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

### MAX98357A Audioverstärker (geplant)
| MAX98357A-Pin | ESP32-Pin |
|---|---|
| `DIN` | `GPIO14` |
| `BCLK` | `GPIO13` |
| `LRCLK/LRC` | `GPIO18` |
| `SD/Shutdown` | `GPIO7` |
| `VIN` | `5V` oder `3V3` gemäß Modul |
| `GND` | gemeinsames `GND` |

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

## Nächste Schritte
1. [../esphome/bedside_controller.yaml](../esphome/bedside_controller.yaml) ohne externe Hardware flashen und WLAN/MQTT/OTA prüfen.
2. Anschließend schrittweise nach Pin-Matrix beziehungsweise [KiCad-Schaltplan](kicad/bedside_controller.kicad_sch) verdrahten.
3. Display und DS18B20 als erste externe Baugruppen aktivieren und testen.