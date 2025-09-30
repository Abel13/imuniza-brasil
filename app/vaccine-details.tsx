import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Pressable,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Check,
  Calendar,
  MapPin,
  FileText,
  Shield,
  Clock,
  X,
} from "lucide-react-native";
import { useVaccineStore } from "../contexts/VaccineContext";
import { SUS_VACCINES, PRIVATE_VACCINES } from "../data/vaccines";
import type { Vaccine, VaccineRecord } from "../types/vaccine";

export default function VaccineDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { vaccineRecords, markVaccineAsApplied } = useVaccineStore((s) => s);

  const [isApplying, setIsApplying] = useState(false);
  const [appliedDate, setAppliedDate] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const vaccine = useMemo((): Vaccine | null => {
    const allVaccines = [...SUS_VACCINES, ...PRIVATE_VACCINES];
    return allVaccines.find((v) => v.id === params.vaccineId) || null;
  }, [params.vaccineId]);

  const vaccineRecord = useMemo((): VaccineRecord | null => {
    if (params.vaccineRecordId) {
      return (
        vaccineRecords.find((r) => r.id === params.vaccineRecordId) || null
      );
    }
    if (vaccine) {
      return vaccineRecords.find((r) => r.vaccineId === vaccine.id) || null;
    }
    return null;
  }, [params.vaccineRecordId, vaccine, vaccineRecords]);

  const formatDateInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{0,2})(\d{0,2})(\d{0,4})$/);
    if (match) {
      const formatted = [match[1], match[2], match[3]]
        .filter(Boolean)
        .join("/");
      return formatted;
    }
    return text;
  };

  const validateDate = (dateString: string): boolean => {
    const parts = dateString.split("/");
    if (parts.length !== 3) return false;

    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    if (
      day < 1 ||
      day > 31 ||
      month < 1 ||
      month > 12 ||
      year < 1900 ||
      year > new Date().getFullYear()
    ) {
      return false;
    }

    const date = new Date(year, month - 1, day);
    return (
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year
    );
  };

  const convertToISODate = (dateString: string): string => {
    const parts = dateString.split("/");
    const day = parts[0].padStart(2, "0");
    const month = parts[1].padStart(2, "0");
    const year = parts[2];
    return `${year}-${month}-${day}`;
  };

  const handleMarkAsApplied = async () => {
    if (!vaccineRecord) {
      Alert.alert("Erro", "Vacina não está inclusa no calendário");
      return;
    }

    if (!appliedDate.trim() || !validateDate(appliedDate)) {
      Alert.alert("Erro", "Por favor, insira uma data válida (DD/MM/AAAA)");
      return;
    }

    setIsApplying(true);

    try {
      await markVaccineAsApplied(
        vaccineRecord.id,
        convertToISODate(appliedDate),
        notes.trim() || undefined,
        location.trim() || undefined
      );

      router.back();
    } catch (error) {
      console.error("Error marking vaccine as applied:", error);
      Alert.alert(
        "Erro",
        "Não foi possível marcar a vacina como aplicada. Tente novamente."
      );
    } finally {
      setIsApplying(false);
    }
  };

  const saveToCalendar = () =>
    router.push({
      pathname: "/add-vaccine" as any,
      params: {
        vaccineId: vaccine?.id,
      },
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  if (!vaccine) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Vacina não encontrada</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const isApplied = vaccineRecord?.isApplied || false;
  const scheduledDate =
    (params.dueDate as string) || vaccineRecord?.scheduledDate;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.statusIcon,
              { backgroundColor: isApplied ? "#10B981" : "#3B82F6" },
            ]}
          >
            {isApplied ? (
              <Check size={32} color="#FFFFFF" />
            ) : (
              <Shield size={32} color="#FFFFFF" />
            )}
          </View>

          <Text style={styles.vaccineName}>{vaccine.name}</Text>
          <Text style={styles.vaccineDescription}>{vaccine.description}</Text>

          <View style={styles.categoryBadge}>
            <Text
              style={[
                styles.categoryText,
                { color: vaccine.category === "sus" ? "#059669" : "#7C3AED" },
              ]}
            >
              {vaccine.category === "sus" ? "SUS - Gratuita" : "Particular"}
            </Text>
          </View>
          {!vaccineRecord && (
            <TouchableOpacity
              style={styles.categoryBadge}
              onPress={saveToCalendar}
            >
              <Text style={[styles.categoryText, { color: "#35bf7f" }]}>
                {"+ Adicionar ao calendário"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <Calendar size={20} color="#6B7280" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Idade recomendada</Text>
              <Text style={styles.infoValue}>{vaccine.ageDisplay}</Text>
            </View>
          </View>

          {scheduledDate && (
            <View style={styles.infoItem}>
              <Clock size={20} color="#6B7280" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  {isApplied ? "Data de aplicação" : "Data prevista"}
                </Text>
                <Text style={styles.infoValue}>
                  {isApplied && vaccineRecord?.appliedDate
                    ? formatDate(vaccineRecord.appliedDate)
                    : formatDate(scheduledDate)}
                </Text>
              </View>
            </View>
          )}

          {vaccine.doses && vaccine.doses > 1 && (
            <View style={styles.infoItem}>
              <Shield size={20} color="#6B7280" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Doses</Text>
                <Text style={styles.infoValue}>
                  {vaccine.currentDose
                    ? `${vaccine.currentDose}ª de ${vaccine.doses}`
                    : `${vaccine.doses} doses`}
                </Text>
              </View>
            </View>
          )}

          {isApplied && vaccineRecord?.location && (
            <View style={styles.infoItem}>
              <MapPin size={20} color="#6B7280" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Local de aplicação</Text>
                <Text style={styles.infoValue}>{vaccineRecord.location}</Text>
              </View>
            </View>
          )}

          {isApplied && vaccineRecord?.notes && (
            <View style={styles.infoItem}>
              <FileText size={20} color="#6B7280" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Observações</Text>
                <Text style={styles.infoValue}>{vaccineRecord.notes}</Text>
              </View>
            </View>
          )}
        </View>

        {!isApplied && vaccineRecord && (
          <View style={styles.applySection}>
            <Text style={styles.applySectionTitle}>Marcar como aplicada</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Data de aplicação *</Text>
              <TextInput
                style={styles.input}
                value={appliedDate}
                onChangeText={(text) => setAppliedDate(formatDateInput(text))}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
                testID="applied-date-input"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Local de aplicação</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="Ex: UBS Central, Clínica Particular..."
                placeholderTextColor="#9CA3AF"
                testID="location-input"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Observações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Reações, observações médicas..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                testID="notes-input"
              />
            </View>
          </View>
        )}
      </ScrollView>

      {!isApplied && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            testID="cancel-button"
          >
            <X size={20} color="#6B7280" />
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.applyButton,
              (!appliedDate.trim() || isApplying) && styles.applyButtonDisabled,
            ]}
            onPress={handleMarkAsApplied}
            disabled={!appliedDate.trim() || isApplying}
            testID="apply-button"
          >
            <Check size={20} color="#FFFFFF" />
            <Text style={styles.applyButtonText}>
              {isApplying ? "Salvando..." : "Marcar como Aplicada"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    backgroundColor: "#FFFFFF",
    gap: 8,
  },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  vaccineName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
    textAlign: "center",
  },
  vaccineDescription: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
  },
  infoSection: {
    backgroundColor: "#FFFFFF",
    marginTop: 8,
    paddingVertical: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  infoContent: {
    marginLeft: 16,
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  applySection: {
    backgroundColor: "#FFFFFF",
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  applySectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 16 : 12,
    fontSize: 16,
    color: "#1F2937",
  },
  textArea: {
    height: 80,
    paddingTop: Platform.OS === "ios" ? 16 : 12,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 12,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    gap: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
  applyButton: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#10B981",
    gap: 8,
  },
  applyButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 24,
    textAlign: "center",
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#3B82F6",
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
