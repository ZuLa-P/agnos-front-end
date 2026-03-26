import type { PatientSchemaType } from "@/modules/patient/schema/patientSchema";

export type SessionStatus = "filling" | "submitted" | "idle";

export interface PatientSession {
  session_id: string;
  status: SessionStatus;
  form_data: Partial<PatientSchemaType>;
  started_at: string;
  last_updated: string;
}
