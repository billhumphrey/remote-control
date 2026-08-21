#include "server.h"
#include <WebServer.h>
#include <ArduinoJson.h>
#include "config.h"
#include "controller.h"
#include "wifi.h"

static WebServer server(HTTP_PORT);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

static void sendJson(int code, JsonDocument &doc) {
  String body;
  serializeJson(doc, body);
  server.send(code, "application/json", body);
}

static void sendError(int code, const String &message) {
  JsonDocument doc;
  doc["status"] = "error";
  doc["message"] = message;
  sendJson(code, doc);
}

// ---------------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------------

static void handleStatus() {
  JsonDocument doc;
  doc["status"] = "ok";
  doc["power"] = getPowerState();
  doc["ip"] = getLocalIp();
  sendJson(200, doc);
}

static void handleCommand() {
  if (!server.hasArg("plain")) {
    sendError(400, "Missing JSON body");
    return;
  }

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, server.arg("plain"));

  if (err) {
    sendError(400, "Invalid JSON");
    return;
  }

  if (!doc["command"].is<const char*>()) {
    sendError(400, "Missing 'command' field");
    return;
  }

  String command = doc["command"].as<String>();
  bool ok = executeCommand(command);

  if (!ok) {
    JsonDocument resDoc;
    resDoc["status"] = "error";
    resDoc["message"] = "Unknown or ignored command: " + command;
    sendJson(400, resDoc);
    return;
  }

  JsonDocument resDoc;
  resDoc["status"] = "success";
  resDoc["command"] = command;
  sendJson(200, resDoc);
}

static void handlePower() {
  if (!server.hasArg("plain")) {
    sendError(400, "Missing JSON body");
    return;
  }

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, server.arg("plain"));

  if (err) {
    sendError(400, "Invalid JSON");
    return;
  }

  if (!doc["power"].is<bool>()) {
    sendError(400, "Missing 'power' field (must be true/false)");
    return;
  }

  bool power = doc["power"].as<bool>();
  setPowerState(power);

  JsonDocument resDoc;
  resDoc["status"] = "success";
  resDoc["power"] = power;
  sendJson(200, resDoc);
}

static void handleNotFound() {
  sendError(404, "Unknown endpoint");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

void startServer() {
  server.on("/status", HTTP_GET, handleStatus);
  server.on("/command", HTTP_POST, handleCommand);
  server.on("/power", HTTP_POST, handlePower);
  server.onNotFound(handleNotFound);

  server.begin();
  Serial.println("HTTP server started.");
}

void handleServerLoop() {
  server.handleClient();
}
