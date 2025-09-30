import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { AlertTriangle, Clock, Bell } from "lucide-react-native";
import type { VaccineAlert } from "../types/vaccine";

interface AlertCardProps {
  alert: VaccineAlert;
  onPress: () => void;
  testID?: string;
}

export function AlertCard({ alert, onPress, testID }: AlertCardProps) {
  const getAlertConfig = () => {
    switch (alert.type) {
      case "overdue":
        return {
          icon: <AlertTriangle size={20} color="#FFFFFF" />,
          backgroundColor: "#EF4444",
          borderColor: "#DC2626",
        };
      case "due_tomorrow":
        return {
          icon: <Clock size={20} color="#FFFFFF" />,
          backgroundColor: "#F59E0B",
          borderColor: "#D97706",
        };
      case "due_in_3_days":
      case "due_in_5_days":
        return {
          icon: <Bell size={20} color="#FFFFFF" />,
          backgroundColor: "#3B82F6",
          borderColor: "#2563EB",
        };
      default:
        return {
          icon: <Bell size={20} color="#FFFFFF" />,
          backgroundColor: "#6B7280",
          borderColor: "#4B5563",
        };
    }
  };

  const config = getAlertConfig();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
      ]}
      onPress={onPress}
      testID={testID}
      activeOpacity={0.8}
    >
      <View style={styles.iconContainer}>{config.icon}</View>

      <View style={styles.content}>
        <Text style={styles.message}>{alert.message}</Text>
        <Text style={styles.timestamp}>
          {new Date(alert.createdAt).toLocaleDateString("pt-BR")}
        </Text>
      </View>

      {!alert.isRead && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    marginLeft: 8,
  },
});
