# Waveshare 3.5inch Capacitive Touch LCD – Datenblatt (Kurzfassung)

## Identifiziertes Modul

- **Hersteller:** Waveshare
- **Produkt:** 3.5inch Capacitive Touch LCD
- **SKU:** 29318
- **Panel:** 3,5" IPS
- **Auflösung:** 320 × 480 Pixel
- **Display-Controller:** ST7796S
- **Touch-Controller:** FT6336U
- **Display-Schnittstelle:** 4-Wire-SPI
- **Touch-Schnittstelle:** I²C
- **Touch:** kapazitiv, bis zu zwei Berührungspunkte
- **Zusatzfunktion:** TF-/microSD-Kartensteckplatz

## Technische Daten

| Merkmal | Wert |
|---|---|
| Betriebsspannung | 3,3 V oder 5 V |
| Logikpegel | passend zur gewählten Versorgung betreiben |
| Auflösung | 320 × 480 Pixel |
| Farben | 262K |
| Displayfläche | 48,96 × 73,44 mm |
| Modulgröße | 61,00 × 92,44 mm |
| Pixelabstand | 0,153 × 0,153 mm |
| Typische Stromaufnahme laut Waveshare | etwa 63 mA bei 3,3 V |
| Display-Bus | SPI |
| Touch-Bus | I²C |

Waveshare weist darauf hin, dass Versorgungs- und Logikspannung zueinander
passen müssen. Für dieses Projekt wird das Modul vollständig mit `3V3` betrieben.
Damit liegen auch alle Signale sicher im zulässigen Bereich des ESP32-S3.

## Pinout der 15-Pin-Leiste

| Pin | Signal | Funktion |
|---:|---|---|
| 1 | `VCC` | Versorgung, 3,3 V oder 5 V |
| 2 | `3V3` | 3,3-V-Ein-/Ausgang; im Projekt nicht verbunden |
| 3 | `GND` | Masse |
| 4 | `MISO` | SPI-Daten vom Modul zum ESP32 |
| 5 | `MOSI` | SPI-Daten vom ESP32 zum Modul |
| 6 | `SCLK` | SPI-Takt |
| 7 | `SD_CS` | Chip Select der TF-/microSD-Karte, active-low |
| 8 | `LCD_CS` | Chip Select des Displays, active-low |
| 9 | `LCD_DC` | Auswahl Daten/Befehl |
| 10 | `LCD_RST` | Display-Reset, active-low |
| 11 | `LCD_BL` | Hintergrundbeleuchtung |
| 12 | `TP_SDA` | I²C-Daten des Touch-Controllers |
| 13 | `TP_SCL` | I²C-Takt des Touch-Controllers |
| 14 | `TP_INT` | Touch-Interrupt |
| 15 | `TP_RST` | Touch-Reset, active-low |

## Verbindliche Projektbelegung am ESP32-S3-N16R8

| Waveshare-Pin | ESP32-S3 | Hinweis |
|---|---|---|
| `VCC` | `3V3` | Versorgung über den Onboard-Regler |
| `3V3` | nicht verbunden | nicht parallel zu `VCC` einspeisen |
| `GND` | `GND` | gemeinsame Masse |
| `MISO` | `GPIO9` | SPI MISO |
| `MOSI` | `GPIO11` | SPI MOSI |
| `SCLK` | `GPIO12` | SPI-Takt |
| `SD_CS` | nicht verbunden | TF-Karte derzeit nicht genutzt |
| `LCD_CS` | `GPIO10` | Display Chip Select |
| `LCD_DC` | `GPIO16` | Daten/Befehl |
| `LCD_RST` | `GPIO17` | Display-Reset |
| `LCD_BL` | `GPIO15` | PWM, active-high |
| `TP_SDA` | `GPIO38` | Touch-I²C SDA |
| `TP_SCL` | `GPIO39` | Touch-I²C SCL |
| `TP_INT` | `GPIO21` | Touch-Interrupt |
| `TP_RST` | `GPIO47` | Touch-Reset |

Diese Belegung kollidiert nicht mit:

- DS18B20 auf `GPIO8`
- APDS-9960 auf dem separaten Test-I²C-Bus `GPIO19`/`GPIO20`
- KY-040 auf `GPIO40`, `GPIO41` und `GPIO42`
- Tastern auf `GPIO1`, `GPIO2`, `GPIO5` und `GPIO6`
- MAX98357A auf `GPIO7`, `GPIO13`, `GPIO14` und `GPIO18`
- Onboard-RGB-LED auf `GPIO48`

`GPIO35` bis `GPIO37` sowie `GPIO33` und `GPIO34` bleiben wegen des
Octal-PSRAM unbenutzt.

## ESPHome-Grundkonfiguration

Das Display wird mit dem MIPI-SPI-Treiber und der Touch-Controller mit
`ft63x6` vorbereitet:

```yaml
spi:
  clk_pin: GPIO12
  mosi_pin: GPIO11
  miso_pin: GPIO9

i2c:
  sda: GPIO38
  scl: GPIO39
  scan: true

display:
  - platform: mipi_spi
    model: ST7796
    invert_colors: true
    id: bedside_display
    cs_pin: GPIO10
    dc_pin: GPIO16
    reset_pin: GPIO17
    data_rate: 20MHz

touchscreen:
  - platform: ft63x6
    id: bedside_touchscreen
    display: bedside_display
    interrupt_pin: GPIO21
    reset_pin: GPIO47
```

