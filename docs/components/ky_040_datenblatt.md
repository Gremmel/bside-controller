# KY-040 – Datenblatt (Kurzfassung für den ESP32-S3-N16R8)

## Aufgabe

Der KY-040 ist ein mechanischer Drehgeber mit zusätzlichem Drucktaster. Er eignet sich für:

- Seitenwechsel auf dem Display
- Auswahl eines Menüpunktes
- Änderung von Helligkeit oder Lautstärke
- Bestätigung mit dem integrierten Taster

## Technische Merkmale

- Inkrementeller Quadratur-Drehgeber mit den Signalen `CLK` und `DT`
- Typisch 20 Rastpositionen pro vollständiger Umdrehung; genaue Auflösung nach Modulvariante prüfen
- Integrierter Taster `SW`
- Auf dem vorhandenen Modul sind drei `10-kΩ`-SMD-Pull-ups für `CLK`, `DT` und `SW` sichtbar.
- Typische Versorgungsspannung: `3,3 V` bis `5 V`
- Mit ESP32 nur an `3,3 V` betreiben, da die GPIOs nicht 5V-tolerant sind

## Pinbelegung des Moduls

| KY-040-Pin | Funktion |
|---|---|
| `CLK` | Quadraturausgang A |
| `DT` | Quadraturausgang B |
| `SW` | Drucktaster |
| `+` / `VCC` | Versorgung, im Projekt `3V3` |
| `GND` | Gemeinsame Masse |

Je nach Modulhersteller können die Anschlüsse in anderer Reihenfolge angeordnet sein. Vor dem Anschluss die Beschriftung auf der Platine prüfen.

## Aktive ESP32-S3-Verbindung

| KY-040-Pin | ESP32-S3-Pin | ESP-Devboard: Stiftleiste / Pin-Nr. |
|---|---|---|
| `CLK` | `GPIO40` | links / 15 |
| `DT` | `GPIO41` | links / 16 |
| `SW` | `GPIO42` | links / 17 |
| `+` / `VCC` | `3V3` | rechts / 21 oder 22 |
| `GND` | `GND` | rechts / 1 (alternativ links / 1, 2 oder 22) |

Die Nummerierung entspricht dem [Board-Pinout](esp32_s3_n16r8_pinout_datenblatt.md#2-pin-belegung-pinout-table).

Die Pins `GPIO40` bis `GPIO42` werden nicht für Flash, PSRAM, USB oder vorhandene Projektfunktionen benötigt.

## Beschaltung und Hinweise

- Versorge das Modul mit `3V3`, nicht mit `5V`.
- Die vorhandenen `10-kΩ`-SMD-Pull-ups reichen aus; zusätzliche externe Widerstände sind nicht erforderlich.
- `SW` ist mechanisch und sollte softwareseitig entprellt werden.
- Bei falscher Drehrichtung können `CLK` und `DT` vertauscht werden oder die ESPHome-Messrichtung kann invertiert werden.
- Kurze Leitungen zwischen Drehgeber und Controller verringern Störungen.
- Der Taster wird von ESPHome als digitaler Eingang gelesen.

## ESPHome-Verwendung

Der Drehgeber wird über die ESPHome-Komponente `rotary_encoder` ausgewertet:

```yaml
sensor:
  - platform: rotary_encoder
    name: "Navigationsgeber"
    id: navigation_encoder
    pin_a: GPIO40
    pin_b: GPIO41
    resolution: 1
    restore_mode: ALWAYS_ZERO
    publish_initial_value: true

binary_sensor:
  - platform: gpio
    name: "Navigationsgeber Taste"
    id: navigation_encoder_button
    pin:
      number: GPIO42
      mode:
        input: true
        pullup: true
      inverted: true
    filters:
      - delayed_on: 10ms
      - delayed_off: 10ms
```

Die aktive [Firmware](../../esphome/bedside_controller.yaml) ergänzt dazu
Display-Aktualisierungen für Dreh- und Tasterereignisse. Die Inbetriebnahmeseite
zeigt den Zählerstand, die letzte Drehrichtung (`Rechts` / `Links`) und
`Taste: frei` beziehungsweise `Taste: gedrueckt`. Der Zähler startet bei jedem
Neustart bei null; vor der ersten Drehung wird die Richtung als `--` angezeigt.
Die Eingänge werden außerdem über MQTT bereitgestellt.

Bei der Inbetriebnahme Zählrichtung, Schritte pro Rastung sowie Drücken und
Loslassen prüfen. Die Richtung hängt von der Modulbelegung ab; falls nötig
`pin_a` und `pin_b` in der Konfiguration tauschen.

## Aktuelle Helligkeitsregelung

- Rechts drehen: Display-Helligkeit um 5 Prozentpunkte erhöhen.
- Links drehen: Display-Helligkeit um 5 Prozentpunkte verringern.
- Begrenzung auf 0–100 %; bei 0 % schaltet ein Schritt nach rechts das
  Backlight wieder mit 5 % ein.
- Die Änderung erfolgt direkt ohne Überblendung, auch im HTTP-Testbildmodus.
- Die Inbetriebnahmeseite zeigt „Display: …%“ neben den Drehgeberdaten.
- Der Touch-Schieber regelt weiterhin nur die Onboard-RGB-LED.

## Geplantes Bedienkonzept im Projekt

Der Drucktaster dient derzeit nur der Diagnoseanzeige. Die folgenden
Bedienfunktionen sind noch nicht umgesetzt; Drehen regelt aktuell das Backlight:

- Drehen: zwischen Displayseiten oder Menüpunkten wechseln
- Kurz drücken: Auswahl oder aktuellen Menüpunkt bestätigen
- Optional lange drücken: zur Hauptseite zurückkehren

Für die direkten Display-Seiten wird kein separater Taster benötigt. „Alles aus“, Schlafzimmerlicht, Menü und Rückkehr zur Hauptseite sind den vier zusätzlichen Tastern zugeordnet.

## Typische Fehlerquellen

1. Modul trotz ESP32-3,3V-Logik mit `5V` versorgen
2. `CLK` und `DT` mit Drucktaster `SW` verwechseln
3. Fehlende beziehungsweise ungeeignete Pull-ups
4. Tasterprellen ohne Softwarefilter
5. Mehrere Projekteingänge versehentlich auf denselben GPIO legen
