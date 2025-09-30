import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { AlertCard } from "./AlertCard";
import type { VaccineAlert } from "../types/vaccine";

interface AlertsListProps {
  alerts: VaccineAlert[];
  onAlertPress: (alert: VaccineAlert) => void;
  testID?: string;
}

export function AlertsList({ alerts, onAlertPress, testID }: AlertsListProps) {
  const sortedAlerts = [...alerts].sort((a, b) => {
    const priorityOrder = {
      overdue: 0,
      due_tomorrow: 1,
      due_in_3_days: 2,
      due_in_5_days: 3,
    };

    const aPriority = priorityOrder[a.type] ?? 4;
    const bPriority = priorityOrder[b.type] ?? 4;

    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (alerts.length === 0) {
    return (
      <View style={styles.emptyContainer} testID={testID}>
        <Text style={styles.emptyText}>Nenhum alerta no momento</Text>
        <Text style={styles.emptySubtext}>
          Você será notificado quando houver vacinas próximas do vencimento
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      testID={testID}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Alertas de Vacinas</Text>
        <Text style={styles.subtitle}>
          {alerts.filter((alert) => !alert.isRead).length} não lidos
        </Text>
      </View>

      {sortedAlerts.map((alert, index) => {
        if (!alert?.id) return null;
        return (
          <AlertCard
            key={alert.id}
            alert={alert}
            onPress={() => onAlertPress(alert)}
            testID={`alert-${index}`}
          />
        );
      })}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    backgroundColor: "#F9FAFB",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
  bottomPadding: {
    height: 20,
  },
});
