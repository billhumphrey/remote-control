import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

interface RemoteButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "default" | "primary" | "danger";
  style?: ViewStyle;
}

/**
 * A single remote-control button. Shows a visible pressed state
 * (darker background + scale) so the user gets immediate feedback
 * even before the network request resolves.
 */
export default function RemoteButton({
  label,
  onPress,
  disabled = false,
  variant = "default",
  style,
}: RemoteButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && styles.primary,
        variant === "danger" && styles.danger,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.label, disabled && styles.labelDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: "#2b2f36",
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 84,
  },
  primary: {
    backgroundColor: "#2f6fed",
  },
  danger: {
    backgroundColor: "#c1352b",
  },
  pressed: {
    opacity: 0.6,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    backgroundColor: "#3a3d42",
  },
  label: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  labelDisabled: {
    color: "#8a8d92",
  },
});
