"use client";

import React from "react";
import { CardStaff } from "./components/modal/cardStaff";
import { useStaffSessions } from "@/hooks/useStaffSessions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserDoctor } from "@fortawesome/free-solid-svg-icons";

export default function StaffPage() {
  const { sessions, loading, connected, counts } = useStaffSessions();

  return (
    <main className="min-h-screen bg-background py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
           <div className="w-10 h-9 rounded-full bg-brand-500 flex items-center justify-center">
              <div className="w-12 h-10 rounded-full bg-primary flex items-center justify-center">
                <FontAwesomeIcon
                  icon={faUserDoctor}
                  className="w-6 h-5 text-white"
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Staff monitor</p>
              <p className="text-[11px] text-gray-400">
                Agnos Health — real-time intake
              </p>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border ${
            connected
              ? "text-brand-700 bg-brand-50 border-brand-100"
              : "text-gray-500 bg-gray-50 border-gray-200"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              connected ? "bg-brand-500 animate-pulse" : "bg-gray-400"
            }`} />
            {connected ? "Live" : "Connecting…"}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Active sessions", value: counts.active },
            { label: "Submitted today", value: counts.submitted },
            { label: "Idle / paused", value: counts.idle },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white border border-gray-200 rounded-xl p-4"
            >
              <p className="text-2xl font-medium text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-sm text-gray-400">
            Loading sessions…
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-sm text-gray-400">No active sessions yet.</p>
            <p className="text-xs text-gray-300 mt-1">
              Waiting for patients to open the form…
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <CardStaff key={session.session_id} session={session} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
