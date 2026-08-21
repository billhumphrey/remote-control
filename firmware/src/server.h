#pragma once

// Sets up all HTTP routes (/status, /command, /power) and starts the server.
// Call once from setup(), after initController() and connectWiFi().
void startServer();

// Must be called repeatedly from loop() to process incoming HTTP requests.
void handleServerLoop();
