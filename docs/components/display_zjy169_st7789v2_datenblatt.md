# 1,69" IPS TFT (ZJY169S0800TG01, ST7789V2) – Datenblatt (Kurzfassung)

## Identifiziertes Modul
- **Modell:** ZJY169S0800TG01
- **Panel:** 1,69" IPS TFT
- **Controller-IC:** ST7789V2
- **Eignung:** Sehr gut für `ESP32` + `ESPHome`

## Relevante technische Daten

| Merkmal | Wert |
|---|---|
| Displaygröße | 1,69 Zoll |
| Auflösung | 240 × 280 Pixel |
| Farbtiefe | RGB/Farbdisplay |
| Blickwinkel | IPS (stabil) |
| Schnittstelle | 4-Wire SPI |
| Logik-/Versorgungsspannung | 3,3 V |
| Backlight | `BLK`-Pin (steuerbar, z. B. PWM) |

## Pinout (8-Pin-Leiste)

Typische Reihenfolge (Rückseite, wie von dir beschrieben):
1. `GND`
2. `VCC` (3,3 V)
3. `SCL` (SPI `SCK`)
4. `SDA` (SPI `MOSI`)
5. `RES` (Reset)
6. `DC` (Data/Command)
7. `CS` (Chip Select)
8. `BLK` (Backlight)

> Hinweis: Bei manchen Chargen kann die Reihenfolge variieren. Die Platinenbeschriftung hat Vorrang.

## Beschaltung am ESP32 (empfohlen)

### Versorgung
- `VCC` -> `3V3`
- `GND` -> `GND`

### SPI-Signale
- `SCL` -> `GPIO18` (`SCK`)
- `SDA` -> `GPIO23` (`MOSI`)
- `CS` -> `GPIO21` (robust, nicht-Strapping)
- `DC` -> `GPIO16`
- `RES` -> `GPIO17`

### Backlight-Steuerung
- Sichtbare Rückseitenbeschaltung: `BLK` wird über einen onboard verbauten Transistor/MOSFET sowie einige Widerstände geschaltet.
- Für dein Modul gilt nach Bildauswertung: **`BLK` ist active-high**.
  - `BLK = 3V3/HIGH` -> Backlight aktiv
  - `BLK = GND/LOW` -> Backlight aus
- Ohne externe Beschaltung bzw. mit offenem/entspanntem Pin kann das Backlight laut Modulverhalten eingeschaltet sein.
- `GPIO27` kann das Modul direkt mit PWM ansteuern; zusätzlicher MOSFET ist nicht nötig.
- PWM-Dimmung: 0 % = aus, 100 % = volle Helligkeit.

## Wichtig für Spannungspegel
- Dieses Display ist **3,3-V-Logik**.
- Am `ESP32` passt das direkt.
- Bei 5-V-Controllern (klassische Arduino-Boards) sind Pegelwandler nötig.

## ESPHome-Hinweise
- In ESPHome: Plattform `st7789v` (SPI-Display)
- Auflösung: `240x280`
- Häufig sind `x_offset`/`y_offset` nötig (je nach Modulcharge)
- `BLK` kann als `output` (PWM/LEDC) für Helligkeit geführt werden

## Beispiel-Pinplanung gemeinsam mit deinen Modulen
Um Konflikte mit TM1638/DS18B20 zu vermeiden, z. B.:
- `Display SCK` -> GPIO18
- `Display MOSI` -> GPIO23
- `Display CS` -> GPIO21
- `Display DC` -> GPIO16
- `Display RES` -> GPIO17
- `Display BLK` -> GPIO27 (PWM)

Dann TM1638 und DS18B20 auf andere freie GPIOs legen.

## Typische Fehlerquellen
1. Versorgung mit 5 V statt 3,3 V
2. Vertauschte Pins (`DC`/`CS`/`RES`)
3. Falsche Display-Auflösung oder fehlender Offset
4. Backlight dauerhaft direkt an VCC (keine Dimmfunktion)

---
Quelle: deine bereitgestellten Moduldaten zum ZJY169S0800TG01 mit ST7789V2.