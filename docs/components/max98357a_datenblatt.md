# MAX98357A – Datenblatt (Kurzfassung für ESP32)

## Aufgabe
- Mono-/Digitalklasse-D-Verstärker
- Eingangsformat: I2S
- Geeignet für Lautsprecher (`4Ω` bis `8Ω`, je nach Modul).

## Geplante ESP32-Verbindung
| MAX98357A-Pin | ESP32-Pin |
|---|---|
| DIN | GPIO14 |
| BCLK | GPIO13 |
| LRCLK/LRC | GPIO18 |
| SD/Shutdown | GPIO7 |
| VIN | 5V oder 3V3 gemäß Modulbestückung |
| GND | GND |

## Lautlos-/Shutdown-Verhalten
- `SD LOW` -> Verstärker aus, keine Audio-Ausgabe
- `SD HIGH` -> Verstärker aktiv
- Weitere Unterdrückung von Einschalt-/Abschalt-Pop: Stille senden und `SD` verzögert schalten.

## Lautstärkeregelung
- Kein klassischer Hardware-Lautstärkeregler am MAX98357A.
- Lautstärke per I2S-Datenpegel oder ESPHome-Audiomixer regeln.
- Bei Geräuschproblemen Lautstärke reduzieren und Versorgung prüfen.

## ESPHome-Verwendung
- `i2s_audio`-Bus und externer `speaker`-Ausgang über ESP32
- Shutdown-Schalter `MAX98357A Verstärker` auf GPIO7; beim Start aus
- Kurzer RTTTL-Testton im Aktortest ohne zusätzliche Audiodatei
- Softwaretonerzeugung oder kurze gespeicherte Tondaten
- MP3 später über geeignete ESPHome-Audio-/Media-Komponente und Flash-/PSRAM-Strategie

## Hinweise
- Versorgung, Masse und Lautsprecherleitungen sauber führen.
- Lautsprecher nie kurzschließen.
- Strom bei hoher Lautstärke messen: ESP32-Board und Netzteil müssen Reserve haben.
