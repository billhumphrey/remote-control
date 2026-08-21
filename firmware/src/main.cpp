#include <Arduino.h>
#include "config.h"
#include "wifi.h"
#include "controller.h"
#include "server.h"

void setup() {
  Serial.begin(115200);
  delay(200);

  Serial.println();
  Serial.println("=== ESP32 Remote Control Firmware ===");

  initController();
  connectWiFi();

  if (isWiFiConnected()) {
    startServer();
    Serial.println("Ready. Enter this IP in the mobile app:");
    Serial.println(getLocalIp());
  } else {
    Serial.println("Cannot start server without Wi-Fi. Restarting in 5s...");
    delay(5000);
    ESP.restart();
  }
}

void loop() {
  handleServerLoop();

  // If Wi-Fi drops, attempt to reconnect rather than silently going offline.
  static unsigned long lastCheck = 0;
  if (millis() - lastCheck > 5000) {
    lastCheck = millis();
    if (!isWiFiConnected()) {
      Serial.println("Wi-Fi lost. Reconnecting...");
      connectWiFi();
    }
  }
}
