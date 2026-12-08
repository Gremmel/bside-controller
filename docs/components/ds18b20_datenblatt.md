# DS18B20 – Datenblatt (Kurzfassung für dein ESPHome-Projekt)

## Identifiziertes Bauteil
- **Sensor:** DS18B20
- **Typ:** Digitaler Temperatursensor mit 1-Wire-Schnittstelle
- **Einsatz:** Raum-/Objekttemperaturmessung mit nur einer Datenleitung

## Relevante technische Daten

| Merkmal | Wert |
|---|---|
| Versorgungsspannung | 3,0 V bis 5,5 V |
| Schnittstelle | 1-Wire (DQ) |
| Temperaturbereich | -55 °C bis +125 °C |
| Genauigkeit (typisch) | ±0,5 °C im Bereich -10 °C bis +85 °C |
| Auflösung | 9 bis 12 Bit (konfigurierbar) |
| Wandlungszeit | bis ca. 750 ms bei 12 Bit |
| Eindeutige Adresse | 64-Bit ROM-ID pro Sensor |
| Mehrere Sensoren an einem Pin | Ja (Busbetrieb möglich) |

## Pinout

### TO-92-Gehäuse (flache Seite vorne, Pins nach unten)

```text
  flache Seite zeigt zum Betrachter
        ┌─────────┐
        │ DS18B20 │
        └──┬──┬──┬┘
           │  │  │
         GND  DQ VDD
```

1. `GND`
2. `DQ` (Data)
3. `VDD`

> Achtung: Bei fertigen Kabelsensoren (wasserdicht) ist die Kabelfarbe nicht immer normgleich. Herstellerbelegung prüfen.

## Beschaltung am ESP32 (empfohlen)

- `VDD` -> `3V3` am ESP32
- `GND` -> `GND` am ESP32
- `DQ` -> freier GPIO am ESP32-S3 (im Projekt: `GPIO8`)
- **Pull-up-Widerstand 4,7 kΩ** zwischen `DQ` und `3V3`

Skizze (logisch):
- `3V3 ---[4.7k]--- DQ --- GPIO8`
- `GND ----------------------- GND`
- `VDD ----------------------- 3V3`

## Hinweise für Einbau neben dem Bett
- Sensor nicht direkt auf warme Spannungswandler legen (Messfehler durch Eigenerwärmung).
- Bei langen Leitungen verdrilltes Kabel oder saubere Führung nutzen (stabilerer 1-Wire-Bus).
- Pull-up nahe am Controller setzen.

## ESPHome-Relevanz
- In ESPHome läuft DS18B20 über `one_wire` + `dallas_temp`.
- Mehrere DS18B20 können am selben Datenpin betrieben werden; Auswahl über Sensoradresse.

## Beispiel (Schema, noch nicht final)
- `one_wire` auf `GPIO8`
- `dallas_temp` mit `update_interval: 10s`

## Typische Fehlerquellen
1. Fehlender 4,7-kΩ Pull-up
2. Falsche Pinreihenfolge am TO-92
3. Instabile Versorgung bei langen Leitungen
4. Falscher GPIO (Boot-/Sonderpins ungünstig gewählt)

---
Diese Kurzfassung ist für die Projektplanung gedacht; sie ersetzt nicht das vollständige Herstellerdatenblatt.