import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Baby, Heart, Calendar } from "lucide-react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useVaccineStore } from "../contexts/VaccineContext";
import { generateVaccineSchedule } from "../data/vaccines";
import type { Baby as BabyType, VaccineRecord } from "../types/vaccine";

const setupSchema = z.object({
  name: z
    .string()
    .min(1, "Nome é obrigatório")
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(50, "Nome deve ter no máximo 50 caracteres")
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, "Nome deve conter apenas letras e espaços"),
  birthDate: z
    .string()
    .min(1, "Data de nascimento é obrigatória")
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
        year > new Date().getFullYear()
      ) {
        return false;
      }

      const dateObj = new Date(year, month - 1, day);
      return (
        dateObj.getDate() === day &&
        dateObj.getMonth() === month - 1 &&
        dateObj.getFullYear() === year
      );
    }, "Data de nascimento inválida")
    .refine((date) => {
      const parts = date.split("/");
      const year = parseInt(parts[2], 10);
      const currentYear = new Date().getFullYear();
      return year <= currentYear;
    }, "Data de nascimento não pode ser no futuro"),
});

type SetupFormData = z.infer<typeof setupSchema>;

export default function SetupScreen() {
  const router = useRouter();
  const { saveBaby, saveVaccineRecords } = useVaccineStore((s) => s);
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SetupFormData>({
    resolver: zodResolver(setupSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      birthDate: "",
    },
  });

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

  const onSubmit = async (data: SetupFormData) => {
    setIsLoading(true);

    try {
      const baby: BabyType = {
        id: Date.now().toString(),
        name: data.name.trim(),
        birthDate: convertToISODate(data.birthDate),
        createdAt: new Date().toISOString(),
      };

      await saveBaby(baby);

      const vaccineSchedule = generateVaccineSchedule(baby);
      const vaccineRecords: VaccineRecord[] = vaccineSchedule
        .filter((item) => item.vaccine.category === "sus")
        .map((item) => ({
          id: `${baby.id}_${item.vaccine.id}`,
          vaccineId: item.vaccine.id,
          babyId: baby.id,
          scheduledDate: item.dueDate,
          isApplied: false,
          dose: item.vaccine.currentDose || 1,
        }));

      await saveVaccineRecords(vaccineRecords);

      router.replace("/" as any);
    } catch (error) {
      console.error("Error saving baby profile:", error);
      Alert.alert("Erro", "Não foi possível salvar o perfil. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Baby size={48} color="#3B82F6" />
          </View>
          <Text style={styles.title}>Vamos começar!</Text>
          <Text style={styles.subtitle}>
            Configure o perfil do seu bebê para acompanhar o calendário de
            vacinas
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome do bebê</Text>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    errors.name && styles.inputContainerError,
                  ]}
                >
                  <Heart
                    size={20}
                    color={errors.name ? "#EF4444" : "#6B7280"}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Digite o nome do seu bebê"
                    placeholderTextColor="#9CA3AF"
                    testID="baby-name-input"
                  />
                </View>
              )}
            />
            {errors.name && (
              <Text style={styles.errorText}>{errors.name.message}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data de nascimento</Text>
            <Controller
              control={control}
              name="birthDate"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={[
                    styles.inputContainer,
                    errors.birthDate && styles.inputContainerError,
                  ]}
                >
                  <Calendar
                    size={20}
                    color={errors.birthDate ? "#EF4444" : "#6B7280"}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={(text) => onChange(formatDateInput(text))}
                    onBlur={onBlur}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    testID="birth-date-input"
                  />
                </View>
              )}
            />
            {errors.birthDate ? (
              <Text style={styles.errorText}>{errors.birthDate.message}</Text>
            ) : (
              <Text style={styles.hint}>
                Esta data será usada para calcular quando cada vacina deve ser
                aplicada
              </Text>
            )}
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>O que acontece depois?</Text>
          <Text style={styles.infoText}>
            • Criaremos automaticamente o calendário de vacinas do SUS{"\n"}•
            Você receberá alertas antes das datas importantes{"\n"}• Poderá
            marcar vacinas como aplicadas{"\n"}• Adicionar vacinas particulares
            quando necessário
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.saveButton,
            (!isValid || isLoading) && styles.saveButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={!isValid || isLoading}
          testID="save-button"
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? "Salvando..." : "Criar Perfil"}
          </Text>
        </TouchableOpacity>
      </View>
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
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
  },
  form: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 16 : 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  hint: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
    lineHeight: 20,
  },
  infoCard: {
    marginHorizontal: 24,
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E40AF",
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#1E40AF",
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  saveButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  inputContainerError: {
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
