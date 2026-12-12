# Datenblatt: ESP32-S3-N16R8 Pinout & Spezifikationen

Das **ESP32-S3-N16R8** ist ein leistungsfähiges Mikrocontroller-Board basierend auf dem Espressif ESP32-S3 SoC mit **16 MB Octal Flash** und **8 MB Octal PSRAM**. Es bietet integriertes Wi-Fi (802.11 b/g/n) und Bluetooth 5 (LE) sowie eine Vielzahl an GPIOs und Peripherieschnittstellen.

---

## 1. Technische Kurzübersicht

* **SoC:** ESP32-S3 (Dual-Core XTensa LX7 bis zu 240 MHz)
* **Flash:** 16 MB (Octal SPI)
* **PSRAM:** 8 MB (Octal SPI)
* **Schnittstellen:** USB Native (OTG/CDC), USB-to-UART, SPI, I2C, I2S, PWM, ADC, Touch-Sensoren
* **Betriebsspannung:** 3,3 V
* **Eingangsspannung (VIN):** 5 V DC

---

## 2. Pin-Belegung (Pinout Table)

### Linke Stiftleiste (von oben nach unten)

| Pin-Nr. | Pin-Name | Primärfunktion | Zusätzliche Funktionen / Alternativen |
| :--- | :--- | :--- | :--- |
| 1 | **GND** | Masse (Ground) | Power Ground |
| 2 | **GND** | Masse (Ground) | Power Ground |
| 3 | **GPIO19** | GPIO / USB_D- | RTC, USB Native D- |
| 4 | **GPIO20** | GPIO / USB_D+ | RTC, USB Native D+ |
| 5 | **GPIO21** | GPIO | RTC |
| 6 | **GPIO47** | GPIO | SPICLK_P |
| 7 | **GPIO48** | GPIO | SPICLK_N, RGB_LED (Onboard RGB) |
| 8 | **GPIO45** | GPIO | VSPI |
| 9 | **GPIO00** | GPIO / Strapping | Boot Mode Select (BOOT Button) |
| 10 | **GPIO35** | GPIO | SPIIO6, FSPIID, SUBSPIO |
| 11 | **GPIO36** | GPIO | SPIIO7, FSPICLK, SUBSPICLK |
| 12 | **GPIO37** | GPIO | SPIIDQS, FSPIQ, SUBSPIQ |
| 13 | **GPIO38** | GPIO | FSPIWP, SUBSPIWP |
| 14 | **GPIO39** | GPIO | MTCK, CLK_OUT3, SUBSPICS1 |
| 15 | **GPIO40** | GPIO | MTDO, CLK_OUT2 |
| 16 | **GPIO41** | GPIO | MTDI, CLK_OUT1 |
| 17 | **GPIO42** | GPIO | MTMS |
| 18 | **GPIO02** | GPIO | RTC, TOUCH2, ADC1_1 |
| 19 | **GPIO01** | GPIO | RTC, TOUCH1, ADC1_0 |
| 20 | **GPIO44** | GPIO | U0RXD, CLK_OUT2 |
| 21 | **GPIO43** | GPIO | U0TXD, CLK_OUT1 |
| 22 | **GND** | Masse (Ground) | Power Ground |

---

### Rechte Stiftleiste (von oben nach unten)

| Pin-Nr. | Pin-Name | Primärfunktion | Zusätzliche Funktionen / Alternativen |
| :--- | :--- | :--- | :--- |
| 1 | **GND** | Masse (Ground) | Power Ground |
| 2 | **5V** | Stromversorgung | 5V DC Eingang / Ausgang |
| 3 | **GPIO14** | GPIO | RTC, TOUCH14, ADC2_3, FSPIDQS, SUBSPIWP, FSPIWP |
| 4 | **GPIO13** | GPIO | RTC, TOUCH13, ADC2_2, FSPIIO7, SUBSPIQ, FSPIQ |
| 5 | **GPIO12** | GPIO | RTC, TOUCH12, ADC2_1, FSPIIO6, SUBSPICLK, FSPICLK |
| 6 | **GPIO11** | GPIO | RTC, TOUCH11, ADC2_0, FSPII5, SUBSPID, FSPID |
| 7 | **GPIO10** | GPIO | RTC, TOUCH10, ADC1_9, FSPII4, SUBSPICSO, FSPICSO |
| 8 | **GPIO09** | GPIO | RTC, TOUCH9, ADC1_8, SUBSPIHD, FSPIHD |
| 9 | **GPIO46** | GPIO | LOG (Strapping Pin) |
| 10 | **GPIO03** | GPIO | RTC, TOUCH3, ADC1_2, JTAG |
| 11 | **GPIO08** | GPIO | RTC, TOUCH8, ADC1_7 |
| 12 | **GPIO18** | GPIO | RTC, ADC2_7, U1RXD, CLK_OUT3 |
| 13 | **GPIO17** | GPIO | RTC, ADC2_6, U1TXD |
| 14 | **GPIO16** | GPIO | RTC, ADC2_5, U0CTS, XTAL_32K_N |
| 15 | **GPIO15** | GPIO | RTC, ADC2_4, U0RTS, XTAL_32K_P |
| 16 | **GPIO07** | GPIO | RTC, TOUCH7, ADC1_6 |
| 17 | **GPIO06** | GPIO | RTC, TOUCH6, ADC1_5 |
| 18 | **GPIO05** | GPIO | RTC, TOUCH5, ADC1_4 |
| 19 | **GPIO04** | GPIO | RTC, TOUCH4, ADC1_3 |
| 20 | **RST** | Reset | EN / Reset-Eingang |
| 21 | **3V3** | Stromversorgung | 3,3 V Regulierter Ausgang |
| 22 | **3V3** | Stromversorgung | 3,3 V Regulierter Ausgang |

