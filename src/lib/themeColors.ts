// Theme-aware colour props: CSS custom properties defined in app/globals.css.
// Dark values equal the old literals; light values apply only on the home page.
export const themeColors = {
  primary: "var(--accent)",
  secondary: "var(--on-accent)",
  tertiary: "var(--text-strong)",
  tertiary80: "var(--text-80)",
  primary30: "var(--accent-30)",
  primary50: "var(--accent-50)",
} as const;
