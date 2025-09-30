import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { VaccineTimelineItem } from "./VaccineTimelineItem";
import type { Vaccine, VaccineRecord } from "../types/vaccine";

interface VaccineTimelineProps {
  vaccines: {
    vaccine: Vaccine;
    dueDate: string;
  }[];
  records: VaccineRecord[];
  onVaccinePress: (vaccine: Vaccine, dueDate: string) => void;
  testID?: string;
}

export function VaccineTimeline({
  vaccines,
  records,
  onVaccinePress,
  testID,
}: VaccineTimelineProps) {
  const getRecordForVaccine = (
    vaccineId: string
  ): VaccineRecord | undefined => {
    return records.find((record) => record.vaccineId === vaccineId);
  };

  const groupVaccinesByPeriod = () => {
    const today = new Date();
    const groups = {
      overdue: [] as typeof vaccines,
      upcoming: [] as typeof vaccines,
      completed: [] as typeof vaccines,
      future: [] as typeof vaccines,
    };

    vaccines.forEach((item) => {
      if (!item?.vaccine?.id || !item?.dueDate) return;

      const record = getRecordForVaccine(item.vaccine.id);
      const dueDate = new Date(item.dueDate);
      const diffDays = Math.ceil(
        (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (record?.isApplied) {
        groups.completed.push(item);
      } else if (diffDays < 0) {
        groups.overdue.push(item);
      } else if (diffDays <= 30) {
        groups.upcoming.push(item);
      } else {
        groups.future.push(item);
      }
    });

    return groups;
  };

  const groups = groupVaccinesByPeriod();

  const renderGroup = (
    title: string,
    items: typeof vaccines,
    titleColor: string
  ) => {
    if (items.length === 0) return null;

    return (
      <View style={styles.group} key={title}>
        <Text style={[styles.groupTitle, { color: titleColor }]}>{title}</Text>
        {items.map((item, index) => (
          <VaccineTimelineItem
            key={`${item.vaccine.id}-${index}`}
            vaccine={item.vaccine}
            record={getRecordForVaccine(item.vaccine.id)}
            dueDate={item.dueDate}
            onPress={() => onVaccinePress(item.vaccine, item.dueDate)}
            testID={`vaccine-item-${item.vaccine.id}`}
          />
        ))}
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      testID={testID}
    >
      {renderGroup("Em Atraso", groups.overdue, "#EF4444")}
      {renderGroup("Próximas (30 dias)", groups.upcoming, "#F59E0B")}
      {renderGroup("Aplicadas", groups.completed, "#10B981")}
      {renderGroup("Futuras", groups.future, "#6B7280")}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    paddingTop: 16,
  },
  group: {
    marginBottom: 24,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    marginHorizontal: 16,
  },
  bottomPadding: {
    height: 20,
  },
});