---

## 3. Pin-Kategorien & Farbcodierung

* **GPIO Input/Output (Grün):** Allgemeine digitale Ein- und Ausgänge.
* **Power Rails (Rot):** Stromversorgungs-Pins (`3V3` und `5V`).
* **Ground (Schwarz):** Masse-Anschlüsse (`GND`).
* **Analog-to-Digital Converter / ADC (Violett):** Analoge Eingänge (`ADC1_0`–`ADC1_9`, `ADC2_0`–`ADC2_7`).
* **Touch Sensor Input Channel (Braun):** Kapazitive Touch-Sensorkanäle (`TOUCH1`–`TOUCH14`).
* **RTC Power Domain (Blau):** In Low-Power/Deep-Sleep-Modi verfügbare Pins (`VDD3P3_RTC`).
* **Serial Debug/Programming (Grau):** Standard UART-Schnittstelle (`U0TXD`, `U0RXD`, `U1TXD`, `U1RXD`).
* **JTAG / Debugging (Pink):** Hardware-Debugging Interface.
* **Strapping Pins (Magenta):** Pins zur Auswahl des Boot-Modus beim Starten (z. B. `GPIO0`, `GPIO46`).
* **Clock Output (Rosa):** System-Takt-Ausgabe (`CLK_OUT1`–`CLK_OUT3`).
* **Miscellaneous / SPI (Hellgrün/Gelb):** Erweiterte SPI-, FSPI- und OSPI-Bus-Signale.

---

## 4. Wichtige Nutzungshinweise

1. **Octal PSRAM / Flash Einschränkungen:**
   * Da dieses Board **16 MB Octal Flash** und **8 MB Octal PSRAM** nutzt (N16R8), sind einige GPIOs intern durch das Octal SPI-Interface belegt und stehen nicht extern zur freien Verfügung (z. B. GPIO33–GPIO37).
2. **Wi-Fi & ADC2 Konflikt:**
   * Die Kanäle von **ADC2** (GPIO11–GPIO18) können nicht oder nur eingeschränkt verwendet werden, wenn die Wi-Fi-Funktion aktiv ist. Für präzise analoge Messungen bei aktivem Wi-Fi sollte bevorzugt **ADC1** (GPIO01–GPIO10) genutzt werden.
3. **USB Ports:**
   * Das Board verfügt in der Regel über zwei USB-C Anschlüsse: einen für die **USB-to-UART** Bridge (Programmierung/Log) und einen direkt an den **ESP32-S3 Native USB** (GPIO19/GPIO20) angebundenen Port für USB-OTG/CDC/HID-Emulation.

## 5. Aktuelle Projektbelegung

- ESPHome-Boardprofil: `esp32-s3-devkitc1-n16r8`
- Flash-Konfiguration: `16MB`
- PSRAM-Modus: `octal`
- Waveshare-Display SPI: `MISO GPIO9`, `MOSI GPIO11`, `SCK GPIO12`, `LCD_CS GPIO10`
- Display-Steuerung: `LCD_DC GPIO16`, `LCD_RST GPIO17`, `LCD_BL GPIO15`
- FT6336U-Touch: `SDA GPIO38`, `SCL GPIO39`, `INT GPIO21`, `RST GPIO47`
- VL53L0X V2: `SDA GPIO19`, `SCL GPIO20` (eigener I²C-Bus, Adresse `0x29`)
- APDS-9960: `SDA GPIO19`, `SCL GPIO20` (gemeinsam mit VL53L0X, Adresse `0x39`)
- DS18B20: `DQ GPIO8`
- GPIO19 und GPIO20 werden für den zweiten I²C-Bus des VL53L0X verwendet.
- KY-040: `CLK GPIO40`, `DT GPIO41`, `SW GPIO42`
- Zusatz-Taster: `GPIO1`, `GPIO2`, `GPIO5`, `GPIO6` nach `GND`, active-low
- MAX98357A geplant: `DIN GPIO14`, `BCLK GPIO13`, `LRCLK GPIO18`, `SD GPIO7`
- Die adressierbare RGB-LED an `GPIO48` wird als Statusanzeige verwendet:
  - Rot: keine WLAN-Verbindung oder Startphase
  - Grün: WLAN verbunden, MQTT noch nicht verbunden
  - Lila: WLAN und MQTT verbunden, Controller betriebsbereit