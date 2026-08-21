#pragma once

#include <Arduino.h>

// Configures all pins used by the controller (LEDs or motor driver
// depending on SIMULATION_MODE in config.h). Call once from setup().
void initController();

// Executes a movement command: "forward", "backward", "left", "right", "stop".
// Returns true if the command was recognized and executed.
bool executeCommand(const String &command);

// Turns the whole rig on/off. When off, all movement commands are ignored
// and outputs are forced to their inactive state.
void setPowerState(bool on);

// Returns the current power state.
bool getPowerState();
