"use client";
import { useLayoutEffect } from "react";

/** Marks <html> as the home scope while the home page is mounted, so light tokens can apply. */
export default function ThemeScope() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.dataset.themeScope = "home";
    return () => {
      delete d.dataset.themeScope;
    };
  }, []);
  return null;
}
