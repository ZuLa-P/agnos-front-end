"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { patientSchema, type PatientSchemaType } from "../schema/patientSchema";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { FormField } from "@/components/ui/FormField";
import { clsx } from "clsx";
import {
  GENDER_OPTIONS,
  LANGUAGES,
  RELIGIONS,
} from "../constants/patient.option";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHospital } from "@fortawesome/free-solid-svg-icons";

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function PatientPage() {
  const sessionIdRef = useRef<string>(generateSessionId());
  const [submitted, setSubmitted] = useState(false);
  const [selectedGender, setSelectedGender] = useState<string>("");

  const { pushUpdate, markSubmitted, isSyncing } = useRealtimeSync({
    sessionId: sessionIdRef.current,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientSchemaType>({
    resolver: zodResolver(patientSchema),
    mode: "onChange",
  });

  const formValues = watch();

  useEffect(() => {
    pushUpdate(formValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues]); 

  const onSubmit = async (data: PatientSchemaType) => {
    await markSubmitted(data);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-sm w-full text-center">
          <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-brand-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m4.5 12.75 6 6 9-13.5"
              />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-gray-900 mb-2">Thank you</h2>
          <p className="text-sm text-gray-500">
            Your information has been submitted. A staff member will be with you
            shortly.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-9 rounded-full bg-brand-500 flex items-center justify-center">
              <div className="w-12 h-10 rounded-full bg-primary flex items-center justify-center">
                <FontAwesomeIcon
                  icon={faHospital}
                  className="w-6 h-5 text-white"
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Agnos Health</p>
              <p className="text-[11px] text-gray-400">Patient registration</p>
            </div>
          </div>
          {isSyncing && (
            <span className="text-[11px] text-brand-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse inline-block" />
              Saving…
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="bg-primary px-6 py-4">
            <h1 className="text-xl font-bold text-white mb-1">
              Patient information
            </h1>
            <p className="text-xs text-black/70">
              Fields marked <span className="text-red-400">*</span> are
              required.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="p-6 md:p-8"
          >
            <div className="mb-6">
              <p className="section-heading">Personal details</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                <FormField
                  label="First name"
                  required
                  error={errors.first_name?.message}
                  {...register("first_name")}
                />
                <FormField
                  label="Middle name"
                  optional
                  {...register("middle_name")}
                />
                <FormField
                  label="Last name"
                  required
                  error={errors.last_name?.message}
                  {...register("last_name")}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DatePickerField
                  label="Date of birth"
                  required
                  value={watch("date_of_birth")}
                  onChange={(val) =>
                    setValue("date_of_birth", val, { shouldValidate: true })
                  }
                  onBlur={() =>
                    setValue("date_of_birth", watch("date_of_birth"), {
                      shouldValidate: true,
                    })
                  }
                  error={errors.date_of_birth?.message}
                />
                <div className="flex flex-col gap-1">
                  <label className="form-label">
                    Gender <span className="text-red-400">*</span>
                  </label>
                  <div className="flex gap-2">
                    {GENDER_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setSelectedGender(opt.value);
                          setValue("gender", opt.value as "male" | "female", {
                            shouldValidate: true,
                          });
                        }}
                        className={clsx(
                          "flex-1 py-2.5 text-xs rounded-md border transition-colors",
                          selectedGender === opt.value
                            ? "bg-brand-50 border-brand-200 text-brand-700 font-medium"
                            : "border-gray-200 text-gray-500 hover:border-gray-300",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {errors.gender && (
                    <p className="text-[11px] text-red-500">
                      {errors.gender.message}
                    </p>
                  )}
                </div>
                
              </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3 mt-3">
                <FormField
                  as="select"
                  label="Preferred language"
                  required
                  error={errors.preferred_language?.message}
                  {...register("preferred_language")}
                >
                  <option value="">Select language</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </FormField>
                <FormField
                  label="Nationality"
                  required
                  placeholder="Thai"
                  error={errors.nationality?.message}
                  {...register("nationality")}
                />
                              <FormField
                as="select"
                label="Religion"
                optional
                {...register("religion")}
              >
                <option value="">Select religion</option>
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </FormField>
              </div>
            </div>

            <div className="mb-6">
              <p className="section-heading">Contact information</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <FormField
                  type="tel"
                  label="Phone number"
                  required
                  placeholder="081-234-5678"
                  error={errors.phone?.message}
                  hint="Include country code if international"
                  {...register("phone")}
                />
                <FormField
                  type="email"
                  label="Email address"
                  required
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
              <FormField
                as="textarea"
                label="Address"
                required
                placeholder="Street, district, city, postal code"
                error={errors.address?.message}
                {...register("address")}
              />
            </div>

            <div className="mb-6">
              <p className="section-heading">Emergency contact</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <FormField
                  label="Emergency contact name"
                  optional
                  placeholder="Full name"
                  {...register("emergency_contact_name")}
                />
                <FormField
                  label="Relationship"
                  optional
                  placeholder="Spouse, Parent"
                  {...register("emergency_contact_relationship")}
                />
              </div>

            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isSubmitting ? "Submitting…" : "Submit information"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
