"use client";
import type React from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { setTheme, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "light" ? "dark" : "light";
  const label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";

  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const apply = () => setTheme(next);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
    document.startViewTransition(apply);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-6 w-6 place-items-center rounded-[6px] border border-line bg-[var(--chrome-bg-dim)] backdrop-blur-sm text-[color:var(--text-70)] transition-colors hover:border-[color:var(--accent)] hover:text-[color:var(--text-90)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
    >
      <span className="relative block h-3.5 w-3.5" aria-hidden="true">
        <FiSun className="tt-sun absolute inset-0 h-3.5 w-3.5" />
        <FiMoon className="tt-moon absolute inset-0 h-3.5 w-3.5" />
      </span>
    </button>
  );
}
