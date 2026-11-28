# Light theme — QA report (2026-11-27, inline Playwright, Chromium)

Prod builds: current on :3124, pre-theme baseline on :3125. Screenshots: session scratchpad (not kept).

## Defect found and fixed (1)
- **Light never stuck after load.** `CustomCursor` branched on `typeof window` during render → React #418 hydration
  mismatch on every route → React re-created `<html>` and wiped `data-theme` set by the no-flash script. Result: OS-light
  first visit and stored "light" both ended up dark after hydration (light only worked via the toggle in-session).
  Pre-existing bug (baseline throws the same #418), harmless before the theme work.
  Fix: `src/components/CustomCursor/index.tsx` decides `shouldUse` in `useEffect` (state, default false). `/` now loads with zero console errors.

## Results after fix
**Dark unchanged** — computed-style diff of every element vs baseline on `/`, `/sports`, `/activities`, OS dark and OS light + stored dark:
identical except (a) the same colours written as oklab/lab vs rgba, (b) dead `borderColor` on project tag pills (no border width; the visible ring matches),
(c) bottom-left wrapper 68→100px to hold the toggle (Audio chip itself same position/size). Body `#0a0a0a` / `#080808` as specified. Exp/Edu hover colours identical.

**Theme logic** — pass: first visit OS light → light, OS dark → dark, no-preference → dark; `data-theme` already light at DOMContentLoaded (no dark frame);
toggle persists across reload against the OS in both directions; stored choice ignores OS flips; no stored value follows OS live; `theme="blue"` treated as unset;
two tabs sync; blocked localStorage → OS theme, toggle works, no errors.

**Scope** — pass: with light stored, `/sports`, `/activities`, `/music`, `/analytics` are dark, no toggle.

**Light visual (1512 + 390)** — pass: hero particles, About, Exp/Edu (hover `#0a7068` on teal wash), Skills (AWS icon 200), Projects bento (white cards, edges, tag pills, Run live), Recommendations layers, Monkeytype amber, Coffee button, Contacts inputs/discs/quote, footer, toggle visible at every scroll position.
**Map** — `light_all` tiles in light; toggling in view swaps tiles (8 `dark_all` requests), no `geojson-wa.json` refetch, WA polygon stays.
**Contrast** — axe: 0 colour-contrast violations in light (112 "incomplete" = text over gradients/images, axe can't measure).
**Stability** — 10 rapid toggles: no WebGL context loss, no errors. Touch tap on About link: no sticky teal.

## Not a theme issue / not tested
- Local tiles show "API KEY REQUIRED": no `.env` locally (`NEXT_PUBLIC_CARTO_API_KEY` undefined) — affects both themes; Vercel env should have it.
- Pre-existing: `/music` React #418 (text mismatch, dark-only route), `/placeholder.png` 404, `/api/strava/overview` 500 locally (no keys).
- Not run: Safari/WebKit, circular-reveal animation & reduced motion visually, screen-reader announcement (aria-labels verified: "Switch to light/dark theme"), `/blog` via math.localhost.
