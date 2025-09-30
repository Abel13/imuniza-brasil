export interface Baby {
  id: string;
  name: string;
  birthDate: string;
  photo?: string;
  createdAt: string;
}

export interface Vaccine {
  id: string;
  name: string;
  description: string;
  ageInDays: number;
  ageDisplay: string;
  isRequired: boolean;
  category: "sus" | "private";
  conflictsWith?: string[];
  minimumIntervalDays?: number;
  doses?: number;
  currentDose?: number;
}

export interface VaccineRecord {
  id: string;
  vaccineId: string;
  babyId: string;
  scheduledDate: string;
  appliedDate?: string;
  isApplied: boolean;
  dose: number;
  notes?: string;
  location?: string;
}

export interface VaccineAlert {
  id: string;
  vaccineRecordId: string;
  type: "due_in_5_days" | "due_in_3_days" | "due_tomorrow" | "overdue";
  message: string;
  isRead: boolean;
  createdAt: string;
}
