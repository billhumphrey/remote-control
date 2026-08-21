import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ConnectionState } from "../types";

interface ConnectionBarProps {
  ip: string;
  onChangeIp: (ip: string) => void;
  state: ConnectionState;
  onConnect: () => void;
}

const STATE_LABEL: Record<ConnectionState, string> = {
  idle: "Not connected",
  connecting: "Connecting…",
  connected: "ESP32 Connected",
  offline: "ESP32 Offline",
};

const STATE_COLOR: Record<ConnectionState, string> = {
  idle: "#8a8d92",
  connecting: "#e0a400",
  connected: "#2ecc71",
  offline: "#e05a4d",
};

export default function ConnectionBar({
  ip,
  onChangeIp,
  state,
  onConnect,
}: ConnectionBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View
          style={[styles.dot, { backgroundColor: STATE_COLOR[state] }]}
        />
        <Text style={styles.statusText}>{STATE_LABEL[state]}</Text>
      </View>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={ip}
          onChangeText={onChangeIp}
          placeholder="192.168.1.100"
          placeholderTextColor="#6b6f76"
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={styles.connectButton}
          onPress={onConnect}
          disabled={state === "connecting"}
        >
          {state === "connecting" ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.connectText}>CONNECT</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 24,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    color: "#e5e7eb",
    fontSize: 14,
    fontWeight: "500",
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#1c1f24",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "#33373d",
  },
  connectButton: {
    backgroundColor: "#2f6fed",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  connectText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
});
