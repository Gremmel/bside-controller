# Wemos LoLin32 V1.0.0 – Datenblatt (Kurzfassung)

## Identifiziertes Board
- **Bezeichnung:** Wemos LoLin32
- **Revision:** V1.0.0
- **Funkmodul:** ESP32-WROOM-32
- **Einsatz:** ESPHome-Controller mit WLAN, MQTT, Display, Sensoren und geplanter I2S-Audioausgabe

## Technische Eckdaten
- MCU: ESP32 Dual-Core Xtensa LX6
- WLAN: 2,4 GHz
- Bluetooth: Classic/BLE
- Logikpegel: 3,3 V
- Stromversorgung: USB oder 5V-Einspeisung am VIN-Pin
- 3,3V-Ausgang vom onboarden Regler für Module mit 3,3V-Logik

## Blaue Status-LED
- Wahrscheinlicher Board-Pin: `GPIO5`
- Polung: active-low
- `LOW` = LED an
- `HIGH` = LED aus
- ESPHome: `status_led` mit `pin: GPIO5` und `inverted: true`

> Hinweis: GPIO5 ist ein ESP32-Strapping-Pin. Die Board-LED kann beim Booten kurz beeinflusst werden. Die externe Schaltung bleibt davon in der Regel unkritisch, wenn keine Last auf GPIO5 hängt.

## Kritische/Strapping-Pins
- Nicht für Flash/USB verwenden: `GPIO6..GPIO11`
- Strapping-Pins beachten: `GPIO0`, `GPIO5`, `GPIO12`, `GPIO15`
- GPIO34–39: nur Eingänge

## Projekt-Pins
- Display: 18 (SCK), 23 (MOSI), 21 (CS), 16 (DC), 17 (RES), 27 (BLK)
- DS18B20: 32
- LDR: 35
- TM1638: 25/26/33; 5V über Pegelwandler empfohlen, 3,3V-Direktbetrieb als Testvariante
- MAX98357A geplant: 14 (DIN), 19 (BCLK), 22 (LRCLK), 13 (SD)

## ESPHome-Boardprofil
- In der Hauptkonfiguration: `board: lolin32`
- Framework: Arduino
- Haupt-LED: `status_led` auf `GPIO5`, `inverted: true`

## Spannungsversorgung
- Board über USB oder 5V/VIN versorgen.
- 3,3V-Ausgang vom onboarden LoLin32-Regler für 3,3V-Module verwenden.
- Gemeinsame Masse für alle Komponenten.
- Für stabile Audio-/Display-Betreibung 5V/1A mindestens, besser 5V/2A Reserve.

## Verwendete Projekt-Pins

### ST7789V2 Display
- `SCK` -> `GPIO18`
- `MOSI` -> `GPIO23`
- `CS` -> `GPIO21`
- `DC` -> `GPIO16`
- `RES` -> `GPIO17`
- `BLK` -> `GPIO27` (PWM)

### DS18B20
- `DQ` -> `GPIO32`
- Pull-up `4.7kΩ` zwischen DQ und 3V3

### LDR
- Spannungsteiler `LDR -> 10kΩ -> GND`
- Messpunkt -> `GPIO35`

### TM1638
- `STB` -> `GPIO25`
- `CLK` -> `GPIO26`
- `DIO` -> `GPIO33`
- Signale über 4-Kanal-Pegelwandler 3,3V <-> 5V

### MAX98357A geplant
- `DIN` -> `GPIO14`
- `BCLK` -> `GPIO19`
- `LRCLK/LRC` -> `GPIO22`
- `SD/Shutdown` -> `GPIO13`

## Vorteile und Grenzen
- Keine Nutzung der Flash-UART-Pins `GPIO6..GPIO11`
- GPIO34–39 nur Eingänge
- GPIO5 für Board-LED reserviert; nicht zusätzlich extern belasten
- GPIO19/22/14/13 für geplante I2S-Ausgabe reserviert

## Status-LED-Blinklogik
- Kein WLAN und kein MQTT: 500ms-Takt
- WLAN verbunden, MQTT getrennt: 1s-Takt
- MQTT verbunden: Dauerlicht
- MQTT on_connect schaltet die LED ein; on_disconnect übernimmt wieder den WLAN-/Offline-Blinkzustand
