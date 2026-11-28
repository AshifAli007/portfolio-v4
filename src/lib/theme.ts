"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const EVT = "themechange";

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
  // cross-tab sync
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    const v = e.newValue === "light" || e.newValue === "dark" ? e.newValue : null;
    document.documentElement.dataset.theme = v ?? "dark"; // dark is the default until the visitor picks
    cb();
  };
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "dark");
}
