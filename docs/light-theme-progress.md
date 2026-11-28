# Light theme — implementation progress

Plan: `docs/light-theme-plan.md` (§6 checklist). Critique round-2 nits N1–N4 applied inline.
Pre-change backup of `src/`: session scratchpad (not durable); use `git diff` as the reference.

- [x] 1 globals.css (tokens, light block, @theme inline, .text-link, helpers, toggle + VT CSS)
- [x] 2 src/lib/theme.ts
- [x] 3 src/lib/themeColors.ts
- [x] 4 src/components/Theme/ThemeScope.tsx, ThemeToggle.tsx
- [x] 5 layout.tsx inline script + suppressHydrationWarning
- [x] 6 ExperienceCard / EducationCard (--card-accent rename, hover, date, chips; Edu --hoverBg removed)
- [x] 7 landing/index.tsx (themeColors, ThemeScope first, About colors)
- [x] 8 Education/index.tsx
- [x] 12 About (done early)
- [x] 9 Audio (--audio-accent, tokens, stroke in style, exact shadow ternary)
- [x] 10 Galaxy (uAlpha, galaxyColors, materialsRef, theme effect, arrow fill, toggle slot)
- [x] 11 Navbar
- [x] 13 Skills (AWS casing was already fixed in the working tree)
- [x] 14 Projects (bento layout/behaviour untouched; inert ring-white/5 swapped to ring-line-subtle per N1)
- [x] 15 Recommendation index / RecommendationCard / ToptalCard (h2 untouched)
- [x] 16 MonkeytypeSummary
- [x] 17 BuyMeCoffee (inert text-slate-300 swapped to text-body per N1)
- [x] 18 cartoTiles + map.tsx (useMemo provider, styleCallback branch, key unchanged, label + wrapper ring)
- [x] 19 Contacts (inert quote-box bg-white/5 text-white swapped to bg-overlay text-ink per N1)
- [x] 20 CustomCursor
- [x] 21 Footer
- [x] 22/23 greps: collision grep (extended per N3) clean; literal grep = allow-list exactly. Hex-alpha grep has one pre-existing hit outside scope (Sports/ActivitiesList.tsx `${stravaOrange}22`, a hex constant, works).
- [x] 24 tsc clean; eslint 0 errors (7 pre-existing warnings: Spotify <img> x6, spotify/derive.ts unused `_url`); `npm run build` OK
- [x] Smoke: `next start -p 3124` → / /sports /activities /music /blog all 200; inline theme script present in <head> on / and /sports; toggle in / HTML. Server stopped.

Status: implementation complete, awaiting tester (plan §7). Nothing committed.
Open item for tester: N2 (map may request `dark_all` tiles on a light first load; fix = mount-gate `<Map>` only if seen).
