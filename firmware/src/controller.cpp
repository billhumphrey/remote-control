#include "controller.h"
#include "config.h"

static bool powerOn = false;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

static void allOff() {
#if SIMULATION_MODE
  digitalWrite(LED_FORWARD_PIN, LOW);
  digitalWrite(LED_BACKWARD_PIN, LOW);
  digitalWrite(LED_LEFT_PIN, LOW);
  digitalWrite(LED_RIGHT_PIN, LOW);
#else
  digitalWrite(MOTOR_LEFT_IN1, LOW);
  digitalWrite(MOTOR_LEFT_IN2, LOW);
  digitalWrite(MOTOR_RIGHT_IN1, LOW);
  digitalWrite(MOTOR_RIGHT_IN2, LOW);
  ledcWrite(0, 0); // left EN channel
  ledcWrite(1, 0); // right EN channel
#endif
}

#if !SIMULATION_MODE
static void driveLeftMotor(bool forward, int speedPercent) {
  digitalWrite(MOTOR_LEFT_IN1, forward ? HIGH : LOW);
  digitalWrite(MOTOR_LEFT_IN2, forward ? LOW : HIGH);
  ledcWrite(0, map(speedPercent, 0, 100, 0, 255));
}

static void driveRightMotor(bool forward, int speedPercent) {
  digitalWrite(MOTOR_RIGHT_IN1, forward ? HIGH : LOW);
  digitalWrite(MOTOR_RIGHT_IN2, forward ? LOW : HIGH);
  ledcWrite(1, map(speedPercent, 0, 100, 0, 255));
}
#endif

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

void initController() {
#if SIMULATION_MODE
  pinMode(LED_FORWARD_PIN, OUTPUT);
  pinMode(LED_BACKWARD_PIN, OUTPUT);
  pinMode(LED_LEFT_PIN, OUTPUT);
  pinMode(LED_RIGHT_PIN, OUTPUT);
  pinMode(LED_POWER_PIN, OUTPUT);
#else
  pinMode(MOTOR_LEFT_IN1, OUTPUT);
  pinMode(MOTOR_LEFT_IN2, OUTPUT);
  pinMode(MOTOR_RIGHT_IN1, OUTPUT);
  pinMode(MOTOR_RIGHT_IN2, OUTPUT);

  ledcSetup(0, 5000, 8); // channel 0: 5kHz, 8-bit resolution
  ledcAttachPin(MOTOR_LEFT_EN, 0);
  ledcSetup(1, 5000, 8); // channel 1
  ledcAttachPin(MOTOR_RIGHT_EN, 1);

  pinMode(LED_POWER_PIN, OUTPUT);
#endif

  allOff();
  digitalWrite(LED_POWER_PIN, LOW);
}

bool executeCommand(const String &command) {
  if (!powerOn) {
    // Ignore movement commands while powered off, except "stop".
    if (command == "stop") {
      allOff();
      return true;
    }
    return false;
  }

  if (command == "forward") {
    allOff();
#if SIMULATION_MODE
    digitalWrite(LED_FORWARD_PIN, HIGH);
#else
    driveLeftMotor(true, 80);
    driveRightMotor(true, 80);
#endif
    return true;
  }

  if (command == "backward") {
    allOff();
#if SIMULATION_MODE
    digitalWrite(LED_BACKWARD_PIN, HIGH);
#else
    driveLeftMotor(false, 80);
    driveRightMotor(false, 80);
#endif
    return true;
  }

  if (command == "left") {
    allOff();
#if SIMULATION_MODE
    digitalWrite(LED_LEFT_PIN, HIGH);
#else
    driveLeftMotor(false, 60);
    driveRightMotor(true, 60);
#endif
    return true;
  }

  if (command == "right") {
    allOff();
#if SIMULATION_MODE
    digitalWrite(LED_RIGHT_PIN, HIGH);
#else
    driveLeftMotor(true, 60);
    driveRightMotor(false, 60);
#endif
    return true;
  }

  if (command == "stop") {
    allOff();
    return true;
  }

  return false; // Unknown command
}

void setPowerState(bool on) {
  powerOn = on;
  digitalWrite(LED_POWER_PIN, on ? HIGH : LOW);
  if (!on) {
    allOff();
  }
}

bool getPowerState() {
  return powerOn;
}
