import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useVaccineStore } from "../contexts/VaccineContext";
import { AlertsList } from "../components/AlertsList";
import type { VaccineAlert } from "../types/vaccine";

export default function AlertsScreen() {
  const router = useRouter();
  const { alerts } = useVaccineStore((s) => s);

  const handleAlertPress = (alert: VaccineAlert) => {
    router.push({
      pathname: "/vaccine-details" as any,
      params: {
        vaccineRecordId: alert.vaccineRecordId,
        dueDate: new Date().toISOString(),
      },
    });
  };

  return (
    <View style={styles.container}>
      <AlertsList
        alerts={alerts}
        onAlertPress={handleAlertPress}
        testID="alerts-list"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
