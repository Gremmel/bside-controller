# KiCad-Schaltplan

Der Schaltplan bildet den bisherigen Planungsstand des Bedside Controllers ab:

- ESP32-S3-N16R8
- Waveshare 3,5" ST7796S-Display mit FT6336U-Touch
- DS18B20 mit 4,7-kΩ-Pull-up
- LDR-Spannungsteiler mit 10 kΩ (veralteter Stand)
- KY-040-Drehgeber
- vier active-low Taster
- geplanter MAX98357A-Verstärker mit Lautsprecher

## Öffnen

`bedside_controller.kicad_sch` direkt mit KiCad 10 öffnen. Alle verwendeten
Symbole sind im nativen Schaltplan eingebettet; zusätzliche Symbolbibliotheken
sind nicht erforderlich.

## Planungsstatus

Die weitere KiCad-Anpassung ist bis zum erfolgreichen Steckbrett-Prototyp
zurückgestellt. Der APDS-9960 ersetzt in der aktuellen Verdrahtungsplanung den
hier noch dargestellten LDR; VL53L0X und APDS-9960 werden später ergänzt.

In der aktuellen ESPHome-Konfiguration sind
Display, Sensoren, Bedienelemente und Audio noch deaktiviert; aktiv ist nur die
Onboard-RGB-LED des ESP32-S3-Boards.

Der Schaltplan wurde mit KiCad 10.0.8 exportiert und mit dem KiCad ERC ohne
Verstöße geprüft.

```bash
kicad-cli sch erc docs/kicad/bedside_controller.kicad_sch --exit-code-violations
```
