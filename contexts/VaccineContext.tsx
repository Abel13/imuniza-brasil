// store/useVaccineStore.ts
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Baby,
  Vaccine,
  VaccineAlert,
  VaccineRecord,
} from "../types/vaccine";

interface VaccineStoreState {
  baby: Baby | null;
  vaccineRecords: VaccineRecord[];
  alerts: VaccineAlert[];
  isLoading: boolean;

  // Computed
  unreadAlertsCount: () => number;
  upcomingVaccines: () => VaccineRecord[];

  // Actions
  saveBaby: (baby: Baby) => Promise<void>;
  saveVaccineRecords: (records: VaccineRecord[]) => Promise<void>;
  markVaccineAsApplied: (
    recordId: string,
    appliedDate: string,
    notes?: string,
    location?: string
  ) => Promise<void>;
  addCustomVaccine: (vaccine: Vaccine, scheduledDate: string) => Promise<void>;
}

export const useVaccineStore = create<VaccineStoreState>()(
  persist(
    (set, get) => ({
      baby: null,
      vaccineRecords: [],
      alerts: [],
      isLoading: true,
      unreadAlertsCount: () => {
        return get().alerts.filter((a) => !a.isRead).length;
      },
      upcomingVaccines: () => {
        const today = new Date();
        return get()
          .vaccineRecords.filter((r) => !r.isApplied)
          .filter((r) => {
            const diff = new Date(r.scheduledDate).getTime() - today.getTime();
            return diff >= 0 && diff <= 30 * 24 * 60 * 60 * 1000;
          })
          .sort(
            (a, b) =>
              new Date(a.scheduledDate).getTime() -
              new Date(b.scheduledDate).getTime()
          );
      },

      saveBaby: async (baby) => {
        set({ baby });
      },

      saveVaccineRecords: async (records) => {
        set({ vaccineRecords: records, alerts: generateAlerts(records) });
      },

      markVaccineAsApplied: async (recordId, appliedDate, notes, location) => {
        const updated = get().vaccineRecords.map((r) =>
          r.id === recordId
            ? { ...r, isApplied: true, appliedDate, notes, location }
            : r
        );
        await get().saveVaccineRecords(updated);
      },

      addCustomVaccine: async (vaccine, scheduledDate) => {
        const { baby, vaccineRecords } = get();
        if (!baby || !vaccine?.id || !scheduledDate)
          throw new Error("Dados inválidos");

        const newRecord: VaccineRecord = {
          id: `${Date.now()}_${vaccine.id}`,
          vaccineId: vaccine.id,
          babyId: baby.id,
          scheduledDate,
          isApplied: false,
          dose: vaccine.currentDose || 1,
        };

        const updated = [...vaccineRecords, newRecord];
        await get().saveVaccineRecords(updated);
      },
    }),
    {
      name: "vaccine-storage",
      partialize: (state) => ({
        baby: state.baby,
        vaccineRecords: state.vaccineRecords,
        alerts: state.alerts,
      }),
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

function generateAlerts(records: VaccineRecord[]): VaccineAlert[] {
  const today = new Date();
  return records
    .filter((r) => !r.isApplied)
    .flatMap((record) => {
      const scheduled = new Date(record.scheduledDate);
      const diffDays = Math.ceil(
        (scheduled.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      const types: Record<number, VaccineAlert["type"]> = {
        [-1]: "overdue",
        1: "due_tomorrow",
        3: "due_in_3_days",
        5: "due_in_5_days",
      };

      const alertType = diffDays < 0 ? "overdue" : types[diffDays];
      if (!alertType) return [];

      const messages: Record<VaccineAlert["type"], string> = {
        overdue: `Vacina em atraso há ${Math.abs(diffDays)} dias`,
        due_tomorrow: "Vacina agendada para amanhã",
        due_in_3_days: "Vacina agendada para 3 dias",
        due_in_5_days: "Vacina agendada para 5 dias",
      };

      return [
        {
          id: `${record.id}_${alertType}`,
          vaccineRecordId: record.id,
          type: alertType,
          message: messages[alertType],
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ];
    });
}
