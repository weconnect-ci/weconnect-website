"use client";

import { useEffect, useState } from "react";

export type CountdownLabels = {
  label: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

const units = [
  { key: "days", ms: 86_400_000 },
  { key: "hours", ms: 3_600_000 },
  { key: "minutes", ms: 60_000 },
  { key: "seconds", ms: 1_000 },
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

  return (
    <div className="countdown" role="timer" aria-label={labels.label}>
      {units.map((u) => {
        const value = Math.floor(rest / u.ms);
        rest -= value * u.ms;
        return (
          <div className="countdown-unit" key={u.key}>
            <strong>{now === null ? "--" : String(value).padStart(2, "0")}</strong>
            <span>{labels[u.key]}</span>
          </div>
        );
      })}
    </div>
  );
}
