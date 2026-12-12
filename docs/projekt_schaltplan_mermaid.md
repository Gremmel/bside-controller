# Schaltplan (menschenlesbar) – Mermaid

Dieser Plan ist für VS Code gut lesbar (Markdown-Vorschau) und einfacher zu pflegen als SVG-Koordinaten.

## Verdrahtung

```mermaid
flowchart LR
  %% Controller
  subgraph U1[ESP32-S3-N16R8]
    E3V3[3V3]
    E5V[5V/VIN]
    EGND[GND]

    EMISO[GPIO9 MISO]
    ESCK[GPIO12 SCK]
    EMOSI[GPIO11 MOSI]
    ECS[GPIO10 CS]
    EDC[GPIO16 DC]
    ERES[GPIO17 RES]
    EBL[GPIO15 BL PWM]
    ETSDA[GPIO38 Touch SDA]
    ETSCL[GPIO39 Touch SCL]
    EVLSDA[GPIO19 VL53 SDA]
    EVLSCL[GPIO20 VL53 SCL]
    ETINT[GPIO21 Touch INT]
    ETRST[GPIO47 Touch RST]

    EDQ[GPIO8 1WIRE_DQ]
    ECLK[GPIO40 Encoder CLK]
    EDT[GPIO41 Encoder DT]
    ESW[GPIO42 Encoder SW]
    EBTN1[GPIO1 Taster 1]
    EBTN2[GPIO2 Taster 2]
    EBTN3[GPIO5 Taster 3]
    EBTN4[GPIO6 Taster 4]
  end

  %% Distance sensor
  subgraph U6[VL53L0X V2 Distanzsensor]
    LVIN[VIN 3V3]
    LGND[GND]
    LSDA[SDA]
    LSCL[SCL]
    LINT[GPIO1 NC]
    LXSHUT[XSHUT NC]
  end

  %% Ambient light, color and gesture sensor
  subgraph U7[APDS-9960 Licht RGB Nähe und Gesten]
    AVCC[VCC 3V3]
    AVL[VL 3V3 falls vorhanden]
    AGND[GND]
    ASDA[SDA]
    ASCL[SCL]
    AINT[INT NC]
  end

  %% Display
  subgraph U2[Waveshare 3.5 Zoll ST7796S und FT6336U]
    DGND[GND]
    DVCC[VCC 3V3]
    D3V3[3V3 NC]
    DMISO[MISO]
    DMOSI[MOSI]
    DSCK[SCLK]
    DSDCS[SD CS NC]
    DCS[LCD CS]
    DDC[LCD DC]
    DRES[LCD RST]
    DBLK[LCD BL]
    DTSDA[TP SDA]
    DTSCL[TP SCL]
    DTINT[TP INT]
    DTRST[TP RST]
  end

  %% DS18B20
  subgraph U3[DS18B20]
    SVDD[VDD 3V3]
    SDQ[DQ]
    SGND[GND]
  end

  %% KY-040 encoder
  subgraph U4[KY-040 Drehgeber]
    KCLK[CLK]
    KDT[DT]
    KSW[SW]
    KVCC[VCC 3V3]
    KGND[GND]
  end

  %% Additional buttons
  subgraph U5[Vier Taster active-low]
    B1[Taster 1]
    B2[Taster 2]
    B3[Taster 3]
    B4[Taster 4]
    BGND[GND gemeinsam]
  end

  %% Display wiring
  EMISO --- DMISO
  ESCK --- DSCK
  EMOSI --- DMOSI
  ECS --- DCS
  EDC --- DDC
  ERES --- DRES
  EBL --- DBLK
  E3V3 --- DVCC
  EGND --- DGND
  ETSDA --- DTSDA
  ETSCL --- DTSCL
  ETINT --- DTINT
  ETRST --- DTRST

  %% Distance sensor wiring
  E3V3 --- LVIN
  EGND --- LGND
  EVLSDA --- LSDA
  EVLSCL --- LSCL

  %% APDS-9960 wiring
  E3V3 --- AVCC
  E3V3 --- AVL
  EGND --- AGND
  EVLSDA --- ASDA
  EVLSCL --- ASCL

  %% DS wiring
  E3V3 --- SVDD
  EDQ --- SDQ
  EGND --- SGND

  %% Pull-up
  R1[[R1 4.7k]]
  E3V3 --- R1 --- SDQ

  %% Encoder wiring
  ECLK --- KCLK
  EDT --- KDT
  ESW --- KSW
  E3V3 --- KVCC
  EGND --- KGND

  %% Button wiring
  EBTN1 --- B1
  EBTN2 --- B2
  EBTN3 --- B3
  EBTN4 --- B4
  BGND --- EGND

```

## Pin-Matrix (kurz)

| Modul | Signal | ESP32 |
|---|---|---|
| Waveshare ST7796S | MISO / MOSI / SCLK | GPIO9 / GPIO11 / GPIO12 |
| Waveshare ST7796S | LCD_CS / DC / RST / BL | GPIO10 / GPIO16 / GPIO17 / GPIO15 |
| Waveshare FT6336U | SDA / SCL / INT / RST | GPIO38 / GPIO39 / GPIO21 / GPIO47 |
| VL53L0X V2 | SDA / SCL | GPIO19 / GPIO20, eigener I²C-Bus |
| APDS-9960 | SDA / SCL | GPIO19 / GPIO20, gemeinsam mit VL53L0X |
| DS18B20 | DQ | GPIO8 + 4.7k Pull-up nach 3V3 |
| KY-040 | CLK / DT / SW | GPIO40 / GPIO41 / GPIO42 |
| Taster | 1 / 2 / 3 / 4 | GPIO1 / GPIO2 / GPIO5 / GPIO6, active-low |

## Nutzung in VS Code
1. Datei in VS Code öffnen.
2. Markdown-Vorschau aktivieren.
3. Diagramm direkt lesen/exportieren.
