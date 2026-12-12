# VL53L0X V2 – Datenblatt (Kurzfassung für den ESP32-S3)

## Aufgabe

Der VL53L0X ist ein optischer Time-of-Flight-Distanzsensor. Er misst die
Laufzeit von unsichtbarem Infrarotlicht und liefert den Abstand digital über
I²C. Im Bedside Controller kann er beispielsweise Annäherung oder Gesten vor
dem Gerät erkennen.

## Technische Merkmale

| Merkmal | Wert |
|---|---|
| Messprinzip | Time of Flight (ToF) |
| Lichtquelle | 940-nm-Infrarotlaser, Laserklasse 1 |
| Reichweite | bis etwa 2 m im Long-Range-Modus |
| Schnittstelle | I²C, maximal 400 kHz |
| Standardadresse | `0x29` als 7-Bit-I²C-Adresse |
| Versorgung des Sensorchips | 2,6 bis 3,5 V |
| ESPHome-Messeinheit | Meter |

Die Herstellerdokumentation nennt auch `0x52`. Das ist dieselbe Adresse in
8-Bit-Schreibweise. ESPHome und übliche I²C-Scanner verwenden die
7-Bit-Adresse `0x29`.

Die tatsächlich erreichbare Distanz hängt unter anderem von Oberfläche,
Umgebungslicht, Messmodus und Einbau ab. Dunkle oder wenig reflektierende
Objekte sowie starkes Sonnenlicht verringern die Reichweite.

## Pinbelegung des V2-Breakout-Moduls

| Modul-Pin | Funktion |
|---|---|
| `VIN` | Versorgung des Breakout-Moduls |
| `GND` | Masse |
| `SCL` | I²C-Takt |
| `SDA` | I²C-Daten |
| `GPIO1` | programmierbarer Interruptausgang |
| `XSHUT` | Hardware-Abschaltung und Reset, active-low |

Bei generischen V2-Modulen können Reihenfolge, Beschriftung und
Spannungsregler abweichen. Vor dem Anschluss deshalb den Aufdruck auf dem
vorhandenen Modul prüfen.

## Verbindliche Projektbelegung

| VL53L0X-Pin | ESP32-S3-Pin |
|---|---|
| `VIN` | `3V3` |
| `GND` | `GND` |
| `SDA` | `GPIO19` |
| `SCL` | `GPIO20` |
| `GPIO1` | nicht verbunden |
| `XSHUT` | nicht verbunden |

Der Sensor verwendet mit `GPIO19` und `GPIO20` einen eigenen I²C-Bus. Der
FT6336U-Touchcontroller bleibt auf `GPIO38` und `GPIO39`.
SDA und SCL benötigen jeweils einen Pull-up (typischerweise 4,7 kΩ) nach
`3V3`, sofern diese nicht bereits auf dem Breakout vorhanden sind.

Obwohl viele Breakout-Module eine höhere Eingangsspannung erlauben, wird das
vorhandene Modul ausschließlich mit `3V3` betrieben. Damit bleiben Versorgung
und I²C-Pegel sicher zum ESP32-S3 kompatibel.

## ESPHome-Konfiguration

Die Projektkonfiguration verwendet einen eigenen I²C-Bus:

```yaml
i2c:
  - id: i2c_vl53
    sda: GPIO19
    scl: GPIO20
    scan: true

sensor:
  - platform: vl53l0x
    name: "Abstand"
    id: distance_sensor
    i2c_id: i2c_vl53
    address: 0x29
    update_interval: 0.5s
```

ESPHome liefert den Messwert standardmäßig in Metern. `long_range: true` kann
später getestet werden, wenn eine größere Reichweite wichtiger als die
Messreserve bei ungünstigen Zielen ist.

## Verwendung von XSHUT

Bei einem einzelnen Sensor mit Standardadresse bleibt `XSHUT` normalerweise
unverbunden. Ein eigener ESP32-Ausgang wird benötigt, wenn:

- das verwendete Breakout-Modul ohne Ansteuerung nicht zuverlässig startet,
- der Sensor hardwareseitig zurückgesetzt werden soll oder
- mehrere VL53L0X am selben I²C-Bus unterschiedliche Adressen erhalten sollen.

## Einbauhinweise

- Sender und Empfänger nicht verdecken.
- Nicht ohne vorherige Tests hinter normalem Glas oder Kunststoff montieren.
- Eine Öffnung vor dem Sensor verhindert Reflexionen innerhalb des Gehäuses.
- Sensor möglichst gerade zur typischen Zielrichtung ausrichten.
- Starke direkte Sonneneinstrahlung vermeiden.
- Kurze I²C-Leitungen und eine gemeinsame Masse verwenden.

## Typische Fehlerquellen

1. `0x52` statt der 7-Bit-Adresse `0x29` in ESPHome eintragen
2. `SDA` und `SCL` vertauschen
3. Versorgung oder Logikpegel des konkreten Breakout-Moduls nicht prüfen
4. Reflexionen an einer Gehäuseabdeckung
5. Mehrere VL53L0X ohne getrennte `XSHUT`-Leitungen starten
6. Zwei Sensoren gleichzeitig mit der Standardadresse `0x29` betreiben

## Quellen

- [STMicroelectronics VL53L0X Produktseite](https://www.st.com/en/imaging-and-photonics-solutions/vl53l0x.html)
- [STMicroelectronics VL53L0X Datenblatt](https://www.st.com/resource/en/datasheet/vl53l0x.pdf)
- [ESPHome VL53L0X-Komponente](https://esphome.io/components/sensor/vl53l0x/)

Diese Kurzfassung ist für die Projektplanung gedacht und ersetzt nicht das
vollständige Herstellerdatenblatt oder die Prüfung des konkreten
V2-Breakout-Moduls.
