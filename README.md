# ESP32 Remote Control (MVP)

A minimal remote-control system: a React Native (Expo) mobile app talks to an
ESP32 over Wi-Fi using a simple HTTP REST API. No auth, no database, no cloud
— just the app and the board on the same network.

## 1. Overview

- **Mobile app**: Expo + React Native + TypeScript. Lets you enter the ESP32's
  IP address, connect, and send movement/power commands with a button-based
  remote control UI.
- **Firmware**: Arduino framework on PlatformIO. Connects to Wi-Fi, runs an
  HTTP server, and executes commands on LEDs (simulation mode) or DC motors
  via a motor driver (real hardware mode).
- **Communication**: Plain HTTP REST over your local Wi-Fi network.

## 2. Architecture

```mermaid
flowchart TD
    A[Mobile App<br/>React Native + Expo] -- Wi-Fi / HTTP --> B[ESP32<br/>HTTP Server]
    B --> C{Mode}
    C -- Simulation --> D[LEDs]
    C -- Real Hardware --> E[Motor Driver + DC Motors]
```

Request flow for a single button press:

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant ESP as ESP32
    App->>ESP: POST /command { "command": "forward" }
    ESP->>ESP: executeCommand("forward")
    ESP-->>App: { "status": "success", "command": "forward" }
```

## 3. Project Structure

```
remote-control/
├── mobile/
│   ├── App.tsx
│   ├── components/
│   │   ├── ConnectionBar.tsx
│   │   └── RemoteButton.tsx
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
├── firmware/
│   ├── platformio.ini
│   └── src/
│       ├── main.cpp
│       ├── config.h
│       ├── wifi.h / wifi.cpp
│       ├── controller.h / controller.cpp
│       └── server.h / server.cpp
└── README.md
```

## 4. Hardware Requirements

**Minimum (simulation mode — default):**
- 1x ESP32 dev board (e.g. ESP32-WROOM-32 DevKit)
- 4x LEDs + resistors (forward/backward/left/right) — optional, onboard LED
  is used for power state
- Breadboard + jumper wires
- USB cable

**Optional (real hardware mode):**
- 2x DC motors
- 1x dual motor driver (e.g. L298N or similar H-bridge)
- External motor power supply (battery pack) — do **not** power motors from
  the ESP32's 5V/3.3V pins directly

No dangerous or specialized hardware is required for the MVP.

## 5. ESP32 Setup

### 5.1 Install PlatformIO

Install the [PlatformIO extension](https://platformio.org/) for VS Code, or
the PlatformIO CLI.

### 5.2 Configure Wi-Fi credentials

Edit `firmware/src/config.h`:

```cpp
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
```

### 5.3 Choose a mode

In the same file:

```cpp
#define SIMULATION_MODE true   // LEDs (default, safe, no extra wiring needed)
// #define SIMULATION_MODE false // Real motors via motor driver
```

### 5.4 Wiring (simulation mode defaults)

| Signal          | ESP32 GPIO |
|-----------------|-----------|
| Forward LED     | 16        |
| Backward LED    | 17        |
| Left LED        | 18        |
| Right LED       | 19        |
| Power LED       | 2 (onboard) |

### 5.5 Wiring (real hardware mode defaults)

| Signal            | ESP32 GPIO |
|-------------------|-----------|
| Left motor IN1    | 25        |
| Left motor IN2    | 26        |
| Left motor EN     | 27        |
| Right motor IN1   | 32        |
| Right motor IN2   | 33        |
| Right motor EN    | 14        |

### 5.6 Flash the ESP32

From the `firmware/` directory:

```bash
pio run --target upload
pio device monitor
```

The serial monitor will print the ESP32's IP address once it connects to
Wi-Fi, e.g.:

```
Ready. Enter this IP in the mobile app:
192.168.1.100
```

## 6. Mobile App Setup

From the `mobile/` directory:

```bash
npm install
npx expo start
```

Then:
- Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code
  with the Expo Go app on a physical phone.
- **Your phone and the ESP32 must be on the same Wi-Fi network.**

## 7. How to Run the Full System

1. Flash and power on the ESP32 (see Section 5).
2. Note the IP address printed on the serial monitor.
3. Start the mobile app (`npx expo start`) and open it on your device.
4. Enter the ESP32's IP address (e.g. `192.168.1.100`) in the input field.
5. Tap **CONNECT** — status changes to "ESP32 Connected".
6. Tap **POWER** to turn the rig on.
7. Tap **FORWARD**, **BACKWARD**, **LEFT**, **RIGHT**, or **STOP** to send
   commands. The corresponding LED (or motor, in real hardware mode) reacts
   immediately.

## 8. API Documentation

Base URL: `http://<ESP32_IP>`

### `GET /status`

Returns current device status.

**Response:**
```json
{
  "status": "ok",
  "power": true,
  "ip": "192.168.1.100"
}
```

### `POST /command`

Sends a movement command. Ignored (returns 400) if power is off, except
`"stop"`.

**Request:**
```json
{ "command": "forward" }
```

Supported values: `forward`, `backward`, `left`, `right`, `stop`.

**Response (success):**
```json
{ "status": "success", "command": "forward" }
```

**Response (error):**
```json
{ "status": "error", "message": "Unknown or ignored command: fly" }
```

### `POST /power`

Turns the rig on or off.

**Request:**
```json
{ "power": true }
```

**Response:**
```json
{ "status": "success", "power": true }
```

## 9. Error Handling

The mobile app handles:

- **ESP32 unavailable / Wi-Fi disconnected**: requests time out after 3
  seconds and show an alert; connection status switches to "ESP32 Offline".
- **Request timeout**: same as above, via `AbortController`.
- **Invalid command / rejected request**: the ESP32 returns an error JSON
  body which the app surfaces as an alert.
- **Invalid IP input**: basic IPv4 format validation before attempting to
  connect.

The firmware handles:

- **Malformed JSON**: returns `400` with an error message.
- **Missing fields**: returns `400` with an error message.
- **Wi-Fi drop**: `loop()` checks connectivity every 5 seconds and
  automatically attempts to reconnect.

## 10. Example Commands (curl)

```bash
# Check status
curl http://192.168.1.100/status

# Power on
curl -X POST http://192.168.1.100/power \
  -H "Content-Type: application/json" \
  -d '{"power": true}'

# Move forward
curl -X POST http://192.168.1.100/command \
  -H "Content-Type: application/json" \
  -d '{"command": "forward"}'

# Stop
curl -X POST http://192.168.1.100/command \
  -H "Content-Type: application/json" \
  -d '{"command": "stop"}'
```

## 11. Notes / Scope

This is intentionally minimal:

- No authentication, database, or cloud services.
- No HTTPS (plain HTTP on the local network only).
- WebSocket real-time control was left out of this MVP to keep the firmware
  and app simple; the HTTP polling/request model is sufficient for basic
  directional control. It can be added later as `server.on(...)` grows into
  a `WebServer` + `WebSocketsServer` pairing without changing the mobile
  app's command vocabulary.
