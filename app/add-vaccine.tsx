import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Calendar, Search, Plus } from "lucide-react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PRIVATE_VACCINES, calculateVaccineDueDate } from "../data/vaccines";
import type { Vaccine } from "../types/vaccine";
import { useVaccineStore } from "@/contexts/VaccineContext";

const addVaccineSchema = z.object({
  searchQuery: z.string(),
  selectedVaccineId: z.string().min(1, "Selecione uma vacina"),
  scheduledDate: z
    .string()
    .min(1, "Data é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Data deve estar no formato DD/MM/AAAA")
    .refine((date) => {
      const parts = date.split("/");
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);

      if (
        day < 1 ||
        day > 31 ||
        month < 1 ||
        month > 12 ||
        year < 1900 ||
        year > new Date().getFullYear() + 10
      ) {
        return false;
      }

      const dateObj = new Date(year, month - 1, day);
      return (
        dateObj.getDate() === day &&
        dateObj.getMonth() === month - 1 &&
        dateObj.getFullYear() === year
      );
    }, "Data inválida"),
});

type AddVaccineFormData = z.infer<typeof addVaccineSchema>;

export default function AddVaccineScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { baby, addCustomVaccine } = useVaccineStore((s) => s);
  const [selectedVaccine, setSelectedVaccine] = useState<Vaccine | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
  } = useForm<AddVaccineFormData>({
    resolver: zodResolver(addVaccineSchema),
    mode: "onChange",
    defaultValues: {
      searchQuery: "",
      selectedVaccineId: "",
      scheduledDate: "",
    },
  });

  const searchQuery = watch("searchQuery");

  const filteredVaccines = useMemo(() => {
    if (!searchQuery.trim()) return PRIVATE_VACCINES;
    return PRIVATE_VACCINES.filter(
      (vaccine) =>
        vaccine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vaccine.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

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

  const convertToISODate = (dateString: string): string => {
    const parts = dateString.split("/");
    const day = parts[0].padStart(2, "0");
    const month = parts[1].padStart(2, "0");
    const year = parts[2];
    return `${year}-${month}-${day}`;
  };

  const handleVaccineSelect = (vaccine: Vaccine) => {
    setSelectedVaccine(vaccine);
    setValue("selectedVaccineId", vaccine.id);
    if (baby) {
      const suggestedDate = calculateVaccineDueDate(
        baby.birthDate,
        vaccine.ageInDays
      );
      const [year, month, day] = suggestedDate.split("-");
      setValue("scheduledDate", `${day}/${month}/${year}`);
    }
  };

  const onSubmit = async (data: AddVaccineFormData) => {
    if (!selectedVaccine) {
      Alert.alert("Erro", "Selecione uma vacina");
      return;
    }

    setIsLoading(true);

    try {
      const isoDate = convertToISODate(data.scheduledDate);
      await addCustomVaccine(selectedVaccine, isoDate);

      Alert.alert("Sucesso", "Vacina adicionada ao calendário!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error("Error adding vaccine:", error);
      Alert.alert(
        "Erro",
        "Não foi possível adicionar a vacina. Tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  useEffect(() => {
    if (params.vaccineId)
      handleVaccineSelect(
        filteredVaccines.find((v) => v.id === (params.vaccineId as string))!
      );
  }, [params.vaccineId]);

  if (!baby) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Perfil do bebê não encontrado</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          testID="back-button"
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Adicionar Vacina</Text>
        <View style={styles.headerSpacer} />
      </View>

      {selectedVaccine && (
        <View style={styles.dateSection}>
          <Text style={styles.sectionTitle}>Data Agendada</Text>
          <Controller
            control={control}
            name="scheduledDate"
            render={({ field: { onChange, onBlur, value } }) => (
              <View
                style={[
                  styles.dateInputContainer,
                  errors.scheduledDate && styles.dateInputContainerError,
                ]}
              >
                <Calendar
                  size={20}
                  color={errors.scheduledDate ? "#EF4444" : "#6B7280"}
                  style={styles.dateIcon}
                />
                <TextInput
                  style={styles.dateInput}
                  value={value}
                  onChangeText={(text) => onChange(formatDateInput(text))}
                  onBlur={onBlur}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  testID="date-input"
                />
              </View>
            )}
          />
          {errors.scheduledDate ? (
            <Text style={styles.errorText}>{errors.scheduledDate.message}</Text>
          ) : (
            <Text style={styles.dateHint}>
              Data sugerida baseada na idade recomendada. Você pode alterar
              conforme necessário.
            </Text>
          )}
          {errors.selectedVaccineId && (
            <Text style={styles.errorText}>
              {errors.selectedVaccineId.message}
            </Text>
          )}
        </View>
      )}

      <View style={styles.searchContainer}>
        <Text style={styles.sectionTitle}>
          Vacinas Particulares Disponíveis
        </Text>
        <Controller
          control={control}
          name="searchQuery"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.searchInputContainer}>
              <Search size={20} color="#6B7280" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="Buscar vacinas particulares..."
                placeholderTextColor="#9CA3AF"
                testID="search-input"
              />
            </View>
          )}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.vaccinesList}>
          {filteredVaccines.map((vaccine) => (
            <TouchableOpacity
              key={vaccine.id}
              style={[
                styles.vaccineCard,
                selectedVaccine?.id === vaccine.id &&
                  styles.vaccineCardSelected,
              ]}
              onPress={() => handleVaccineSelect(vaccine)}
              testID={`vaccine-${vaccine.id}`}
            >
              <View style={styles.vaccineInfo}>
                <Text style={styles.vaccineName}>{vaccine.name}</Text>
                <Text style={styles.vaccineDescription}>
                  {vaccine.description}
                </Text>
                <Text style={styles.vaccineAge}>
                  Idade recomendada: {vaccine.ageDisplay}
                </Text>
                {vaccine.doses && vaccine.doses > 1 && (
                  <Text style={styles.vaccineDoses}>
                    {vaccine.doses} doses • Dose atual:{" "}
                    {vaccine.currentDose || 1}
                  </Text>
                )}
              </View>
              {selectedVaccine?.id === vaccine.id && (
                <View style={styles.selectedIndicator}>
                  <Plus size={20} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {selectedVaccine && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.addButton,
              (!isValid || isLoading) && styles.addButtonDisabled,
            ]}
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid || isLoading}
            testID="add-vaccine-button"
          >
            <Text style={styles.addButtonText}>
              {isLoading ? "Adicionando..." : "Adicionar ao Calendário"}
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
  header: {
    backgroundColor: "#3B82F6",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  vaccinesList: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
  },
  vaccineCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
  },
  vaccineCardSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  vaccineInfo: {
    flex: 1,
  },
  vaccineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },
  vaccineDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
    lineHeight: 20,
  },
  vaccineAge: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500",
  },
  vaccineDoses: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  selectedIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  dateSection: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  dateInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 16 : 12,
  },
  dateIcon: {
    marginRight: 12,
  },
  dateInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  dateHint: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  addButton: {
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  addButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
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
  dateInputContainerError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    fontSize: 14,
    color: "#EF4444",
    marginTop: 4,
    marginLeft: 4,
  },
});
