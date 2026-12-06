# Schaltplan (menschenlesbar) – Mermaid

Dieser Plan ist für VS Code gut lesbar (Markdown-Vorschau) und einfacher zu pflegen als SVG-Koordinaten.

## Verdrahtung

```mermaid
flowchart LR
  %% Controller
  subgraph U1[Wemos LoLin32 V1.0.0]
    E3V3[3V3]
    E5V[5V/VIN]
    EGND[GND]

    ESCK[GPIO18 SCK]
    EMOSI[GPIO23 MOSI]
    ECS[GPIO21 CS]
    EDC[GPIO16 DC]
    ERES[GPIO17 RES]
    EBL[GPIO27 BL PWM]
    ESTATUS[GPIO5 Blue LED active-low]

    EDQ[GPIO32 1WIRE_DQ]
  end

  %% Display
  subgraph U2[ST7789V2 TFT 1.69]
    DGND[GND]
    DVCC[VCC 3V3]
    DSCK[SCL SCK]
    DMOSI[SDA MOSI]
    DCS[CS]
    DDC[DC]
    DRES[RES]
    DBLK[BLK]
  end

  %% DS18B20
  subgraph U3[DS18B20]
    SVDD[VDD 3V3]
    SDQ[DQ]
    SGND[GND]
  end

  %% Display wiring
  ESCK --- DSCK
  EMOSI --- DMOSI
  ECS --- DCS
  EDC --- DDC
  ERES --- DRES
  EBL --- DBLK
  E3V3 --- DVCC
  EGND --- DGND

  %% DS wiring
  E3V3 --- SVDD
  EDQ --- SDQ
  EGND --- SGND

  %% Pull-up
  R1[[R1 4.7k]]
  E3V3 --- R1 --- SDQ

```

## Pin-Matrix (kurz)

| Modul | Signal | ESP32 |
|---|---|---|
| ST7789V2 | SCK | GPIO18 |
| ST7789V2 | MOSI | GPIO23 |
| ST7789V2 | CS | GPIO21 |
| ST7789V2 | DC | GPIO16 |
| ST7789V2 | RES | GPIO17 |
| ST7789V2 | BLK | GPIO27 (PWM) |
| DS18B20 | DQ | GPIO32 + 4.7k Pull-up nach 3V3 |

## Nutzung in VS Code
1. Datei in VS Code öffnen.
2. Markdown-Vorschau aktivieren.
3. Diagramm direkt lesen/exportieren.
