"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { PatientSession } from "@/modules/staff/interface/session";

const IDLE_THRESHOLD = 30_000;       
const DELETE_THRESHOLD = 10 * 60_000; 

export function useStaffSessions() {
  const [sessions, setSessions] = useState<PatientSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  // Compute idle status client-side based on last_updated
  const withIdleStatus = useCallback((list: PatientSession[]): PatientSession[] => {
    const now = Date.now();
    return list.map((s) => {
      if (s.status === "filling") {
        const elapsed = now - new Date(s.last_updated).getTime();
        if (elapsed > IDLE_THRESHOLD) {
          return { ...s, status: "idle" };
        }
      }
      return s;
    });
  }, []);

  // Fetch all sessions initially
  useEffect(() => {
    const fetchSessions = async () => {
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .order("started_at", { ascending: false });

      if (!error && data) {
        setSessions(withIdleStatus(data as PatientSession[]));
      }
      setLoading(false);
    };

    fetchSessions();

    // Subscribe to realtime changes on the sessions table
    const channel = supabase
      .channel("sessions-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sessions" },
        (payload) => {
          const newSession = payload.new as PatientSession;
          setSessions((prev) => {
            if (prev.some((s) => s.session_id === newSession.session_id)) return prev;
            return [newSession, ...prev];
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "sessions" },
        (payload) => {
          const updated = payload.new as PatientSession;
          setSessions((prev) =>
            prev.map((s) =>
              s.session_id === updated.session_id ? updated : s
            )
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "sessions" },
        (payload) => {
          const deleted = payload.old as { session_id: string };
          setSessions((prev) =>
            prev.filter((s) => s.session_id !== deleted.session_id)
          );
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    // Periodically recompute idle status + delete stale sessions
    const idleInterval = setInterval(async () => {
      const now = Date.now();

      // Find non-submitted sessions older than DELETE_THRESHOLD
      setSessions((prev) => {
        const toDelete = prev.filter(
          (s) =>
            s.status !== "submitted" &&
            now - new Date(s.last_updated).getTime() > DELETE_THRESHOLD
        );

        if (toDelete.length > 0) {
          // Delete from Supabase (fire-and-forget)
          supabase
            .from("sessions")
            .delete()
            .in(
              "session_id",
              toDelete.map((s) => s.session_id)
            )
            .then(() => {
              console.log(`[staff] auto-deleted ${toDelete.length} stale session(s)`);
            });

          // Remove from local state immediately
          return withIdleStatus(
            prev.filter((s) => !toDelete.some((d) => d.session_id === s.session_id))
          );
        }

        return withIdleStatus(prev);
      });
    }, 5_000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(idleInterval);
    };
  }, [withIdleStatus]);

  // Computed counts
  const counts = useMemo(() => {
    const active = sessions.filter((s) => s.status === "filling").length;
    const submitted = sessions.filter((s) => s.status === "submitted").length;
    const idle = sessions.filter((s) => s.status === "idle").length;
    return { active, submitted, idle };
  }, [sessions]);

  return { sessions, loading, connected, counts };
}
