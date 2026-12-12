# PlantWatering: Smart Plant Watering App (IoT)

A cross-platform mobile and web app that monitors a potted plant through a Raspberry Pi and waters it automatically or on demand, built as an IoT graduation project.

> 🏅 **Honorable Mention**, 2025 Graduation Project Exhibition, Department of Information Management, Chaoyang University of Technology.
> Project title: *An IoT-Based Application with Multimedia Interaction* (team of five).

[繁體中文說明](README.zh-TW.md)

## Demo

| System demo | Short demo |
| --- | --- |
| [![System demo video](https://img.youtube.com/vi/61tbjj9-kjY/hqdefault.jpg)](https://youtu.be/61tbjj9-kjY) | [![Short demo video](https://img.youtube.com/vi/udyT5ngmDbk/hqdefault.jpg)](https://youtube.com/shorts/udyT5ngmDbk) |

## Screenshots

The app's interface is in Traditional Chinese.

| Watering | Sensors | Camera | Plant selection |
| --- | --- | --- | --- |
| <img src="docs/images/app-home.png" alt="Watering screen with live soil moisture, temperature and humidity, pump buttons, plant health tip and watering stats" width="200"> | <img src="docs/images/app-sensors.png" alt="Sensor screen with status, trend and min/max/average for each sensor" width="200"> | <img src="docs/images/app-camera.png" alt="Camera screen showing the latest plant photo, scheduled mode switch and manual capture button" width="200"> | <img src="docs/images/app-plant-selection.png" alt="Plant selection screen with search and 10 plant types" width="200"> |

**Hardware prototype:** Raspberry Pi with sensors on a breadboard, the water pump and tubing, and the potted plant. The screen in the back shows the Pi's controller log after a pump command from the app.

<img src="docs/images/hardware-setup.jpg" alt="Hardware prototype: Raspberry Pi, breadboard wiring, water tubing and a potted plant" width="600">

*Screenshots and photo from the team's project documentation in [fluffywinnie/PlantAutoWatering](https://github.com/fluffywinnie/PlantAutoWatering).*

## Features

- **Live sensor dashboard:** soil moisture, air temperature and air humidity, updated in real time from the Raspberry Pi.
- **Manual watering:** start and stop the water pump from the app, with a confirmation step and an automatic stop after a maximum watering time.
- **Smart mode:** when enabled, the Raspberry Pi waters the plant whenever soil moisture falls below the threshold and stops once it recovers.
- **Plant presets:** 10 common houseplants in 4 categories (succulents, foliage, flowering, ferns), each with default moisture, temperature and humidity thresholds that can be fine-tuned.
- **Alerts:** local notifications when soil moisture, temperature or humidity cross their thresholds, with a cooldown to avoid repeated alerts.
- **History and trends:** charts of recent sensor readings, with min, max, average and trend for each sensor.
- **Plant camera:** take a photo on demand or on a schedule (every 1 to 24 hours) with a USB camera on the Pi, and view the latest photo in the app.
- **Watering stats and activity log:** daily and weekly watering counts and an in-app log of user and system events.
- **Light and dark themes.**

## Tech stack

| Layer | Technologies |
| --- | --- |
| App | React Native, Expo (SDK 53), Expo Router, TypeScript, React Native Paper, react-native-svg |
| Platforms | Android (APK via EAS Build) and web |
| Backend | Firebase Realtime Database |
| Device | Raspberry Pi, Python 3, `firebase-admin`, `RPi.GPIO`, `spidev`, `adafruit-circuitpython-dht`, `fswebcam` |
| Hardware | DHT11 temperature and humidity sensor, soil moisture sensor read through an SPI ADC, water pump, USB camera |

## System overview

```mermaid
flowchart LR
    App["Mobile / web app<br/>(React Native + Expo)"] <-->|read and write| DB[("Firebase<br/>Realtime Database")]
    Pi["Raspberry Pi<br/>(app.py)"] <-->|read and write| DB
    Pi --- Sensors["DHT11 + soil<br/>moisture sensor"]
    Pi --- Pump["Water pump"]
    Pi --- Cam["USB camera"]
```

The app and the Raspberry Pi never talk to each other directly. Both sides read and write shared state in Firebase Realtime Database:

| Path | Written by | Purpose |
| --- | --- | --- |
| `sensorData` / `sensorData/latest` | Pi | Sensor history and the latest reading (uploaded when values change noticeably) |
| `waterPump/pump1` | App, Pi | Pump on/off command; the Pi switches the pump, and its watchdog turns it off after a time limit |
| `mode` | App | `smart` or `manual` watering mode |
| `thresholds` | App | Soil moisture, temperature and humidity thresholds and maximum watering time |
| `photo` | App, Pi | Photo requests, scheduled capture mode and next capture time |
| `latestImage` | Pi | Latest camera photo |
| `status/heartbeat` | Pi | Heartbeat every 30 seconds |

### Raspberry Pi controller (`app.py`)

The Python controller runs a loop on the Pi that:

- reads the DHT11 and the soil moisture sensor and uploads readings every 10 seconds when they change;
- listens for pump commands and drives the pump on a GPIO pin, with a watchdog that switches it off after the maximum watering time;
- pulls thresholds and mode from Firebase, and in smart mode waters automatically based on soil moisture;
- handles manual and scheduled photo requests with a USB camera.

## My role

I'm **Simon Wong**, one of the five team members. I:

- wrote the app code (React Native with Expo, TypeScript), which builds as an Android APK and as a web app;
- researched and designed the Raspberry Pi, breadboard wiring and water circuit together with a teammate;
- wrote the Raspberry Pi's Python control program (`app.py`).

## Getting started

### App

Requirements: Node.js and npm, plus the Expo Go app or an Android emulator.

```bash
npm install
npx expo start        # then open in Expo Go or an Android emulator
npm run web           # run the web version
```

The app reads its Firebase settings from `expo.extra.firebase` in `app.json`. To use your own backend, create a Firebase project with Realtime Database and replace those values.

To build an installable Android app with EAS:

```bash
npx eas-cli build -p android --profile preview
```

### Raspberry Pi

1. Enable SPI on the Pi and connect the DHT11 (GPIO 4), the soil moisture sensor through the SPI ADC (channel 0), the pump control on GPIO 17 and a USB camera.
2. Install the dependencies:
   ```bash
   sudo apt install fswebcam
   pip install firebase-admin RPi.GPIO spidev adafruit-circuitpython-dht requests
   ```
3. Put your Firebase service account key at `config/serviceAccountKey.json` (it is not included in this repository), and set `databaseURL` in `app.py` to your database.
4. Run the controller:
   ```bash
   python3 app.py
   ```

## Project structure

```
app/                 Screens (Expo Router)
  (tabs)/            Main tabs: watering, sensors, camera, plant types, settings
  context/           Sensor data and event log state
  constants/         Plant presets and thresholds
  configs/           Firebase initialisation
components/          Shared UI components
app.py               Raspberry Pi controller (Python)
database.rules.json  Realtime Database rules
android/             Native Android project
```

## Related

Main project repository: [fluffywinnie/PlantAutoWatering](https://github.com/fluffywinnie/PlantAutoWatering)

Status: completed.
