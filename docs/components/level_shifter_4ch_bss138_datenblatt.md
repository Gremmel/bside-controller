# 4-Kanal Pegelwandler (BSS138/2N7002) – Datenblatt (Kurzfassung)

## Identifiziertes Modul
- **Typ:** Bidirektionaler 4-Kanal Logic Level Converter
- **Bauteilbasis:** BSS138-/2N7002-MOSFET-Topologie (`D702` Marking)
- **Projektrolle:** Sichere Pegelanpassung zwischen `ESP32 (3,3V)` und `TM1638 (5V)`

## Relevante technische Daten

| Merkmal | Wert |
|---|---|
| Kanäle | 4 bidirektionale Kanäle |
| Niedrige Seite | `LV` (z. B. 3,3V) |
| Hohe Seite | `HV` (z. B. 5V) |
| Versorgung | getrennt für `LV` und `HV` |
| Kanal-Paare | `LV1<->HV1`, `LV2<->HV2`, `LV3<->HV3`, `LV4<->HV4` |
| Pull-ups | pro Kanal typ. 10k auf LV/HV-Seite |

## Pinout

Typische Beschriftung:
- `HV`, `HV1`, `HV2`, `HV3`, `HV4`
- `LV`, `LV1`, `LV2`, `LV3`, `LV4`
- `GND` (teils links/rechts doppelt herausgeführt)

> Die beiden `GND`-Pins sind auf den meisten Modulen intern verbunden.

## Konkrete Beschaltung in diesem Projekt

### Versorgung
- `HV` -> `5V`
- `LV` -> `3V3` (vom Onboard-Regler des Wemos/ESP32-Boards)
- `GND` -> gemeinsames `GND` von ESP32 und TM1638

### Kanäle
- `LV1` (`ESP32 GPIO25`) <-> `HV1` (`TM1638 STB`)
- `LV2` (`ESP32 GPIO26`) <-> `HV2` (`TM1638 CLK`)
- `LV3` (`ESP32 GPIO33`) <-> `HV3` (`TM1638 DIO`)
- `LV4/HV4` frei (Reserve)

## Hinweise für Stabilität
1. Leitungen kurz halten (besonders `DIO`).
2. Gemeinsame Masse sauber sternförmig oder mit solider Busleitung führen.
3. Falls Störungen auftreten: Takt/Frequenz der TM1638-Abfrage reduzieren.
4. Nur digitale Signale über dieses Modul führen (nicht für hohe Ströme).

## Warum hier sinnvoll
- Verhindert 5V-Pegel am ESP32-Eingang.
- Sorgt für reproduzierbar robusten Betrieb gegenüber Direktverdrahtung.
- Passt ideal zur TM1638-Signalgruppe (`STB`, `CLK`, `DIO`).

---
Diese Kurzfassung ist auf dein aktuelles Hardware-Setup abgestimmt.