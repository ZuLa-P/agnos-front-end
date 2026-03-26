"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { PatientSchemaType } from "@/modules/patient/schema/patientSchema";

interface UseRealtimeSyncOptions {
  sessionId: string;
}

export function useRealtimeSync({ sessionId }: UseRealtimeSyncOptions) {
  const [isSyncing, setIsSyncing] = useState(false);
  const syncTimeout = useRef<ReturnType<typeof setTimeout>>(null);
  const lastPayload = useRef<string>("");
  const registered = useRef(false);

  // Register session on mount, delete on unmount (if not submitted)
  useEffect(() => {
    const register = async () => {
      if (registered.current) return;
      registered.current = true;

      await supabase.from("sessions").upsert({
        session_id: sessionId,
        status: "filling",
        form_data: {},
        started_at: new Date().toISOString(),
        last_updated: new Date().toISOString(),
      });
    };

    register();

    // Cleanup: delete session if not submitted
    const cleanup = async () => {
      const { data } = await supabase
        .from("sessions")
        .select("status")
        .eq("session_id", sessionId)
        .single();

      if (data && data.status !== "submitted") {
        await supabase.from("sessions").delete().eq("session_id", sessionId);
      }
    };

    window.addEventListener("beforeunload", () => cleanup());

    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push partial form data (deduped)
  const pushUpdate = useCallback(
    async (formData: Partial<PatientSchemaType>) => {
      const payload = JSON.stringify(formData);
      if (payload === lastPayload.current) return;
      lastPayload.current = payload;

      setIsSyncing(true);

      await supabase
        .from("sessions")
        .update({
          form_data: formData,
          status: "filling",
          last_updated: new Date().toISOString(),
        })
        .eq("session_id", sessionId);

      if (syncTimeout.current) clearTimeout(syncTimeout.current);
      syncTimeout.current = setTimeout(() => setIsSyncing(false), 600);
    },
    [sessionId]
  );

  // Mark as submitted
  const markSubmitted = useCallback(
    async (data: PatientSchemaType) => {
      setIsSyncing(true);

      await supabase
        .from("sessions")
        .update({
          form_data: data,
          status: "submitted",
          last_updated: new Date().toISOString(),
        })
        .eq("session_id", sessionId);

      await new Promise((r) => setTimeout(r, 400));
      setIsSyncing(false);
    },
    [sessionId]
  );

  return { pushUpdate, markSubmitted, isSyncing };
}
