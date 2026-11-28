"use client";

import { useEffect, useState } from "react";
import { FaExternalLinkAlt } from "react-icons/fa";


type MonkeytypeSummary = {
  wpm: number;
  accuracy: number;
  totalWords: number;
  testsCompleted: number;
  currentStreak: number;
  keyboard: string;
  mode: string;
  language: string;
  timestamp: string;
};

const accent = "var(--mt-accent)";

const formatAgo = (iso: string) => {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

export default function MonkeytypeSummary({
  className = "mt-12",
  fullWidth = false,
}: {
  className?: string;
  fullWidth?: boolean;
}) {
  const [data, setData] = useState<MonkeytypeSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/monkeytype/summary", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load Monkeytype data");
        const json = (await res.json()) as MonkeytypeSummary;
        if (mounted) setData(json);
      } catch (err) {
        if (mounted) setError((err as Error).message);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const fallback = {
    wpm: 0,
    accuracy: 0,
    totalWords: 0,
    testsCompleted: 0,
    currentStreak: 0,
    keyboard: "-",
    mode: "-",
    language: "-",
    timestamp: "",
  };
  const view = data ?? fallback;

  return (
    <section className={`mx-auto w-full ${fullWidth ? "" : "max-w-6xl"} ${className}`}>
      <div
        className={[
          "w-full rounded-2xl border border-line bg-[var(--raised-mt)] p-4 shadow-lg backdrop-blur",
          fullWidth ? "" : "md:w-8/12 lg:w-7/12",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
              Monkeytype
            </p>
            <h3 className="text-lg font-semibold text-ink">Typing snapshot</h3>
            <p className="text-xs text-meta">
              {view.timestamp ? `Last test • ${formatAgo(view.timestamp)}` : "Latest test stats"}
            </p>
        </div>
          <a
            href="https://monkeytype.com/profile/AshifAli"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Monkeytype profile"
            className="relative bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-overlay-hover transition-colors"
            style={{ color: accent }}
            onClick={() =>
              fetch("/api/analytics/track", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ event: "monkeytype_click", target: "profile" }),
                keepalive: true,
              }).catch(() => {})
            }
          >
            <FaExternalLinkAlt />
          </a>
        </div>

        <div className="mt-4 grid grid-cols-6 gap-3 text-center">
          <Stat label="WPM" value={view.wpm} highlight className="col-span-2" />
          <Stat label="Accuracy" value={`${view.accuracy.toFixed(0)}%`} className="col-span-2" />
          <Stat label="Words" value={view.totalWords} className="col-span-2" />
        </div>

        <div className="mt-3 grid grid-cols-6 gap-3 text-center">
          <Stat label="Tests" value={view.testsCompleted} className="col-span-2" />
          <Stat label="Streak" value={view.currentStreak} className="col-span-1" />
          <Stat label="Keyboard" value={"Mac M2 pro"} className="col-span-3" />
        </div>

        {error && <p className="mt-3 text-xs text-[color:var(--danger)]">{error}</p>}
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  highlight,
  className,
}: {
  label: string;
  value: number | string;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-line-subtle bg-overlay px-2.5 py-2 ${className ?? ""}`}>
      <p className="text-[0.5rem] uppercase tracking-wide text-meta">{label}</p>
      <p className="text-lg font-semibold text-ink" style={highlight ? { color: accent } : undefined}>
        {value}
      </p>
    </div>
  );
}
