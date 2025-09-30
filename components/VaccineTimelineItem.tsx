import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Check, Clock, AlertTriangle } from "lucide-react-native";
import type { Vaccine, VaccineRecord } from "../types/vaccine";

interface VaccineTimelineItemProps {
  vaccine: Vaccine;
  record?: VaccineRecord;
  dueDate: string;
  onPress: () => void;
  testID?: string;
}

export function VaccineTimelineItem({
  vaccine,
  record,
  dueDate,
  onPress,
  testID,
}: VaccineTimelineItemProps) {
  const today = new Date();
  const scheduledDate = new Date(dueDate);
  const diffDays = Math.ceil(
    (scheduledDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const isApplied = record?.isApplied || false;
  const isOverdue = !isApplied && diffDays < 0;
  const isDueSoon = !isApplied && diffDays >= 0 && diffDays <= 5;

  const getStatusColor = () => {
    if (isApplied) return "#10B981";
    if (isOverdue) return "#EF4444";
    if (isDueSoon) return "#F59E0B";
    return "#6B7280";
  };

  const getStatusIcon = () => {
    if (isApplied) return <Check size={20} color="#FFFFFF" />;
    if (isOverdue) return <AlertTriangle size={20} color="#FFFFFF" />;
    return <Clock size={20} color="#FFFFFF" />;
  };

  const getStatusText = () => {
    if (isApplied) return "Aplicada";
    if (isOverdue) return `${Math.abs(diffDays)} dias em atraso`;
    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Amanhã";
    if (isDueSoon) return `Em ${diffDays} dias`;
    return `${diffDays} dias`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      testID={testID}
      activeOpacity={0.7}
    >
      <View style={styles.timeline}>
        <View style={[styles.dot, { backgroundColor: getStatusColor() }]}>
          {getStatusIcon()}
        </View>
        <View style={[styles.line, { backgroundColor: getStatusColor() }]} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.vaccineName}>{vaccine.name}</Text>
          <View style={styles.categoryBadge}>
            <Text
              style={[
                styles.categoryText,
                { color: vaccine.category === "sus" ? "#059669" : "#7C3AED" },
              ]}
            >
              {vaccine.category === "sus" ? "SUS" : "Particular"}
            </Text>
          </View>
        </View>

        <Text style={styles.description}>{vaccine.description}</Text>

        <View style={styles.footer}>
          <Text style={styles.ageDisplay}>{vaccine.ageDisplay}</Text>
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getStatusText()}
            </Text>
            <Text style={styles.dateText}>
              {isApplied && record?.appliedDate
                ? `Aplicada em ${formatDate(record.appliedDate)}`
                : `Prevista para ${formatDate(dueDate)}`}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  timeline: {
    alignItems: "center",
    marginRight: 16,
  },
  dot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 20,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  vaccineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "500",
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  ageDisplay: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusContainer: {
    alignItems: "flex-end",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  dateText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});
