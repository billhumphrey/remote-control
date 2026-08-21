#pragma once

#include <Arduino.h>

// Connects to Wi-Fi using credentials from config.h.
// Blocks (with periodic status prints) until connected.
void connectWiFi();

// Returns true if currently connected to Wi-Fi.
bool isWiFiConnected();

// Returns the device's current IP address as a string,
// or "0.0.0.0" if not connected.
String getLocalIp();
