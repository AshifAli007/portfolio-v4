"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const EVT = "themechange";
const MQ = "(prefers-color-scheme: light)";

/** Same validation as the inline script in app/layout.tsx: only 'light' | 'dark' count as a choice. */
function readStored(): Theme | null {
  try {
    const s = localStorage.getItem(KEY);
    return s === "light" || s === "dark" ? s : null;
  } catch {
    return null;
  }
}

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    // blocked storage: session-only, no error
  }
  window.dispatchEvent(new Event(EVT));
}

export function subscribe(cb: () => void) {
  const mq = window.matchMedia(MQ);
  // follow the OS live only while no valid choice is stored
  const onOs = () => {
    if (readStored() === null) {
      document.documentElement.dataset.theme = mq.matches ? "light" : "dark";
      cb();
    }
  };
  // cross-tab sync
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    const v = e.newValue === "light" || e.newValue === "dark" ? e.newValue : null;
    document.documentElement.dataset.theme = v ?? (mq.matches ? "light" : "dark");
    cb();
  };
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", onStorage);
  mq.addEventListener("change", onOs);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener("change", onOs);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "dark");
}
