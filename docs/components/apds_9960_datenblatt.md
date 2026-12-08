# APDS-9960 – Datenblatt (Kurzfassung für den ESP32-S3)

## Aufgabe

Der APDS-9960 kombiniert mehrere optische Funktionen in einem Baustein:

- Umgebungslichtmessung
- RGB-Farberkennung
- Näherungserkennung
- Erkennung der Gesten links, rechts, oben und unten

Im Bedside Controller ersetzt er den bisherigen Fotowiderstand samt
10-kΩ-Spannungsteiler.

## Technische Merkmale

| Merkmal | Wert |
|---|---|
| Schnittstelle | I²C |
| I²C-Adresse | `0x39` |
| Versorgung des Sensorchips | 2,4 bis 3,6 V |
| Projektversorgung | `3V3` |
| Farbsensor | Rot, Grün, Blau und Clear |
| Näherung | IR-LED und Näherungsdetektor |
| Gesten | oben, unten, links und rechts |
| Interrupt | active-low, im Projekt nicht verwendet |

Die nutzbare Gesten- und Näherungsreichweite hängt stark von Modul,
IR-LED-Strom, Oberfläche, Umgebungslicht und Einbau ab. Das Modul braucht eine
freie Sichtöffnung und sollte nicht direkt vom Display beleuchtet werden.

## Typische Modulanschlüsse

| Modul-Pin | Funktion |
|---|---|
| `VCC` / `VIN` | Versorgung |
| `GND` | Masse |
| `SDA` | I²C-Daten |
| `SCL` | I²C-Takt |
| `INT` | Interruptausgang, active-low |
| `VL` | separate Versorgung der IR-LED, falls herausgeführt |

Generische APDS-9960-Module unterscheiden sich bei Pinreihenfolge,
Spannungsregler, Pegelwandlern und der Herausführung von `VL`. Vor dem
Anschluss ist deshalb die Beschriftung des vorhandenen Moduls zu prüfen.

## Verbindliche Projektbelegung

| APDS-9960-Pin | ESP32-S3-Pin |
|---|---|
| `VCC` / `VIN` | `3V3` |
| `VL`, falls vorhanden | `3V3` |
| `GND` | `GND` |
| `SDA` | `GPIO38` |
| `SCL` | `GPIO39` |
| `INT` | nicht verbunden |

Der APDS-9960 teilt sich den I²C-Bus mit:

| Teilnehmer | Adresse |
|---|---:|
| VL53L0X | `0x29` |
| FT6336U-Touchcontroller | `0x38` |
| APDS-9960 | `0x39` |

Die Adressen kollidieren nicht. Da mehrere Breakout-Module eigene
I²C-Pull-ups enthalten können, muss der gemeinsame effektive Pull-up beim
Aufbau geprüft werden. Zu viele parallele Pull-ups können den Bus unnötig
stark belasten.

## ESPHome-Konfiguration

Die Projektkonfiguration bleibt bis zum Hardwaretest auskommentiert:

```yaml
i2c:
  sda: GPIO38
  scl: GPIO39
  scan: true

apds9960:
  id: apds9960_sensor
  address: 0x39
  update_interval: 1s

sensor:
  - platform: apds9960
    apds9960_id: apds9960_sensor
    type: clear
    name: "Umgebungshelligkeit"

  - platform: apds9960
    apds9960_id: apds9960_sensor
    type: proximity
    name: "Näherung"

binary_sensor:
  - platform: apds9960
    apds9960_id: apds9960_sensor
    direction: left
    name: "Geste nach links"

  - platform: apds9960
    apds9960_id: apds9960_sensor
    direction: right
    name: "Geste nach rechts"
```

In der eigentlichen Projektdatei sind zusätzlich die RGB-Kanäle sowie die
Gestenrichtungen oben und unten vorbereitet.

ESPHome gibt die Kanäle `clear`, `red`, `green`, `blue` und `proximity` als
Prozentwerte aus. Der Clear-Kanal dient als Ersatz für den LDR. Die Werte
sollten nach dem endgültigen Gehäuseeinbau für die gewünschte automatische
Displayhelligkeit kalibriert werden.

## Einbauhinweise

- Sensorfenster nicht verdecken.
- Nicht direkt neben oder unter der Display-Hintergrundbeleuchtung montieren.
- Eine dunkle Trennwand zum Display reduziert seitlichen Lichteinfall.
- Abdeckungen nur nach einem realen Test mit Licht, Näherung und Gesten wählen.
- Kurze I²C-Leitungen und gemeinsame Masse verwenden.
- `VL` muss bei entsprechend ausgestatteten Modulen versorgt werden, damit
  Näherungs- und Gestenerkennung funktionieren.

## Typische Fehlerquellen

1. `VL` nicht versorgt, obwohl das Modul diesen Anschluss benötigt
2. `SDA` und `SCL` vertauscht
3. Versorgung mit 5 V ohne gesicherte Pegelwandlung
4. Displaylicht verfälscht den Helligkeits- und Farbmesswert
5. Gehäusefenster reflektiert das IR-Licht zurück zum Sensor
6. Zu viele parallele I²C-Pull-ups auf den Breakout-Modulen
7. Clear-Wert ohne Kalibrierung direkt als Displayhelligkeit verwenden

## Quellen

- [Broadcom APDS-9960 Datenblatt](https://docs.broadcom.com/doc/AV02-4191EN)
- [ESPHome APDS9960-Komponente](https://esphome.io/components/sensor/apds9960/)

Diese Kurzfassung ist für die Projektplanung gedacht und ersetzt nicht das
vollständige Herstellerdatenblatt oder die Prüfung des konkreten
Breakout-Moduls.
