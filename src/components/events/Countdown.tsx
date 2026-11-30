"use client";

import { useEffect, useState } from "react";
import { useEditable } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";

export type CountdownLabels = {
  label: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

const units = [
  { key: "days", ms: 86_400_000, zone: "layout.ui.countdown_days" },
  { key: "hours", ms: 3_600_000, zone: "layout.ui.countdown_hours" },
  { key: "minutes", ms: 60_000, zone: "layout.ui.countdown_minutes" },
  { key: "seconds", ms: 1_000, zone: "layout.ui.countdown_seconds" },
] as const;

/** Live countdown to `starts_at` (ISO 8601, UTC). Renders placeholders until mounted. */
export function Countdown({ startsAt, labels }: { startsAt: string; labels: CountdownLabels }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  let rest = now === null ? 0 : Math.max(0, new Date(startsAt).getTime() - now);
  const [label, attrs] = useEditable("layout.ui.countdown_label", labels.label);

  return (
    <div className="countdown" role="timer" aria-label={label} {...attrs}>
      {units.map((u) => {
        const value = Math.floor(rest / u.ms);
        rest -= value * u.ms;
        return (
          <div className="countdown-unit" key={u.key}>
            <strong>{now === null ? "--" : String(value).padStart(2, "0")}</strong>
            <Editable as="span" k={u.zone} value={labels[u.key]} />
          </div>
        );
      })}
    </div>
  );
}
