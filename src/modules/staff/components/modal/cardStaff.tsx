import type { PatientSession } from "@/modules/staff/interface/session";
import { SECTIONS, STATUS_CONFIG } from "../../constants/staff.option";

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ");
  const initials =
    parts.length >= 2
      ? parts[0][0] + parts[parts.length - 1][0]
      : (parts[0]?.slice(0, 2) ?? "?");
  return <span>{initials.toUpperCase()}</span>;
}

function formatTime(iso: Date | string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatElapsed(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  return `${Math.floor(diff / 60)} min`;
}

interface CardStaffProps {
  session: PatientSession;
}

export const CardStaff = ({ session }: CardStaffProps) => {
  const { status, form_data, started_at, last_updated, session_id } = session;
  const data = form_data as Record<string, string>;
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;
  const fullName =
    [data.first_name, data.last_name].filter(Boolean).join(" ") || "Unknown";
  const sessionNum = session_id.replace(/\D/g, "").slice(-4) || "????";

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      <div className="bg-primary px-4 sm:px-5 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
        <div className="flex items-center gap-3 w-full">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-teal-600 flex items-center justify-center text-xs sm:text-sm font-semibold text-white shrink-0">
            <Initials name={fullName} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-white text-base sm:text-xl font-semibold leading-tight truncate">
                {fullName}
              </p>
              <span
                className={`shrink-0 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border text-xs sm:text-sm font-medium ${cfg.cls}`}
              >
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <p className="text-accent text-[11px] sm:text-xs">
                Session #{sessionNum}
                {status !== "submitted" && (
                  <> &middot; started {formatElapsed(started_at)} ago</>
                )}
              </p>
              <span className="text-accent text-[11px] sm:text-xs">
                Updated {formatTime(last_updated || started_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.title} className="bg-white">
          <div className="border-l-4 border-teal-500 bg-gray-50 px-4 text-xl bg-light/20  justify-between flex items-center py-2">
            <span className="text-[10px] tracking-widest uppercase font-semibold text-teal-700">
              {section.title}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 sm:divide-x divide-gray-100">
            {section.fields.map((field) => {
              const rawValue = data[field.key];
              const displayValue =
                rawValue && "format" in field && field.format
                  ? field.format(rawValue)
                  : rawValue;
              return (
                <div
                  key={field.key}
                  className="px-4 py-3 border-b border-gray-100 min-w-0"
                >
                  <p className="text-[10px] uppercase text-gray-500 mb-1">
                    {field.label}
                  </p>
                  {displayValue ? (
                    <p className="text-[14px] font-medium text-black break-words">
                      {displayValue}
                    </p>
                  ) : (
                    <p className="text-[14px] italic text-gray-300">-</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