`invert_colors: true` korrigiert die invertierte Darstellung; die korrekten
Farben wurden am Gerät bestätigt. Sind nur Rot und Blau vertauscht, ist
stattdessen die Einstellung `color_order` zu prüfen.

Zur Inbetriebnahme zeigt die aktuelle Firmware die DS18B20-Raumtemperatur,
Zählerstand/letzte Drehrichtung/Tastenzustand des KY-040 sowie Farbtasten
und einen Helligkeitsschieber für die Onboard-RGB-LED. Drehgeberereignisse
aktualisieren die kleine Drehgeberanzeige ohne vollständige Bildübertragung.
Die Tasten wählen Rot, Grün, Blau, Lila, Weiß oder „Aus“; der Schieber regelt
0–100 % per Tippen oder Ziehen. Die Display-Hintergrundbeleuchtung bleibt
davon unabhängig. WLAN-/MQTT-Verbindungswechsel setzen weiterhin die
bisherigen LED-Statusfarben und können eine manuelle Auswahl überschreiben.
Der MQTT-Schalter „Display Inbetriebnahme“ ist standardmäßig an; ausgeschaltet
wechselt er zum HTTP-Testbild. Die lokal gerenderten Schriften verwenden
4-Bit-Kantenglättung. Roboto wird beim ersten Konfigurations-/Build-Aufruf
über Google Fonts geladen und anschließend zwischengespeichert; zur Laufzeit
wird dafür keine Internetverbindung benötigt.

Die Inbetriebnahme-Anzeige zeigt zusätzlich bis zu zwei aktive Touchpunkte
mit Fadenkreuz und Touch-ID/X-/Y-Koordinaten. Die Markierungen folgen dem Finger
und verschwinden beim Loslassen. Die LED-Bedienelemente reagieren nur in
dieser Ansicht; das HTTP-Testbild bleibt ohne Touch-Markierungen und LED-Bedienung.
Touch-Ereignisse werden über 16 ms zusammengefasst. Alte/neue Markierungen und
Koordinatenzeilen und bei Bedienung die LED-Fläche werden als getrennte Teilbereiche übertragen, um nicht bei
jeder Fingerbewegung das gesamte Display neu zu senden. Dafür bleiben ein
vollständiger Bildpuffer und deaktiviertes automatisches Löschen erforderlich.
20 MHz SPI müssen am Aufbau auf Bildfehler geprüft werden; bei instabiler
Steckbrettverkabelung kann auf 10 MHz zurückgestellt werden.

Die genaue Displayrotation und gegebenenfalls `swap_xy`, `mirror_x` oder
`mirror_y` für den Touchscreen müssen beim ersten Hardwaretest anhand der
tatsächlichen Einbaulage geprüft werden.

## Hintergrundbeleuchtung

`LCD_BL` wird wie bisher über `GPIO15` per LEDC/PWM gesteuert:

- `LOW` beziehungsweise 0 %: aus
- `HIGH` beziehungsweise 100 %: volle Helligkeit

Der KY-040 regelt das Backlight direkt in 5-%-Schritten: rechts heller,
links dunkler, begrenzt auf 0–100 %. Bei ausgeschaltetem Backlight stellt
ein Schritt nach rechts 5 % ein. Die Inbetriebnahmeseite zeigt den Wert bei
den Drehgeberdaten an. Diese Regelung funktioniert auch im HTTP-Testbildmodus
und ist unabhängig vom RGB-LED-Touch-Schieber.

Die Ansteuerung erfolgt direkt am Steuereingang des Moduls. Das Modul enthält
die erforderliche Backlight-Schaltung; es wird kein externer MOSFET ergänzt.

## Hinweise zur TF-/microSD-Karte

Die Karte teilt sich `MISO`, `MOSI` und `SCLK` mit dem Display. Nur `SD_CS`
benötigt einen zusätzlichen GPIO. Da die Karte aktuell nicht vorgesehen ist,
bleibt `SD_CS` unverbunden. Vor einer späteren Aktivierung muss ein freier GPIO
festgelegt und die gemeinsame SPI-Nutzung getestet werden.

## Typische Fehlerquellen

1. `VCC` und `3V3` gleichzeitig als Versorgung anschließen
2. 5-V-Logik an ESP32-S3-GPIOs verwenden
3. `LCD_CS` und `SD_CS` vertauschen
4. Touch-I²C ohne gemeinsame Masse betreiben
5. Reset- oder Interruptleitung des Touch-Controllers vergessen
6. Display- und Touchkoordinaten nicht gemeinsam rotieren
7. Zu hohe SPI-Datenrate bei langen Steckbrettleitungen

## Quellen

- [Waveshare-Produktseite](https://www.waveshare.com/3.5inch-Capacitive-Touch-LCD.htm)
- [Waveshare-Wiki mit Pinout und Beispielen](https://www.waveshare.com/wiki/3.5inch_Capacitive_Touch_LCD)
- [ST7796S-Datenblatt](https://files.waveshare.com/wiki/common/ST7796S_Datasheet.pdf)
- [FT6336U-Datenblatt](https://files.waveshare.com/wiki/common/FT6336U_Datasheet.pdf)
- [ESPHome MIPI-SPI-Display](https://esphome.io/components/display/mipi_spi/)
- [ESPHome FT63X6-Touchscreen](https://esphome.io/components/touchscreen/ft63x6/)
