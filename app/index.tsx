import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { Bell, Settings, Plus } from "lucide-react-native";
import { VaccineTimeline } from "../components/VaccineTimeline";
import {
  generateVaccineSchedule,
  SUS_VACCINES,
  PRIVATE_VACCINES,
} from "../data/vaccines";
import type { Vaccine } from "../types/vaccine";
import { useVaccineStore } from "@/contexts/VaccineContext";

export default function CalendarScreen() {
  const router = useRouter();
  const { baby, vaccineRecords, unreadAlertsCount } = useVaccineStore((s) => s);
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "sus" | "private"
  >("all");

  const vaccineSchedule = useMemo(() => {
    if (!baby) return [];

    const standardSchedule = generateVaccineSchedule(baby);
    const customVaccines: { vaccine: Vaccine; dueDate: string }[] = [];

    vaccineRecords.forEach((record) => {
      const isStandardVaccine = standardSchedule.some(
        (item) => item.vaccine.id === record.vaccineId
      );
      if (!isStandardVaccine) {
        const vaccine = [...SUS_VACCINES, ...PRIVATE_VACCINES].find(
          (v) => v.id === record.vaccineId
        );
        if (vaccine) {
          customVaccines.push({
            vaccine,
            dueDate: record.scheduledDate,
          });
        }
      }
    });

    return [...standardSchedule, ...customVaccines].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
  }, [baby, vaccineRecords]);

  const filteredVaccines = useMemo(() => {
    if (selectedFilter === "all") return vaccineSchedule;
    return vaccineSchedule.filter(
      (item) => item.vaccine.category === selectedFilter
    );
  }, [vaccineSchedule, selectedFilter]);

  const alerts = useMemo(() => {
    return unreadAlertsCount();
  }, [unreadAlertsCount]);

  const handleVaccinePress = (vaccine: Vaccine, dueDate: string) => {
    router.push({
      pathname: "/vaccine-details" as any,
      params: {
        vaccineId: vaccine.id,
        dueDate,
      },
    });
  };

  const handleAlertsPress = () => {
    router.push("/alerts" as any);
  };

  if (!baby) {
    return <Redirect href="/setup" />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.babyInfo}>
            <Text style={styles.babyName}>{baby.name}</Text>
            <Text style={styles.babyAge}>
              {new Date().getFullYear() -
                new Date(baby.birthDate).getFullYear()}{" "}
              anos
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={handleAlertsPress}
              testID="alerts-button"
            >
              <Bell size={24} color="#FFFFFF" />
              {alerts > 0 && (
                <View style={styles.alertBadge}>
                  <Text style={styles.alertBadgeText}>
                    {alerts > 9 ? "9+" : alerts}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => {}}
              testID="settings-button"
            >
              <Settings size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "all" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("all")}
            testID="filter-all"
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === "all" && styles.filterButtonTextActive,
              ]}
            >
              Todas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "sus" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("sus")}
            testID="filter-sus"
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === "sus" && styles.filterButtonTextActive,
              ]}
            >
              SUS
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === "private" && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter("private")}
            testID="filter-private"
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === "private" && styles.filterButtonTextActive,
              ]}
            >
              Particulares
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <VaccineTimeline
        vaccines={filteredVaccines}
        records={vaccineRecords}
        onVaccinePress={handleVaccinePress}
        testID="vaccine-timeline"
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-vaccine" as any)}
        testID="add-vaccine-fab"
      >
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    backgroundColor: "#3B82F6",
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  babyInfo: {
    flex: 1,
  },
  babyName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  babyAge: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  alertButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  alertBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  alertBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  filterButtonActive: {
    backgroundColor: "#FFFFFF",
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
  },
  filterButtonTextActive: {
    color: "#3B82F6",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
});
