import { z } from "zod";

export const patientSchema = z.object({
  first_name: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name is too long"),

  middle_name: z.string().max(50, "Middle name is too long").optional(),

  last_name: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name is too long"),

  date_of_birth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const date = new Date(val);
      const now = new Date();
      return date < now;
    }, "Date of birth must be in the past"),

  gender: z.enum(["male", "female"], {
    message: "Please select a gender",
  }),

  phone: z
    .string()
    .min(1, "Phone number is required")
    .refine(
      (phone) => {
        const validPrefixes = ["66", "02", "08", "09", "06"];
        return validPrefixes.some((prefix) => phone.startsWith(prefix));
      },
      { message: "Phone must start with 66, 02, 08, 09, or 06" }
    )
    .refine(
      (phone) => {
        if (phone.startsWith("66")) return phone.length === 11;
        return true;
      },
      { message: "International format (66...) must be 11 digits" }
    )
    .refine(
      (phone) => {
        if (phone.startsWith("02")) return phone.length === 9;
        return true;
      },
      { message: "Bangkok format (02...) must be 9 digits" }
    )
    .refine(
      (phone) => {
        if (["08", "09", "06"].some((p) => phone.startsWith(p))) {
          return phone.length === 10;
        }
        return true;
      },
      { message: "Mobile number (08/09/06...) must be 10 digits" }
    ),

  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),

  address: z
    .string()
    .min(5, "Please enter your full address")
    .max(300, "Address is too long"),

  preferred_language: z.string().min(1, "Please select a language"),

  nationality: z
    .string()
    .min(1, "Nationality is required")
    .max(50, "Nationality is too long"),

  emergency_contact_name: z.string().max(100).optional(),

  emergency_contact_relationship: z.string().max(50).optional(),

  religion: z.string().optional(),
});

export type PatientSchemaType = z.infer<typeof patientSchema>;
