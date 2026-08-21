import React, { useCallback, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ConnectionBar from "./components/ConnectionBar";
import RemoteButton from "./components/RemoteButton";
import { getStatus, isValidIp, sendCommand, setPower } from "./services/api";
import { CommandName, ConnectionState } from "./types";

export default function App() {
  const [ip, setIp] = useState("");
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("idle");
  const [power, setPowerState] = useState(false);
  const [lastCommand, setLastCommand] = useState<CommandName | null>(null);

  const showError = (message: string) => {
    setConnectionState("offline");
    Alert.alert("Connection Error", message);
  };

  const handleConnect = useCallback(async () => {
    const trimmedIp = ip.trim();

    if (!isValidIp(trimmedIp)) {
      Alert.alert("Invalid IP", "Enter a valid IP address, e.g. 192.168.1.100");
      return;
    }

    setConnectionState("connecting");

    try {
      const status = await getStatus(trimmedIp);
      setPowerState(status.power);
      setConnectionState("connected");
    } catch (err) {
      showError(
        err instanceof Error
          ? `Could not reach ESP32 at ${trimmedIp}. ${err.message}`
          : "Could not reach ESP32."
      );
    }
  }, [ip]);

  const guardConnected = (): boolean => {
    if (connectionState !== "connected") {
      Alert.alert("Not Connected", "Connect to the ESP32 first.");
      return false;
    }
    return true;
  };

  const handleCommand = useCallback(
    async (command: CommandName) => {
      if (!guardConnected()) return;

      try {
        const result = await sendCommand(ip.trim(), command);
        if (result.status === "success") {
          setLastCommand(command);
        } else {
          showError(result.message ?? "ESP32 rejected the command.");
        }
      } catch (err) {
        showError(
          err instanceof Error
            ? `Command failed: ${err.message}`
            : "Command failed."
        );
      }
    },
    [ip, connectionState]
  );

  const handlePowerToggle = useCallback(async () => {
    if (!guardConnected()) return;

    const nextPower = !power;

    try {
      const result = await setPower(ip.trim(), nextPower);
      if (result.status === "success") {
        setPowerState(nextPower);
      } else {
        showError(result.message ?? "ESP32 rejected the power command.");
      }
    } catch (err) {
      showError(
        err instanceof Error
          ? `Power toggle failed: ${err.message}`
          : "Power toggle failed."
      );
    }
  }, [ip, power, connectionState]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <Text style={styles.title}>ESP32 REMOTE</Text>

        <ConnectionBar
          ip={ip}
          onChangeIp={setIp}
          state={connectionState}
          onConnect={handleConnect}
        />

        <RemoteButton
          label={power ? "POWER: ON" : "POWER: OFF"}
          onPress={handlePowerToggle}
          variant={power ? "primary" : "default"}
          style={styles.powerButton}
        />

        <View style={styles.dpad}>
          <RemoteButton
            label="▲ FORWARD"
            onPress={() => handleCommand("forward")}
            style={styles.dpadCenter}
          />

          <View style={styles.dpadMiddleRow}>
            <RemoteButton
              label="◀ LEFT"
              onPress={() => handleCommand("left")}
            />
            <RemoteButton
              label="STOP"
              onPress={() => handleCommand("stop")}
              variant="danger"
            />
            <RemoteButton
              label="RIGHT ▶"
              onPress={() => handleCommand("right")}
            />
          </View>

          <RemoteButton
            label="▼ BACKWARD"
            onPress={() => handleCommand("backward")}
            style={styles.dpadCenter}
          />
        </View>

        {lastCommand && (
          <Text style={styles.lastCommand}>Last command: {lastCommand}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#111318",
  },
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  title: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 24,
  },
  powerButton: {
    width: "100%",
    marginBottom: 32,
  },
  dpad: {
    alignItems: "center",
    gap: 12,
  },
  dpadCenter: {
    width: 160,
  },
  dpadMiddleRow: {
    flexDirection: "row",
    gap: 12,
  },
  lastCommand: {
    color: "#6b6f76",
    marginTop: 28,
    fontSize: 13,
  },
});
