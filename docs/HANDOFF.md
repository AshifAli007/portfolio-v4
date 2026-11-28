# Portfolio v4 — session handoff (2026-11-27)

Read this first in a new session. Everything below is **uncommitted** in `portfolio-v4` (git, branch as-is). Nothing is deployed.

## 1. Done and verified (by me, in-browser)

**Resume content update** (source: `../Resume_Ashif.pdf`)
- Navbar title "AI Agent Engineer"; page `<title>`/description in `src/app/layout.tsx`.
- `src/data/experienceData.ts`: Liberate = AI Agent Engineer, Oct 2025 – Oct 2026 (resume numbers); BigCommerce/Dell/Amantya rewritten from resume; Bosler kept as "(Internship)", GITS as "(Contract)".
- About text rewritten (4.5 yrs, Seattle, Liberate highlights). Location Boston → Seattle (map pin, `public/geojson-wa.json`, contacts address). LinkedIn URL fixed. Education typo + Delhi dates 2018–2021. Skills Tools/Knowledge lists updated. `public/resume.pdf` = new resume.
- Skills AWS icon path case fix (`aws.svg` → `AWS.svg`, would 404 on Vercel).

**Projects** (`src/components/Projects/index.tsx`, `src/data/projectsData.ts`)
- New projects: Malibu Point (hero), Robotic Acklay, Desert Leviathan, Runners 101 — images in `public/svg/newProjects/*.jpg`, live URLs on Vercel.
- "Run live" pill (bottom-left of image) swaps the screenshot for a live iframe; only one live at a time; unloads when scrolled away.
- Full-width bento grid: 6 cols, fixed 110px rows on xl; tile sizes in the `LAYOUT` list at the top of the component. Images flex to fill tiles (no empty card space). Tag pills unclipped, up to 2 rows.

## 2. Light theme — in progress

Pipeline (all agents Opus 5.5 medium): designer plan → critic (2 rounds, APPROVED) → developer (done, builds clean) → **tester (interrupted; Playwright was slow/stuck)**.

Files:
- `docs/light-theme-plan.md` — approved spec, incl. §7 acceptance checklist.
- `docs/light-theme-critique.md` — critic rounds 1–2 (Round 2 = APPROVED + 4 dev notes, applied).
- `docs/light-theme-progress.md` — developer log.
- `docs/light-theme-qa.md` — QA DONE 2026-11-27 inline: 1 defect found + fixed (CustomCursor hydration mismatch wiped data-theme); everything else passes.
- New code: `src/lib/theme.ts`, `src/lib/themeColors.ts`, `src/components/Theme/ThemeScope.tsx`, `src/components/Theme/ThemeToggle.tsx`; ~21 files edited (see `git status`).

Owner decisions:
- First visit follows OS `prefers-color-scheme`; saved choice wins; dark fallback.
- Dark mode must be pixel-identical to before, on all routes. Light theme only on `/`; other routes stay dark.
- Toggle sits bottom-left next to the Audio chip, home page only.

Dark-mode baseline source (pre-theme `src/`): `../_baseline-pre-light-theme/src`. To build it: copy the project (minus node_modules/.next/.git) to a temp dir, replace `src` with that baseline, clone node_modules with `cp -Rc` (Turbopack rejects a symlink outside the root), `npm run build`, `npx next start -p 3125`. Real project on 3124.

## 3. NEXT
1. QA done (see `docs/light-theme-qa.md`). Show owner screenshots of both themes / let them click through on `npx next start -p 3124`.
2. On owner approval: commit, then redeploy (ask first). Confirm `NEXT_PUBLIC_CARTO_API_KEY` is set on Vercel (local has no .env → watermarked tiles).
3. Tell the owner about pending: missing `/placeholder.png` (Spotify on /music), unused `src/utils/skillsImage.ts`, `/music` hydration text mismatch — owner hasn't decided.

Known pre-existing: 7 eslint warnings (Spotify `<img>`, unused `_url`).

- 2026-11-28: dark is now the default for first-time visitors (no longer follows the OS); the toggle choice is saved and wins. Projects heading renamed "AI Lab & Projects". Galaxy kept as hero.
