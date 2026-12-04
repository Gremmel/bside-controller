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

    ETSTB[GPIO25 TM_STB]
    ETCLK[GPIO26 TM_CLK]
    ETDIO[GPIO33 TM_DIO]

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

  %% TM1638
  subgraph U4[TM1638]
    TVCC[VCC 5V]
    TGND[GND]
    TSTB[STB]
    TCLK[CLK]
    TDIO[DIO]
  end

  %% Level Shifter
  subgraph U5[4CH Level Shifter BSS138]
    LV[LV 3V3]
    HV[HV 5V]
    LGND[GND]
    LV1[LV1]
    LV2[LV2]
    LV3[LV3]
    HV1[HV1]
    HV2[HV2]
    HV3[HV3]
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

  %% TM power wiring
  E5V --- TVCC
  EGND --- TGND

  %% Level Shifter power
  E3V3 --- LV
  E5V --- HV
  EGND --- LGND

  %% TM signals via Level Shifter
  ETSTB --- LV1 --- HV1 --- TSTB
  ETCLK --- LV2 --- HV2 --- TCLK
  ETDIO --- LV3 --- HV3 --- TDIO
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
| TM1638 | STB | GPIO25 |
| TM1638 | CLK | GPIO26 |
| TM1638 | DIO | GPIO33 |

## Alternative: TM1638 direkt mit 3,3V testen

Der dargestellte Pegelwandler ist die sichere Variante für ein mit 5V versorgtes TM1638. Für einen ersten Versuch ohne Pegelwandler:

| TM1638 | Verbindung |
|---|---|
| VCC | 3V3 |
| GND | GND |
| STB | GPIO25 |
| CLK | GPIO26 |
| DIO | GPIO33 |

`DIO` darf bei 5V-Modulversorgung nicht direkt am ESP32 angeschlossen werden.

## Nutzung in VS Code
1. Datei in VS Code öffnen.
2. Markdown-Vorschau aktivieren.
3. Diagramm direkt lesen/exportieren.
