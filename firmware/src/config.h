#pragma once

// ---------------------------------------------------------------------------
// Wi-Fi credentials
// Replace these with your network's SSID and password before flashing.
// ---------------------------------------------------------------------------
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// HTTP server port
#define HTTP_PORT 80

// ---------------------------------------------------------------------------
// Hardware mode
// SIMULATION_MODE = true  -> commands blink onboard/attached LEDs
// SIMULATION_MODE = false -> commands drive real DC motors via a motor driver
// ---------------------------------------------------------------------------
#define SIMULATION_MODE true

// ---------------------------------------------------------------------------
// Simulation mode pins (one LED per action)
// ---------------------------------------------------------------------------
#define LED_FORWARD_PIN 16
#define LED_BACKWARD_PIN 17
#define LED_LEFT_PIN 18
#define LED_RIGHT_PIN 19
#define LED_POWER_PIN 2  // Onboard LED on most ESP32 dev boards

// ---------------------------------------------------------------------------
// Real hardware mode pins (e.g. L298N-style dual motor driver)
// Left motor
#define MOTOR_LEFT_IN1 25
#define MOTOR_LEFT_IN2 26
#define MOTOR_LEFT_EN 27
// Right motor
#define MOTOR_RIGHT_IN1 32
#define MOTOR_RIGHT_IN2 33
#define MOTOR_RIGHT_EN 14
