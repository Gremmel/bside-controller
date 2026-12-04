# TM1638 Tastenfeld/Display – technische Zusammenfassung

## Identifiziertes Modul
- **Modul:** TM1638 LED&KEY Board
- **Funktion:** 8x 7-Segment-Anzeige, 8x Status-LED, 8x Taster
- **Schnittstelle zum Controller:** 3 Leitungen (`STB`, `CLK`, `DIO`) + Versorgung (`VCC`, `GND`)

## Relevante Daten

| Merkmal | Wert |
|---|---|
| Treiber-IC | TM1638 |
| Anzeige | 8 Stellen 7-Segment (oft als 2x4 dargestellt) |
| Zusätzliche LEDs | 8 rote LEDs (LED1..LED8) |
| Taster | 8 Taster (S1..S8) |
| Versorgung | typ. 5 V |
| Helligkeit | 8 Stufen per Software |
| Controller-Pins nötig | 3 GPIOs |

## Pinout am TM1638-Modul

Typische 5-polige Leiste:
1. `VCC` (5 V)
2. `GND`
3. `STB` (Strobe / Chip Select)
4. `CLK` (Clock)
5. `DIO` (bidirektionale Datenleitung)

> Hinweis: Die Reihenfolge auf dem Modul kann je nach Hersteller variieren. Beschriftung auf der Platine ist maßgeblich.

## Beschaltung mit ESP32

Da der ESP32 **3,3 V-Logik** hat und das TM1638-Modul meist mit **5 V** betrieben wird, wird hier ein
**4-Kanal-Pegelwandler (BSS138/2N7002)** für den zuverlässigen Dauerbetrieb empfohlen:
- `ESP32 -> TM1638` (`STB`, `CLK`) über 3,3V->5V Pegelanhebung
- `TM1638 <-> ESP32` (`DIO`) bidirektional über geeigneten Level-Shifter
- `GND` gemeinsam verbinden
- Modulversorgung mit stabilen 5 V

Vorteil: zuverlässig und ESP32-konform.

Für einen ersten Test ohne Pegelwandler kann das Modul versuchsweise mit `3,3V` versorgt und direkt angeschlossen werden:
- `VCC` -> `3V3`
- `GND` -> `GND`
- `STB` -> `GPIO25`
- `CLK` -> `GPIO26`
- `DIO` -> `GPIO33`

Ob das konkrete Modul bei 3,3V zuverlässig arbeitet, muss getestet werden; LEDs können dunkler sein. Ein mit 5V versorgtes TM1638-Modul darf wegen der bidirektionalen `DIO`-Leitung nicht direkt am ESP32 angeschlossen werden.

## Beispiel-Pinbelegung (Vorschlag)

| TM1638 | Verbindung |
|---|---|
| STB | HV1 (Level Shifter) <- LV1 / GPIO25 |
| CLK | HV2 (Level Shifter) <- LV2 / GPIO26 |
| DIO | HV3 (Level Shifter) <-> LV3 / GPIO33 |
| VCC | 5V |
| GND | GND |

Der 4. Kanal (`HV4/LV4`) bleibt als Reserve frei.

## Hinweise für ESPHome
- Das Modul ist für dein Projekt als kombiniertes **Bedienfeld + Anzeige** sehr gut geeignet.
- Über MQTT kannst du:
  - Anzeigenwerte setzen,
  - Status-LEDs schalten,
  - Tastendrücke als Ereignisse veröffentlichen.

## Offene Punkte vor der finalen YAML
1. Exakter TM1638-Softwareweg in ESPHome (direkt/extern/custom)
2. MQTT-Mapping für 8 Taster und 8 LEDs

---
Quelle dieser Zusammenfassung: aus deiner Textanalyse in [../raw/tastenfeld.txt](../raw/tastenfeld.txt).