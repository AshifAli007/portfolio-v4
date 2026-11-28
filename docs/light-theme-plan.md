# Light Theme Plan — portfolio-v4 home page

Status: PLAN ONLY (nothing implemented). Author: design pass, 2026-11-27. **Revision 1** (critic loop round 1), 2026-11-27.
Stack checked: Next 15.5, React 19.1, Tailwind 4.1.13, three 0.180, pigeon-maps 0.22.

Goal: add a designed light theme to `/` (and everything it renders). Keep dark pixel-identical to today, on `/` and on every other route that shares Navbar, Footer and the cursor. Add a toggle and persist the choice. On first visit, **follow the visitor's OS `prefers-color-scheme`** (owner decision). Dark is the fallback when no preference can be detected. A saved choice always wins. No flash. Other routes stay dark.

---

## Revision 1 changelog (critique finding → what changed)

| # | Sev | Change |
|---|---|---|
| 1 | BLOCKER | Accepted. Card-local `--accent` is renamed to `--card-accent` in ExperienceCard and EducationCard, with all 4 class references per card updated (§3.5, §4.6). Audio's inline `--accent` is renamed to `--audio-accent` (§4.4). New rule: no global token may share a name with a component-local var, plus a grep (§3.5, §6 step 23). The false claim in §1 is corrected. Dark hover check added to §7. |
| 2 | MAJOR | **Overridden by owner decision.** First visit follows the OS, dark is the fallback, a stored choice wins. The open question (old §8.1) is deleted. The live OS listener is kept while no choice is stored (§3.2). Justification in §9. |
| 3 | MAJOR | Accepted. The light `--shadow-card` now carries a 1px ink ring as its first layer. The dead `ring-1 ring-white/5` stays untouched and is documented as inert (§2.2, §4.8). |
| 4 | MAJOR | Accepted, superseded by #15. Light fills now use brand teal `#89d3ce` with ink labels. The busy fill is light `#bfe6e3` with an ink label (13.22:1). New token `--accent-fill-busy` replaces `--accent-busy` (§2.2, §4.10). |
| 5 | MAJOR | Accepted. Added `light:shadow-none` to the Contacts quote box (§1, §4.11, §6 step 19, §7). |
| 6a | MAJOR | Accepted. Navbar chips use `light:backdrop-blur-sm`, not `backdrop-blur-sm` (§4.3). |
| 6b | MAJOR | Accepted. The Recommendations h2 is **left untouched** and inherits `--foreground` (§4.9). |
| 6c | MAJOR | Accepted. The `.text-link` hover is wrapped in `@media (hover: hover)`, as Tailwind v4 does (§2.3). |
| 7 | minor | Accepted. `ThemeScope` uses `useLayoutEffect`. Old risk §8.5 removed (§3.3). |
| 8 | minor | Accepted. Light `--pill-focus` is solid `#0a7068` (5.57:1 on paper, 5.95:1 on white) (§2.2). |
| 9 | minor | Accepted. Light `--quote-edge` is `#0a7068`, so the quote is solid teal-ink at 5.57:1 in light. The "decorative, exempt" sentence is deleted (§2.2, §7). |
| 10 | minor | Accepted. The final grep now has an exact expected-hit allow-list (§6 step 23). |
| 11 | minor | Accepted. The GeoJsonLoader `key` is **not** changed. Only `styleCallback` branches on the theme (§4.11). |
| 12 | minor | Accepted. The exact Audio ternary string is given (§4.4). |
| 13 | minor | Accepted. The "Run live" ring is the literal `rgba(137,211,206,0.40)` in both themes. Token `--accent-ring` is deleted (§4.8). |
| 14 | minor | Accepted. The toggle moves to the **fixed bottom-left cluster next to the Audio chip**, which is visible at every scroll position and only exists on `/` (§5). It no longer goes in Navbar. |
| 15 | minor | Mostly accepted. New `--accent-fill`/`--on-accent-fill` tokens: light uses brand `#89d3ce` with ink `#0e1a1c` (10.37:1) on every solid fill. The Galaxy teal ring uses `#3fa9a1` rather than raw `#89d3ce` (reason in §9) (§0, §2.2, §4.2, §4.10, §4.11). |
| 16 | minor | Accepted. Light `--panel-bg` is `#e9f0ef` (Sunken) with `light:shadow-none`. Light `--card-bg-hover` is `#ffffff`, and hover gives a teal border instead of a darker fill (§2.2, §4.9). |
| 17a | minor | Added `--color-overlay-hover` to `@theme inline` (§2.3). |
| 17b/c | minor | Full stacked-icon markup and complete scoped icon CSS for both states (§2.3, §5). |
| 17d | minor | The toggle does **no analytics** (§3.4). |
| 17e | minor | The Galaxy build effect takes its initial colours from `galaxyColors(getTheme(), primaryColor)`. `primaryColor` only overrides the dark teal (§4.2). |
| 18 | minor | The `display: revert` helpers are removed. The helpers now only ever **hide**, so an element's own display utility is never overridden (§2.3). |
| 19 | minor | One `readStored()` validator is used by both the inline script and the store (§3.1, §3.2). |

---

## 0. Design concept (read first)

**Dark** = unchanged: near-black `#080808/#0a0a0a`, brand teal `#89d3ce` as text *and* fill, white-alpha overlays.

**Light** ("Morning tide"): a cool, faintly teal-tinted paper with real white cards and ink text.

The brand teal `#89d3ce` only reaches 1.6:1 on light backgrounds, so it can't be used for **text or thin lines**. It is still fine as a **fill under ink** (ink on brand teal is 10.37:1). In light mode the teal therefore splits into three roles:

| Role | Light value | Contrast | Used for |
|---|---|---|---|
| **Teal ink** (`--accent`) | `#0a7068` | 5.57:1 on paper, 5.95:1 on white | headings, labels, links, author names, 2px input borders, focus rings |
| **Brand fill** (`--accent-fill`, with `--on-accent-fill` ink) | `#89d3ce` + `#0e1a1c` | ink on it 10.37:1 | every solid button/disc: Contacts submit, email/phone discs, 11 social discs, toast, coffee button |
| **Teal tint** (`--brand` / chips) | `#89d3ce` at 22% | decorative | chip/tag backgrounds, selection |

Because of this split, brand teal is the first thing people see in the Contacts and Coffee areas and in the chips, instead of only surviving as a tint.

The palette:

| Name | Hex | Notes |
|---|---|---|
| Paper (page bg) | `#f5f8f7` | cool off-white, slight teal |
| Card | `#ffffff` | cards, inputs |
| Sunken | `#e9f0ef` | media wells, Recommendations panel |
| Ink (strong text) | `#0e1a1c` | 16.61:1 on paper |
| Body text | `#2b3a3d` | 11.07:1 on paper, 11.83:1 on white |
| Muted text | `#4a5a5d` | 6.75:1 on paper, 7.21:1 on white, 6.24:1 on Sunken |
| Subtle text | `#5b6a6d` | 5.27:1 on paper, 5.63:1 on white |
| Teal ink | `#0a7068` | 5.57:1 on paper, 5.95:1 on white; hover `#085c56` |
| Brand fill | `#89d3ce` | ink label 10.37:1; busy `#bfe6e3` ink label 13.22:1 |
| Chip text | `#09625b` | 6.43:1 on chip over white, 6.11:1 over paper, 5.63:1 over the Exp/Edu hover wash |
| Amber ink (Monkeytype) | `#9a5800` | 5.57:1 on white, 5.14:1 on a stat tile |
| Danger | `#b42318` | 6.57:1 on white |

All text pairs pass WCAG AA (≥4.5:1), and every focus indicator and input border passes 3:1. Every value was computed with the WCAG relative-luminance formula after alpha compositing over the real underlying surface.

---

## 1. Inventory of hard-coded colours (home page)

Grouped by file, with line numbers as of 2026-11-27. "→" names the token that replaces it (tokens are defined in §2).

### Global
- `src/app/globals.css:5-13` `:root` has `--background:#080808`, `--foreground:#ededed`, `--glow-color:77,219,209`, `--glow-opacity:0.12`.
- `globals.css:65-74`: `@media (prefers-color-scheme: dark)` sets `--background:#0a0a0a`. **Keep it as-is.** Today dark-OS users get `#0a0a0a` and light-OS users get `#080808`, and dark must stay identical. (Light-OS visitors who pick dark manually still get `#080808`, exactly as today.)
- `globals.css:58-63`: `@theme inline` maps background/foreground. Extend it (§2.3).
- `globals.css:85`: `.text-link` is `text-slate-200 hover:text-teal-300 focus-visible:text-teal-300`. Tailwind v4 compiles that `hover:` inside `@media (hover: hover)` → `--link`, `--link-hover`, keeping the media wrapper.
- `src/app/MouseVars.tsx:55`: the glow reads `rgba(var(--glow-color), var(--glow-opacity))`. It is already token-driven, so it only needs light values in CSS. **No code change.**
- `src/app/layout.tsx:23`: `<html lang="en">` has no theme attribute or script.
- `src/app/page.tsx` renders `<LandingPage />` + `<Footer />`, so Footer is part of `/`. It is also used by `/sports`.

### Landing / prop plumbing
- `src/app/landing/index.tsx:24-31`: `theme = { primary:"#89d3ce", secondary:"#000000", tertiary:"#ffffff", tertiary80:"rgba(255,255,255,0.80)", primary30:"rgba(137,211,206,0.30)", primary50:"rgba(137,211,206,0.50)" }`.
- `src/components/Education/index.tsx:4-13`: a **second copy** of the theme object (landing renders `<Education />` with no props, so this copy is the one in use).
- `src/components/About/index.tsx:21-25`: default `colors` `{ primary:"#89d3ce", secondary:"#000000", tertiary80:"#e0d9d9" }` (landing passes nothing). About only reads `primary` and `secondary` (the latter only for the unused `--section-bg`). `tertiary80` is never read, so passing `themeColors` doesn't change dark.
- `--section-bg` is set in About:31, Experience:27, Education.tsx:26 and Projects:104, but **nothing on the home page uses `.bg-glow-section`**, so it has no visual effect. Leave it.

### Component-local CSS vars (name-collision audit, finding 1)
Local custom properties set via `style` today are `--accent` (ExperienceCard:22, EducationCard:30, Audio:115), `--hoverBg`, `--title`, `--text`, `--title-hover`, `--section-bg`, `--spotify-progress` and `--strava-orange`. **`--accent` collides with the new global token**: `--accent: var(--accent)` is a cycle, so the property becomes guaranteed-invalid on the element and every descendant, in dark too. Rename the local ones (§3.5). None of the other locals collide with a §2.2 token.

### Navbar — `src/components/Navbar/index.tsx` (also rendered on `/sports`, `/activities`)
- :55 h1 `style={{color:"#89d3ce"}}` → `var(--accent)`
- :61 `text-white` subtitle → `text-ink`
- :74, :84 social buttons: `border-white/15 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-[#89d3ce]` → `border-line-strong bg-chrome text-ink hover:border-[color:var(--line-hover-40)] hover:bg-chrome-hover hover:text-accent`
- :97, :103, :115, :125 `text-white`; :106, :117, :127 `border border-white` (line rule) → `text-ink`, `border-ink`

### Galaxy — `src/components/Galaxy/index.tsx`
- :119 fragment `gl_FragColor = vec4(uColor, 0.6*ttt.r)`: alpha is hard-coded at 0.6
- :126 `primaryColor = "#89d3ce"`
- :215-217 particle colours `#f7b373`, `#88b3ce`, `primaryColor`
- :145 `setClearColor(0x000000, 0)`: transparent clear, fine for both themes
- :284 scroll arrow `fill: "white"` → `var(--icon-fg)`
- :289 `fixed left-[3%] bottom-[4%] z-[110]` wrapper around `<Audio />`. **The toggle goes here** (§5).
- :297 container `background: var(--background)`: fine as-is
- :269 effect depends on `[primaryColor]`. A theme change must **not** rebuild the scene (§4.2).

### Audio toggle — `src/components/Audio/index.tsx` (rendered inside Galaxy)
- :54-56 `accent "#89d3ce"`, `idleStroke "rgba(255,255,255,0.55)"`
- :109 `bg-[rgba(0,0,0,0.25)]`; :110 `border-white/10 hover:border-[color:var(--accent)]`
- :112 playing glow `rgba(137,211,206,0.35/0.45)`
- :115 `style={{ ["--accent"]: accent }}`: **local `--accent`, rename to `--audio-accent`**
- :131 `stroke={...}`. **An SVG presentation attribute can't take `var()`**, so move it into `style`.
- :139-140 drop-shadows `rgba(137,211,206,0.55)` / `rgba(255,255,255,0.25)`
- :149 `text-[color:var(--accent)]` / `text-white/70 group-hover:text-white/90`

### About — `src/components/About/index.tsx`
- :22 default primary `#89d3ce`; :45 `text-gray-400` body; `.text-link` spans (:47, :50, :57, :65, :69)
- :83-88 portrait `/about2.png` (RGBA cut-out, transparent background)

### Experience — `src/components/Experience/ExperienceCard.tsx`
- :22 **local `["--accent"]: colors.primary`. It becomes a cycle once `colors.primary` is `var(--accent)`, so rename it to `--card-accent`.** It is consumed by `group-hover:text-[color:var(--accent)]` at :52, :56, :61, :71.
- :35 `hover:bg-[rgba(72,106,127,0.35)]`; :36 `hover:border-white/10`
- :42 date `text-gray-400`
- :97-99 chip `backgroundColor rgba(12,214,204,0.06)`, `color colors.primary`, `boxShadow inset 0 0 0 1px rgba(12,214,204,0.22)`
- :23-25 `--hoverBg/--title/--text` come from props. They don't collide with any token and keep working once the props are vars.

### Education — `src/components/Education/components/EducationCard.tsx`
- :30 **local `["--accent"]`, same cycle, rename to `--card-accent`.** It is consumed at :62, :66, :72, :82.
- :46 `hover:bg-[color:var(--hoverBg)]` (= primary30). **This differs from Experience's hover colour today. Preserve that in dark.**
- :47 `hover:border-white/10`; :52 `text-gray-400`; :112-114 the same chip literals as Experience

### Skills — `src/components/Skills/index.tsx`
- :127 h2 `color:"#89d3ce"`
- :158 pill `border-white/10`; :160 `hover:border-cyan-400/60`; :161 `focus-visible:ring-cyan-500/40`
- Pill and list text inherits body `--foreground`
- :245 header icons `dev.svg`, `tools.svg`, `network.svg` are **white-filled SVGs** (`fill="#ffffff"`). `aws.svg` is dark (`#252f3e`) plus orange.
- :256 `border-white/20` (adobe variant, unused today)
- AWS service icons (`/svg/skills/aws/*`) are gradient tiles with white glyphs and work on both themes. Dev logos are brand-coloured and fine.
- ⚠ Pre-existing bug, out of scope: :184 requests `/svg/skills/dev/aws.svg` but the file is `AWS.svg`. It works on macOS but will 404 on case-sensitive hosts (Vercel/Linux). Fix the casing while you're in the file.

### Projects — `src/components/Projects/index.tsx`
- :110 h1 `colors.primary`; :206 description `colors.tertiary80`
- :220 GitHub button `ring-white/10 hover:ring-white/20`, :223 `color: colors.tertiary`
- :235-239 tag pill `ring-1` + `color rgb(182 233 228)`, `background rgba(20,184,166,0.12)`, `borderColor rgba(45,212,191,0.2)`. Note: `borderColor` has no effect because `ring-1` draws a box-shadow in **currentColor** (Tailwind v4 default). So the visible ring today is `rgb(182 233 228)`.
- :270 article `ring-1 ring-white/5`: **inert today**. The inline `boxShadow` at :273 overrides Tailwind's composite `box-shadow`, so this ring has never rendered. :273 `boxShadow 0 8px 28px -14px ${primary30}`; :274 `--title:"#ffffff"`
- :284 soft wash `rgba(20,184,166,0.055)` + `rgba(59,130,246,0.035)`
- :311 hover ring `0 0 0 1px ${primary30} inset` (inline box-shadow overrides the `ring-1` class)
- :359 media box `bg-white/5 ring-white/10`
- :375, :382 "Open full" / "Stop" pills `bg-black/70 text-white ring-white/20 hover:bg-black/90`
- :406 no-image fallback `rgba(137,211,206,0.18)`, `#0b1416`, `#121a1c`
- :414 run overlay `bg-black/0 hover:bg-black/25`
- :418-419 "Run live" pill `bg-black/70 text-white ring-1`, `borderColor: accent` (inert), `boxShadow 0 0 0 1px ${accent}66`. ⚠ **This is hex-alpha string concatenation and it breaks if `accent` becomes `var(...)`.** Must be changed (§3.5).

### Recommendations
- `Recommendation/index.tsx:43` panel `border-white/10 bg-black/30 shadow-xl backdrop-blur`; :46 h2 inherits foreground (`#ededed`; **leave it**); :47 `text-white/60`; :60 link `border-white/20 text-slate-100 hover:border-white hover:bg-white/10 focus-visible:outline-[#89d3ce]`
- `RecommendationCard.tsx:9` `cardClassName` `border-white/10 bg-white/[0.04] shadow-lg hover:bg-white/[0.06]` (also used by ToptalCard); :37 avatar `ring-white/10`; :42 `text-[#89d3ce]`; :44 `text-white/60`; :46 `text-white/40`; :50 `text-slate-300`; :58 `text-[#89d3ce]` + `focus-visible:outline-[#89d3ce]`
- `ToptalCard.tsx:11` `text-[#89d3ce]`; :12 `text-white/60`; :13 `text-white/40`; :16 `text-slate-300`
- `TopTalentBadge.tsx`: Toptal brand blues/white. **Leave unchanged in both themes** (it's a brand badge).

### Monkeytype — `src/components/Monkeytype/MonkeytypeSummary.tsx`
- :19 `accent "#ffbe0b"` (used :84, :98, :144)
- :78 `border-white/10 bg-[#0c0f17]/90`; :87 `text-white`; :88 `text-slate-400`; :97 `hover:bg-white/[0.08]`
- :124 `text-red-300`; :142 `border-white/5 bg-white/5`; :143 `text-slate-400`; :144 `text-white`

### Buy me a coffee — `src/components/Support/BuyMeCoffee.tsx`
- :58 `border-white/10 bg-[#0f1320]/85`; :60-62 shadow `primary30 ?? rgba(137,211,206,0.35)`
- :68 `backgroundColor: \`${accent}1f\`` ⚠ **hex-alpha concatenation, breaks with `var()`**
- :80 `text-white`; :87-88 `text-slate-300` + `color: tertiary80 ?? "#d1d5db"`
- :94-98 commented-out contribution block (leave as is)
- :108 `rgba(137,211,206,0.55)` loading fill; :107 normal fill `accent`; :109 `color: colors.secondary`; :111 button shadow `primary30`; :119 `border-white/5 bg-white/5 text-slate-200`

### Contacts — `src/components/Contacts/index.tsx`
- :50 `SocialIcon` applies `bgColor`/`fgColor` inline
- :134-135 toast `primary`/`secondary`
- :147 analytics tab `border-white/10 bg-white/5 text-white shadow-lg hover:border-white/30 hover:bg-white/10` (colour overridden by `primary`)
- :167 `text-gray-400`
- :171 quote box `rounded-2xl bg-white/5 ... text-white shadow-lg backdrop-blur`. The fill and colour are overridden inline, but **`shadow-lg` still paints outside the box. It's invisible on dark, and on paper it becomes a ghost rectangle** (finding 5).
- :172-177 quote: gradient `rgba(137,211,206,0.15) → primary → rgba(137,211,206,0.15)`, clipped to text
- :180 `text-slate-400`
- :193/:215/:237 labels `primary`; :204-206, :226-228, :249-251 inputs `backgroundColor: secondary`, `color: tertiary`, `border 2px primary`
- :262-263 submit `primary`/`secondary`; :303, :319 icon discs `primary`/`secondary`; :309, :325 `tertiary`
- :335-367 `SocialIcon bgColor=primary fgColor=secondary`

### Map — `src/components/Contacts/map.tsx` + `src/lib/cartoTiles.ts`
- `map.tsx:8` `cartoTiles("dark_all")` at module scope
- `map.tsx:39-40` GeoJSON style `rgba(0,160,175,0.73)`, `#ffffffcb`, `rgba(137,211,206,0.5)`, `#0998c353`
- `map.tsx:45` label `bg-black/60 text-white`
- `cartoTiles.ts:4` type `"dark_all" | "dark_nolabels"`

### Cursor / Footer (both global or shared)
- `CustomCursor/index.tsx:117` dot `bg-[var(--foreground)]`; :129 ring `border-white/20`
- `Layouts/Footer/index.tsx:11` `text-gray-400`; :17 `.text-link`; `coffee.svg` is full-colour (fine in both themes)

### Image pairs
- `public/svg/experience/expImgWhite.svg` (stroke `#EAEAEA`) / `expImgBlack.svg` (`#212121`), and `public/svg/education/eduImgWhite.svg` / `eduImgBlack.svg`. **No component currently renders them** (Experience:33 is commented out and Education's left column is empty). See §4.14 for how to swap them if they're re-enabled.

---

## 2. Token system

### 2.1 Mechanism (decision)

1. **Two attributes on `<html>`:**
   - `data-theme="dark" | "light"`: the visitor's preference (valid stored choice, else OS, else dark).
   - `data-theme-scope="home"`: present **only** while the home page is mounted.

   Light tokens apply only when **both** are set: `:root[data-theme="light"][data-theme-scope="home"]`. That's what keeps `/music`, `/sports`, `/activities`, `/analytics` and `/blog` dark (and keeps the math journal unaffected) without touching their code, even though they share Navbar, Footer, the cursor and `body`. The `light:` Tailwind variant uses the same compound selector, so a `light:` class can never fire on another route.
2. **A blocking inline script** in `<head>` (in `layout.tsx`) sets both attributes before first paint. It's tiny and synchronous, so the wrong theme never flashes.
3. **`ThemeScope` client component** mounted in `landing/index.tsx` adds and removes `data-theme-scope` in a **layout effect** (before paint) on mount and unmount. This handles client-side navigations, which the inline script doesn't see.
4. **CSS custom properties** hold every colour. Dark values live on `:root` (default). Light values override under the scoped selector.
5. **Tailwind v4**: expose the tokens as theme colours via `@theme inline` (gives utilities like `bg-card`, `text-muted`, `border-line`). Add a `light:` custom variant for the few things a token can't do (removing a shadow, icon filters, light-only blur, light-only hover border). None of the new utility names (`text-ink`, `text-body`, `text-muted`, `text-meta`, `text-accent`, `bg-chrome`, `bg-card`, `bg-overlay`, `border-line*`…) is used anywhere in `src` today (grep-verified), so adding them changes nothing that exists.
6. **The `colors` prop keeps working**: its values become `var(--token)` strings, so every `style={{ color: colors.primary }}` keeps working with no signature changes. The exceptions are the two hex-alpha concatenations and the local `--accent` collisions (§3.5).
7. **JS consumers** (three.js Galaxy, pigeon-maps provider and GeoJSON styles) read the theme from a tiny store (`src/lib/theme.ts`) with `useSyncExternalStore` and react to changes live.
8. **First-visit policy (owner decision):** a valid stored choice (`'light'` or `'dark'`) wins. Otherwise use `prefers-color-scheme: light` → light. Anything else (dark OS, `no-preference`, no `matchMedia`) → dark. **Live OS listener: kept.** While no valid choice is stored, flipping the OS theme while the page is open follows it immediately. The first toggle click stores a choice and ends OS-following for good. Reason: a visitor who hasn't chosen has delegated the decision to the OS, so following the OS at load but not live would be inconsistent (e.g. macOS "Auto" switching at sunset).

Don't set `color-scheme` in dark mode. It isn't set today, and adding it would subtly change native form-control rendering. In light mode set `color-scheme: light` (it's the browser default anyway).

### 2.2 Token table (exact values)

Dark values reproduce today's literals exactly. Tailwind palette colours are written as their v4.1.13 oklch values, because Tailwind v4 only emits palette CSS variables that are used, so referencing `var(--color-gray-400)` isn't safe.

**Base & text**

| Token | Dark (= today) | Light | Replaces |
|---|---|---|---|
| `--background` | `#080808` (+ existing `#0a0a0a` dark-OS media rule) | `#f5f8f7` | body bg, Galaxy container |
| `--foreground` | `#ededed` | `#0e1a1c` | body text, cursor dot, Skills text, Recommendations h2 (inherited) |
| `--text-strong` | `#ffffff` | `#0e1a1c` | `text-white`, `tertiary`, project `--title` |
| `--text-80` | `rgba(255,255,255,0.80)` | `#2b3a3d` | `tertiary80` |
| `--text-90` | `rgba(255,255,255,0.90)` | `#0e1a1c` | Audio label hover, toggle icon hover |
| `--text-70` | `rgba(255,255,255,0.70)` | `#4a5a5d` | Audio label, toggle icon |
| `--text-body` | `oklch(86.9% 0.022 252.894)` (slate-300) | `#2b3a3d` | `text-slate-300` |
| `--text-muted` | `oklch(70.7% 0.022 261.325)` (gray-400) | `#4a5a5d` | `text-gray-400` |
| `--text-meta` | `oklch(70.4% 0.04 256.788)` (slate-400) | `#4a5a5d` | `text-slate-400` |
| `--text-60` | `rgba(255,255,255,0.60)` | `#4a5a5d` | `text-white/60` |
| `--text-40` | `rgba(255,255,255,0.40)` | `#5b6a6d` | `text-white/40` |
| `--text-btn` | `oklch(96.8% 0.007 247.896)` (slate-100) | `#0e1a1c` | Rec link `text-slate-100` |
| `--text-note` | `oklch(92.9% 0.013 255.508)` (slate-200) | `#2b3a3d` | coffee message `text-slate-200` |
| `--link` | `oklch(92.9% 0.013 255.508)` (slate-200) | `#0e1a1c` | `.text-link` |
| `--link-hover` | `oklch(85.5% 0.138 181.071)` (teal-300) | `#0a7068` | `.text-link:hover/focus` |
| `--icon-fg` | `#ffffff` | `#0e1a1c` | Galaxy scroll arrow |
| `--danger` | `oklch(80.8% 0.114 19.571)` (red-300) | `#b42318` | Monkeytype error |

**Accent**

| Token | Dark | Light | Notes |
|---|---|---|---|
| `--brand` | `#89d3ce` | `#89d3ce` | decorative tint source |
| `--accent` | `#89d3ce` | `#0a7068` | = `colors.primary`; **text, borders, rings only** |
| `--accent-hover` | `#89d3ce` | `#085c56` | light-only darkening |
| `--on-accent` | `#000000` | `#ffffff` | = `colors.secondary`. After this pass nothing paints it on a fill (all fills move to `--accent-fill`). The light value is kept as the safe pair for `--accent` (5.95:1) in case a site is missed. |
| `--accent-fill` | `#89d3ce` | `#89d3ce` | **new**: solid fills (submit, discs, social icons, toast, coffee button) |
| `--on-accent-fill` | `#000000` | `#0e1a1c` | **new**: label/glyph on `--accent-fill` (dark 12.27:1, light 10.37:1) |
| `--accent-fill-busy` | `rgba(137,211,206,0.55)` | `#bfe6e3` | **replaces `--accent-busy`**: coffee button while loading (dark black on it 4.60:1 = today; light ink on it 13.22:1) |
| `--accent-soft` | `rgba(137,211,206,0.122)` | `rgba(10,112,104,0.10)` | coffee icon tile (`#89d3ce1f`); teal-ink icon on it 5.16:1 |
| `--accent-30` | `rgba(137,211,206,0.30)` | `rgba(10,112,104,0.14)` | = `colors.primary30` |
| `--accent-50` | `rgba(137,211,206,0.50)` | `rgba(10,112,104,0.30)` | = `colors.primary50` |
| `--focus-ring` | `#89d3ce` | `#0a7068` | `focus-visible:outline-[#89d3ce]` (5.57:1 on paper) |
| `--quote-edge` | `rgba(137,211,206,0.15)` | `#0a7068` | Contacts quote gradient ends. Light = solid teal-ink, so the fade is dropped in light (5.57:1 on every word) |

(`--accent-ring` from the previous draft is **deleted**; see §4.8.)

**Surfaces**

| Token | Dark | Light | Replaces |
|---|---|---|---|
| `--overlay` | `rgba(255,255,255,0.05)` | `rgba(14,26,28,0.04)` | `bg-white/5` on nested tiles (Monkeytype stats, coffee message) |
| `--overlay-hover` | `rgba(255,255,255,0.08)` | `rgba(14,26,28,0.06)` | `hover:bg-white/[0.08]` |
| `--chrome-bg` | `rgba(255,255,255,0.05)` | `rgba(255,255,255,0.75)` | floating chrome: navbar icons, analytics tab |
| `--chrome-bg-hover` | `rgba(255,255,255,0.10)` | `#ffffff` | their hover |
| `--chrome-bg-dim` | `rgba(0,0,0,0.25)` | `rgba(255,255,255,0.75)` | Audio chip and theme toggle bg |
| `--panel-bg` | `rgba(0,0,0,0.30)` | `#e9f0ef` | Recommendations outer panel (Sunken well) |
| `--card-bg` | `rgba(255,255,255,0.04)` | `#ffffff` | Recommendation/Toptal cards (white vs panel 1.16:1, plus border and shadow) |
| `--card-bg-hover` | `rgba(255,255,255,0.06)` | `#ffffff` | their hover (light hover = border change, not fill) |
| `--raised-mt` | `rgba(12,15,23,0.90)` | `rgba(255,255,255,0.92)` | Monkeytype card |
| `--raised-coffee` | `rgba(15,19,32,0.85)` | `rgba(255,255,255,0.92)` | Coffee card |
| `--project-bg` | `transparent` | `#ffffff` | Project card article |
| `--media-bg` | `rgba(255,255,255,0.05)` | `#e9f0ef` | Project media well |
| `--input-bg` | `#000000` | `#ffffff` | Contacts inputs |
| `--row-hover-exp` | `rgba(72,106,127,0.35)` | `rgba(10,112,104,0.07)` | ExperienceCard hover |
| `--row-hover-edu` | `rgba(137,211,206,0.30)` | `rgba(10,112,104,0.07)` | EducationCard hover |

**Borders** (light uses ink alpha, `#0e1a1c` = 14,26,28)

| Token | Dark | Light | Replaces |
|---|---|---|---|
| `--line-subtle` | `rgba(255,255,255,0.05)` | `rgba(14,26,28,0.07)` | `/5` borders & rings |
| `--line` | `rgba(255,255,255,0.10)` | `rgba(14,26,28,0.10)` | `/10` |
| `--line-strong` | `rgba(255,255,255,0.15)` | `rgba(14,26,28,0.14)` | `/15` |
| `--line-stronger` | `rgba(255,255,255,0.20)` | `rgba(14,26,28,0.18)` | `/20` |
| `--line-hover-30` | `rgba(255,255,255,0.30)` | `rgba(14,26,28,0.24)` | `hover:border-white/30` |
| `--line-hover-40` | `rgba(255,255,255,0.40)` | `rgba(10,112,104,0.45)` | `hover:border-white/40` (teal in light); also light card hover border |
| `--line-max` | `#ffffff` | `#0a7068` | `hover:border-white` |
| `--pill-hover-line` | `color-mix(in oklab, oklch(78.9% 0.154 211.53) 60%, transparent)` (cyan-400/60) | `rgba(10,112,104,0.55)` | Skills pill hover |
| `--pill-focus` | `color-mix(in oklab, oklch(71.5% 0.143 215.221) 40%, transparent)` (cyan-500/40) | `#0a7068` | Skills pill focus ring (light 5.57:1 vs paper, 5.95:1 vs white pill) |

**Chips / tags**

| Token | Dark | Light |
|---|---|---|
| `--chip-bg` (Exp/Edu) | `rgba(12,214,204,0.06)` | `rgba(137,211,206,0.22)` |
| `--chip-ring` | `rgba(12,214,204,0.22)` | `rgba(10,112,104,0.22)` |
| `--chip-text` | `#89d3ce` | `#09625b` (≥5.63:1 on every underlying surface) |
| `--tag-bg` (Projects) | `rgba(20,184,166,0.12)` | `rgba(137,211,206,0.22)` |
| `--tag-text` | `rgb(182 233 228)` | `#09625b` |
| `--tag-ring` | `rgb(182 233 228)` (today's currentColor ring) | `rgba(10,112,104,0.22)` |

**Shadows, washes, effects**

| Token | Dark | Light |
|---|---|---|
| `--shadow-card` (project) | `0 8px 28px -14px rgba(137,211,206,0.30)` | `0 0 0 1px rgba(14,26,28,0.07), 0 1px 2px rgba(14,26,28,0.05), 0 10px 28px -16px rgba(14,26,28,0.22)` (first layer = the card edge) |
| `--card-ring-hover` (project inset) | `rgba(137,211,206,0.30)` | `rgba(10,112,104,0.35)` |
| `--wash-a` | `rgba(20,184,166,0.055)` | `rgba(13,148,136,0.06)` |
| `--wash-b` | `rgba(59,130,246,0.035)` | `rgba(59,130,246,0.03)` |
| `--media-fallback` | `radial-gradient(circle at 30% 20%, rgba(137,211,206,0.18), transparent 60%), linear-gradient(135deg, #0b1416, #121a1c)` | `radial-gradient(circle at 30% 20%, rgba(10,112,104,0.16), transparent 60%), linear-gradient(135deg, #e6efee, #d9e6e4)` |
| `--glow-color` | `77, 219, 209` | `10, 112, 104` |
| `--glow-opacity` | `0.12` | `0.06` |
| `--cursor-dot` | `#ededed` | `#0e1a1c` |
| `--cursor-ring` | `rgba(255,255,255,0.20)` | `rgba(14,26,28,0.35)` |
| `--audio-idle` | `rgba(255,255,255,0.55)` | `rgba(14,26,28,0.55)` |
| `--audio-idle-glow` | `drop-shadow(0 0 2px rgba(255,255,255,0.25))` | `none` |
| `--audio-active` | `#89d3ce` | `#0a7068` |
| `--audio-active-glow` | `drop-shadow(0 0 4px rgba(137,211,206,0.55))` | `drop-shadow(0 0 3px rgba(10,112,104,0.35))` |
| `--mt-accent` | `#ffbe0b` | `#9a5800` |
| `--map-label-bg` | `rgba(0,0,0,0.60)` | `rgba(255,255,255,0.88)` |
| `--map-label-fg` | `#ffffff` | `#0e1a1c` |
| `--portrait-shadow` | `none` | `drop-shadow(0 18px 24px rgba(14,26,28,0.18))` |
| `--selection-bg` | (unset; browser default) | `rgba(137,211,206,0.55)` |

### 2.3 `globals.css` shape (exact)

```css
@import "tailwindcss";

@custom-variant light (&:where([data-theme="light"][data-theme-scope="home"] *));

:root {
  --background: #080808;
  --foreground: #ededed;
  /* ...keep --mouse-x/y, --glow-size... */
  --glow-color: 77, 219, 209;
  --glow-opacity: 0.12;
  /* + every DARK value from §2.2 */
}

/* existing @media (prefers-color-scheme: dark) { :root { --background:#0a0a0a } } stays untouched */

:root[data-theme="light"][data-theme-scope="home"] {
  color-scheme: light;
  --background: #f5f8f7;
  --foreground: #0e1a1c;
  /* + every LIGHT value from §2.2 */
}
:root[data-theme="light"][data-theme-scope="home"] ::selection {
  background: var(--selection-bg);
  color: #0e1a1c;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-ink: var(--text-strong);
  --color-body: var(--text-body);
  --color-muted: var(--text-muted);
  --color-meta: var(--text-meta);
  --color-accent: var(--accent);
  --color-on-accent: var(--on-accent);
  --color-overlay: var(--overlay);
  --color-overlay-hover: var(--overlay-hover);
  --color-chrome: var(--chrome-bg);
  --color-chrome-hover: var(--chrome-bg-hover);
  --color-card: var(--card-bg);
  --color-card-hover: var(--card-bg-hover);
  --color-line-subtle: var(--line-subtle);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-line-stronger: var(--line-stronger);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@layer components {
  .text-link {
    @apply font-medium;
    color: var(--link);
  }
  /* same gating as Tailwind v4's hover: variant, so touch taps never leave a sticky colour */
  @media (hover: hover) {
    .text-link:hover { color: var(--link-hover); }
  }
  .text-link:focus-visible { color: var(--link-hover); }
}

/* Show/hide helpers. They only ever HIDE, so an element's own display utility (flex, inline-flex...) is kept. */
:root:not([data-theme="light"][data-theme-scope="home"]) .theme-light-only { display: none; }
:root[data-theme="light"][data-theme-scope="home"] .theme-dark-only { display: none; }

/* Theme toggle icon swap (scoped exactly like the tokens) */
.tt-sun, .tt-moon {
  transition: opacity 250ms ease, transform 350ms cubic-bezier(0.77, 0, 0.18, 1);
}
.tt-sun  { opacity: 1; transform: none; }
.tt-moon { opacity: 0; transform: rotate(90deg) scale(0.6); }
:root[data-theme="light"][data-theme-scope="home"] .tt-sun  { opacity: 0; transform: rotate(-90deg) scale(0.6); }
:root[data-theme="light"][data-theme-scope="home"] .tt-moon { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .tt-sun, .tt-moon { transition: none; }
}

/* View-transition reveal: see §3.4 */
```

Specificity: `:root[data-theme][data-theme-scope]` is (0,3,0), which beats both `:root` (0,1,0) and the `prefers-color-scheme` media `:root`. No `!important` needed. The `:not()` with a compound argument is Selectors Level 4 (Chrome 88+, Safari 9+, Firefox 84+).

Usage rules for the developer:
- Use the theme utilities (`text-ink`, `text-muted`, `bg-card`, `border-line`, `ring-line-subtle`…) where they exist.
- Otherwise use arbitrary values (`bg-[var(--raised-mt)]`, `text-[color:var(--text-60)]`) or inline `style={{ ... 'var(--x)' }}`.
- Don't use opacity modifiers on tokens (`bg-ink/5`), because the dark values must stay the exact rgba literals.
- **Anything that must differ only in light and has no dark equivalent goes behind `light:`.** Never add a class "harmless in dark".

---

## 3. Shared infrastructure (new code)

### 3.1 Inline no-flash script — `src/app/layout.tsx`

```tsx
const themeScript = `(function(){try{
var d=document.documentElement,s=null;
try{s=localStorage.getItem('theme')}catch(e){}
if(s!=='light'&&s!=='dark')s=null;
var t=s||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
d.setAttribute('data-theme',t);
var h=location.hostname;
if(location.pathname==='/'&&h!=='math.ashifdesigns.com'&&h!=='math.localhost'){d.setAttribute('data-theme-scope','home')}
}catch(e){}})();`;

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: themeScript }} />
  </head>
  <body ...>
```

- `suppressHydrationWarning` on `<html>` is required because the attributes differ from the server HTML.
- **The math-host check matters.** `middleware.ts` rewrites `math.ashifdesigns.com/` to `/blog` while `location.pathname` stays `/`. Without the check the journal would get the home scope.
- Resolution order: a valid stored value wins; then an OS light preference gives `light`; a dark OS, `no-preference`, a missing `matchMedia` or any exception give `dark`. Any stored value other than `light`/`dark` is treated as unset, and `readStored()` in §3.2 uses the same rule.

### 3.2 Theme store — new `src/lib/theme.ts`

```ts
"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "theme";
const EVT = "themechange";
const MQ = "(prefers-color-scheme: light)";

/** Same validation as the inline script: only 'light' | 'dark' count as a choice. */
function readStored(): Theme | null {
  try {
    const s = localStorage.getItem(KEY);
    return s === "light" || s === "dark" ? s : null;
  } catch { return null; }
}

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(KEY, t); } catch {}   // blocked storage: session-only, no error
  window.dispatchEvent(new Event(EVT));
}
export function subscribe(cb: () => void) {
  const mq = window.matchMedia(MQ);
  const onOs = () => {                       // follow the OS live only while no valid choice is stored
    if (readStored() === null) {
      document.documentElement.dataset.theme = mq.matches ? "light" : "dark";
      cb();
    }
  };
  const onStorage = (e: StorageEvent) => {   // cross-tab sync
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
```
The server snapshot is `"dark"`, so React re-renders once after hydration if light. That's correct, with no mismatch error. The forced re-render happens in the same task, so a light first load never paints dark particles. If `localStorage` is blocked, `setTheme` still switches for the session, and OS-following keeps working because `readStored()` returns `null`. That means a later OS flip can override a session-only choice, which is acceptable for blocked-storage browsers.

### 3.3 Scope guard — new `src/components/Theme/ThemeScope.tsx`

```tsx
"use client";
import { useLayoutEffect } from "react";
export default function ThemeScope() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.dataset.themeScope = "home";
    return () => { delete d.dataset.themeScope; };
  }, []);
  return null;
}
```
Render `<ThemeScope />` first inside `landing/index.tsx` (a server component can render this client component). On a full load the inline script has already set the attribute, so this is a no-op. On a client navigation into `/`, the attribute is set in the commit phase, **before paint**, so there's no dark frame. On a client navigation away, the cleanup runs during the commit that removes the page, also before paint, so `/sports` never flashes light. React 19 does not warn about `useLayoutEffect` during SSR.

### 3.4 Toggle — new `src/components/Theme/ThemeToggle.tsx`

See §5 for the visuals. Logic:
```tsx
"use client";
import { FiMoon, FiSun } from "react-icons/fi";
import { setTheme, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "light" ? "dark" : "light";
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const apply = () => setTheme(next);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
    document.startViewTransition(apply);
  };
  return (/* markup in §5 */);
}
```
**No analytics.** The toggle doesn't call `track()` and makes no network request.

CSS (append to globals):
```css
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
::view-transition-new(root) { animation: theme-reveal 450ms cubic-bezier(0.77,0,0.18,1); }
@keyframes theme-reveal { from { clip-path: circle(0 at var(--vt-x) var(--vt-y)); } to { clip-path: circle(150vmax at var(--vt-x) var(--vt-y)); } }
```
The new theme spreads out as a circle from the toggle, using the same easing as `.organic-map`. Browsers without View Transitions, or with reduced motion, switch instantly. These rules only act while a view transition is running, so they never affect dark rendering at rest. Don't add global `transition: background-color` rules, because they'd fight the existing hover transitions.

### 3.5 Prop plumbing — new `src/lib/themeColors.ts`, `landing/index.tsx`, `Education/index.tsx`

```ts
export const themeColors = {
  primary: "var(--accent)",
  secondary: "var(--on-accent)",
  tertiary: "var(--text-strong)",
  tertiary80: "var(--text-80)",
  primary30: "var(--accent-30)",
  primary50: "var(--accent-50)",
} as const;
```
Import it in `landing/index.tsx` (delete the local `theme`) and in `Education/index.tsx` (spread it and keep `type: "dark" as const` if TS needs it: `{ ...themeColors, type: "dark" as const }`). Pass `colors={themeColors}` to `<About />` too.

**Local-var collision fixes (finding 1, mandatory, do these in the same commit as `themeColors`):**
1. `ExperienceCard.tsx:22`: `["--accent"]` → `["--card-accent"]`. Then replace `group-hover:text-[color:var(--accent)]` with `group-hover:text-[color:var(--card-accent)]` at :52, :56, :61, :71.
2. `EducationCard.tsx:30`: same rename. Update :62, :66, :72, :82.
3. `Audio/index.tsx:115`: `["--accent"]` → `["--audio-accent"]`. Update :110 (`hover:border-[color:var(--audio-accent)]`) and :149 (`text-[color:var(--audio-accent)]`).
4. Rule: no component may set a custom property whose name appears in §2.2. Check: `grep -rnE '"--(accent|brand|background|foreground|link|line|overlay|danger|focus-ring)[-"]' src/components` must return nothing.

**String-concat hazards to fix** (the only places where a prop is mixed into a string in a way that breaks with `var()`):
1. `Projects/index.tsx:419` `` `0 0 0 1px ${accent}66` `` → the literal `"0 0 0 1px rgba(137,211,206,0.40)"` (theme-independent; see §4.8).
2. `BuyMeCoffee.tsx:68` `` `${accent}1f` `` → `"var(--accent-soft)"`.
3. `Contacts/index.tsx:173` `` linear-gradient(90deg, rgba(...) 0%, ${colors.primary} 50%, ...) ``. This works with `var()`; just swap the two rgba ends for `var(--quote-edge)`.
4. `Galaxy`: `primaryColor` goes into `new THREE.Color()`, which **can't parse `var()`**. Galaxy uses its own JS palette (§4.2). Don't pass the vars to it.

Grep check after the change: `grep -rn '\${[a-zA-Z.]*}[0-9a-fA-F]\{2\}' src/components` should return nothing.

---

## 4. Per-section treatment (light mode)

### 4.1 Page background, glow, selection
- Paper `#f5f8f7`. The mouse-follow glow becomes a faint teal-ink halo (`10,112,104` @ 0.06). It reads as "light catching the paper" rather than a neon spot.
- Text selection uses the brand teal tint.

### 4.2 Galaxy hero (three.js) — `Galaxy/index.tsx`
- Palette (particles on paper need darker, more saturated colours, otherwise the pastels disappear):

  | Ring | Dark (unchanged) | Light | Light alpha |
  |---|---|---|---|
  | outer warm | `#f7b373` | `#d9822b` (burnt amber) | 0.70 |
  | inner blue | `#88b3ce` | `#3d6f93` (steel blue) | 0.70 |
  | teal | `primaryColor` (`#89d3ce`) | `#3fa9a1` (brand-hue teal, 2.66:1 per particle on paper) | 0.85 |

  Dark alpha is 0.6 for all three rings (= today).
- Shader: add `uniform float uAlpha;` to the fragment shader and use `gl_FragColor = vec4(uColor, uAlpha*ttt.r);`. Add `uAlpha: { value: <alpha> }` to each material's uniforms. In dark the value is 0.6, so dark is bit-identical.
- Code:
  ```ts
  const GALAXY_PALETTE = {
    light: { colors: ["#d9822b", "#3d6f93", "#3fa9a1"], alphas: [0.7, 0.7, 0.85] },
  } as const;
  function galaxyColors(theme: Theme, primaryColor: string) {
    return theme === "light"
      ? { colors: GALAXY_PALETTE.light.colors, alphas: GALAXY_PALETTE.light.alphas }
      : { colors: ["#f7b373", "#88b3ce", primaryColor], alphas: [0.6, 0.6, 0.6] };
  }
  ```
  `primaryColor` only ever overrides the **dark** teal ring.
- Build effect (keep the `[primaryColor]` deps): `const pal = galaxyColors(getTheme(), primaryColor);`. Use `pal.colors[i]` / `pal.alphas[i]` for the `opts` colours and `uAlpha`. Store `materials` in `materialsRef`. Reading `getTheme()` (DOM attribute already set by the inline script) means a light first load never builds dark particles.
- Theme effect (separate): `const theme = useTheme(); useEffect(() => { const pal = galaxyColors(theme, primaryColor); materialsRef.current.forEach((m, i) => { m.uniforms.uColor.value.set(pal.colors[i]); m.uniforms.uAlpha.value = pal.alphas[i]; }); }, [theme, primaryColor]);`. **Don't tear down and rebuild the WebGL context on toggle.** That would re-randomise the particles and stutter.
- Keep normal blending. Don't use additive blending in light, because it washes out to white.
- Scroll arrow (:284): `style={{ fill: "var(--icon-fg)" }}`.
- Toggle slot (:289): see §5.
- Tuning band for the tester: if the core looks blotchy or too faint, the per-ring light alpha may move within 0.6–0.9. Don't change the hues without a new review.

### 4.3 Navbar (sits over the Galaxy; shared with `/sports`, `/activities`)
- Name: `var(--accent)` (light `#0a7068`, 35px medium, 5.57:1).
- Role and side-nav links: `text-ink`. Side-nav rules `border-ink`.
- Social chips (:74, :84): `border border-line-strong bg-chrome p-2 text-ink transition hover:border-[color:var(--line-hover-40)] hover:bg-chrome-hover hover:text-accent light:backdrop-blur-sm`. Light gets frosted white chips. **The blur is `light:` only**, so the dark chips (on `/`, `/sports` and `/activities`) don't blur the particles behind them.
- **No toggle in Navbar** (moved to §5).

### 4.4 Audio chip — `Audio/index.tsx`
- :109 → `bg-[var(--chrome-bg-dim)]`; :110 → `border border-line hover:border-[color:var(--audio-accent)]`.
- :112 → exactly:
  ```ts
  playing
    ? "shadow-[0_0_0_1px_rgba(137,211,206,0.35),0_0_12px_-2px_rgba(137,211,206,0.45)] light:shadow-[0_0_0_1px_rgba(10,112,104,0.35),0_0_12px_-2px_rgba(10,112,104,0.30)]"
    : "shadow-none",
  ```
- :115 → `style={{ ["--audio-accent" as string]: "var(--audio-active)" }}`. Delete the `accent`, `idleStroke` and `activeStroke` consts (:54-56).
- :131 **Move `stroke` into `style`**: remove the `stroke` attribute; `style={{ stroke: playing ? "var(--audio-active)" : "var(--audio-idle)", opacity: playing ? 0.95 : 0.65, transition: "stroke 220ms ease, opacity 300ms ease", filter: playing ? "var(--audio-active-glow)" : "var(--audio-idle-glow)" }}`.
- :149 → `playing ? "text-[color:var(--audio-accent)]" : "text-[color:var(--text-70)] group-hover:text-[color:var(--text-90)]"`.

### 4.5 About
- Heading `var(--accent)`. Body `text-muted` (`#4a5a5d`). The inline `.text-link` highlights become ink `#0e1a1c` (medium weight) with a teal hover. That's the same "brighter than body" relationship as in dark.
- Portrait: `style={{ filter: "var(--portrait-shadow)" }}`, giving a soft ink drop-shadow on paper so the cut-out doesn't float. Tester: check for dark fringe pixels on the PNG edge.

### 4.6 Experience & Education rows
- Apply the `--card-accent` rename first (§3.5).
- Rows stay borderless lists (not cards) in both themes. Hover in light gives a pale teal wash `rgba(10,112,104,0.07)` plus a `--line` border, and the title and company turn `#0a7068` (5.04:1 on the wash).
- Experience :35-36: `hover:bg-[var(--row-hover-exp)] hover:border-line`. Education :46-47: `hover:bg-[var(--row-hover-edu)] hover:border-line`. Stop using `--hoverBg` for the Education bg and delete its `["--hoverBg"]` line (Experience's `--hoverBg` is unused; leave it).
- Dates `text-muted` (6.11:1 on the wash). Title `--title` = `tertiary` → ink. Summary `--text` = `tertiary80` → `#2b3a3d`.
- Chips: `style={{ backgroundColor: "var(--chip-bg)", color: "var(--chip-text)", boxShadow: "inset 0 0 0 1px var(--chip-ring)" }}`. Light gives brand-tint pills with deep teal text.

### 4.7 Skills
- Heading `var(--accent)`. Text inherits `--foreground`.
- Pills (:158-161): `border border-line … hover:border-[color:var(--pill-hover-line)] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--pill-focus)] light:bg-white`. Light pills are white chips on paper, and their focus ring is solid teal-ink.
- Header icons: the white SVGs (`dev`, `tools`, `network`) get `light:brightness-0 light:opacity-80`. That turns them ink-black and keeps their alpha. **Don't apply it to `aws.svg`** (already dark plus orange; fix the path casing to `/svg/skills/dev/AWS.svg`). Add a `mono?: boolean` prop to `Header` and pass it for the three white icons.
- :256 adobe variant `border-white/20` → `border-line-stronger`.
- Dev logos and AWS service tiles: no change (brand colours, built for any background). The React logo `#61DAFB` is pale on paper but it's a logo, which WCAG exempts.

### 4.8 Projects (bento)
- Article (:270-276): `style={{ background: "var(--project-bg)", boxShadow: "var(--shadow-card)", "--title": "var(--text-strong)", "--title-hover": colors.primary }}`. **Leave the `ring-1 ring-white/5` classes untouched.** They are inert: the inline `boxShadow` has always overridden them, and removing them is also a no-op. In light the card edge comes from the first layer of `--shadow-card` (`0 0 0 1px rgba(14,26,28,0.07)`), so the white cards read on paper. Dark `--shadow-card` has no ring layer and is identical to today.
- Soft wash (:284): `rgba(...)` → `var(--wash-a)` / `var(--wash-b)`.
- Hover inset ring (:311): `` `0 0 0 1px var(--card-ring-hover) inset` ``.
- Media well (:359): `bg-[var(--media-bg)] ring-line`. Fallback (:406): `background: "var(--media-fallback)"`.
- Tag pills (:235-239): `style={{ color: "var(--tag-text)", background: "var(--tag-bg)" }}`, class `ring-1 ring-[color:var(--tag-ring)]`. Drop the dead `borderColor`. Dark stays identical because `--tag-ring` equals today's currentColor.
- GitHub icon button (:220-223): `ring-line hover:ring-line-stronger`, colour `tertiary` → ink (automatic via `themeColors`).
- **"Run live" pill, "Open full ↗", "✕ Stop", and the run overlay `bg-black/0 hover:bg-black/25` are theme-independent dark glass over imagery.** Leave the classes exactly as they are in both themes. The only edit is the Run-live ring (:419): `boxShadow: "0 0 0 1px rgba(137,211,206,0.40)"`, the same literal value as today's `${accent}66` in dark. Leave the inert `borderColor: accent` as is.
- Project screenshots: no treatment. They're content.

### 4.9 Recommendations (three-layer fix)
Light layering is **paper `#f5f8f7` → Sunken panel `#e9f0ef` → white cards `#ffffff` with a `--line` border and the existing `shadow-lg`**, and each step is visible.
- Outer panel (`index.tsx:43`): `rounded-3xl border border-line bg-[var(--panel-bg)] p-4 shadow-xl backdrop-blur md:p-4 light:shadow-none`. In light it's a recessed well, so it gets no lift shadow. Dark keeps `shadow-xl` and `bg-black/30`.
- Heading (:46): **no change.** It inherits `--foreground` (dark `#ededed` = today; light `#0e1a1c`, 15.36:1 on the panel).
- Subtitle (:47): `text-[color:var(--text-60)]` (light 6.24:1 on the panel).
- Cards (`cardClassName`): `border border-line bg-card shadow-lg backdrop-blur transition-colors hover:bg-card-hover light:hover:border-[color:var(--line-hover-40)]` (keep the layout classes). Light hover keeps the white fill and turns the border teal. Avatar `ring-line`.
- Author `text-accent` (5.95:1 on white), title `text-[color:var(--text-60)]` (7.21:1), date `text-[color:var(--text-40)]` (5.63:1), body `text-body` (11.83:1). ToptalCard uses the same four.
- "View all on LinkedIn" (:60): `border-line-stronger text-[color:var(--text-btn)] hover:border-[color:var(--line-max)] hover:bg-chrome-hover focus-visible:outline-[color:var(--focus-ring)]`. "Read more →" `text-accent focus-visible:outline-[color:var(--focus-ring)]`.
- Toptal badge: unchanged (brand). The blue hexagon looks good on white.

### 4.10 Monkeytype + Coffee row
- Both cards are white on paper: `bg-[var(--raised-mt)]`, `bg-[var(--raised-coffee)]`, `border-line`. Titles ink, meta `text-meta`.
- Monkeytype accent `var(--mt-accent)`: light `#9a5800` (amber ink, keeps Monkeytype's yellow identity; 5.57:1 on the card, 5.14:1 on a stat tile). Stat tiles `bg-overlay border-line-subtle`. Labels `text-meta` (8px text, so light uses a 6.66:1 colour on purpose). Values ink. Error `text-[color:var(--danger)]`. Profile link hover `hover:bg-overlay-hover`.
- Coffee:
  - Icon tile `backgroundColor: "var(--accent-soft)", color: accent` (teal-ink, 5.16:1). Eyebrow "Support" `accent`. Title ink. Body `colors.tertiary80`.
  - Card shadow (:60-62) and button shadow (:111): `` `0 12px 32px -20px ${colors.primary30}` `` and `` `0 10px 30px -16px ${colors.primary30}` `` (drop the `??` fallbacks; `primary30` is always set).
  - **Button (:107-109)**: `backgroundColor: isLoading ? "var(--accent-fill-busy)" : "var(--accent-fill)"`, `color: "var(--on-accent-fill)"`. Light is a brand-teal `#89d3ce` pill with an ink label (10.37:1). While busy it's `#bfe6e3` with an ink label (13.22:1). Dark is unchanged: `#89d3ce` / `rgba(137,211,206,0.55)` with black.
  - Message box: `bg-overlay border-line-subtle text-[color:var(--text-note)]`.

### 4.11 Contacts + map
- Labels, input borders and the analytics-tab text use `var(--accent)`, so light gets crisp `#0a7068` 2px borders on white inputs (5.95:1, passes 1.4.11).
- Inputs: `backgroundColor: colors.secondary` → `"var(--input-bg)"` (dark stays `#000`). Text `tertiary` → ink. Placeholder: `light:placeholder:text-[color:var(--text-muted)]` (light only, so dark keeps the browser default).
- **Solid fills use the brand fill** (finding 15):
  - Toast (:134-135): `backgroundColor: "var(--accent-fill)", color: "var(--on-accent-fill)"`.
  - Submit (:262-263): same pair.
  - Email/phone discs (:303, :319): same pair.
  - All 11 `SocialIcon`s (:335-367): `bgColor="var(--accent-fill)" fgColor="var(--on-accent-fill)"`.

  Light gets brand-teal discs and buttons with ink glyphs (10.37:1). Dark gets `#89d3ce` with black, which is today's value.
- Analytics tab (:147): `border-line bg-chrome shadow-lg backdrop-blur hover:border-[color:var(--line-hover-30)] hover:bg-chrome-hover` (replace `text-white` with `text-ink`; the inline `color: colors.primary` still wins).
- Subtitle (:167) `text-muted`. "- Interstellar" (:180) `text-meta`.
- **Quote box (:171)**: add `light:shadow-none` (removes the ghost rectangle on paper). Keep the other classes. Gradient (:173): `` `linear-gradient(90deg, var(--quote-edge) 0%, ${colors.primary} 50%, var(--quote-edge) 70%)` ``. In light both ends equal `#0a7068`, so the quote is solid teal-ink (5.57:1). Dark keeps today's fade.
- **Map**:
  - `cartoTiles.ts`: widen the type to `"dark_all" | "dark_nolabels" | "light_all" | "light_nolabels"`.
  - `map.tsx`: replace the module-level `provider` with `const theme = useTheme(); const provider = useMemo(() => cartoTiles(theme === "light" ? "light_all" : "dark_all"), [theme]);`
  - GeoJSON: **keep the `GeoJsonLoader` key unchanged** (changing it remounts and refetches, so the polygon would vanish). Only branch inside `styleCallback`:
    - dark (today's literals): hover `{ fill: 'rgba(0, 160, 175, 0.73)', strokeWidth: '2', stroke: '#ffffffcb' }`, default `{ fill: 'rgba(137, 211, 206, 0.5)', strokeWidth: '1', stroke: '#0998c353' }`
    - light: hover `{ fill: "rgba(10,112,104,0.40)", strokeWidth: "2", stroke: "#ffffff" }`, default `{ fill: "rgba(10,112,104,0.18)", strokeWidth: "1", stroke: "rgba(10,112,104,0.45)" }`

    The re-render of `map.tsx` on a theme change passes the new callback through, because `Map` has no `shouldComponentUpdate`.
  - Label: `bg-[var(--map-label-bg)] text-[color:var(--map-label-fg)] light:ring-1 light:ring-[color:var(--line)]`.
  - Wrapper: add `light:ring-1 light:ring-[color:var(--line)]` so the light tile edge doesn't bleed into the paper.
  - Marker: pigeon default (blue pin) is fine on both.

### 4.12 Cursor
- Dot `bg-[var(--cursor-dot)]`. Ring `border-[color:var(--cursor-ring)]`. In light that's an ink dot with a 35% ink ring.
- The cursor is global, but the tokens are dark outside the home scope, so other routes don't change.

### 4.13 Footer
- `text-gray-400` → `text-muted`. `.text-link` is handled globally. Shared with `/sports`, which stays dark through the token scope.

### 4.14 Paired light/dark images (expImg*/eduImg*)
They aren't rendered today. If re-enabled, render both and let CSS hide one:
```tsx
<img src="/svg/experience/expImgWhite.svg" className="theme-dark-only" alt="" />
<img src="/svg/experience/expImgBlack.svg" className="theme-light-only" alt="" />
```
(helpers in §2.3; they only hide, so any display utility on the element is kept). Same for `eduImgWhite/eduImgBlack`. For any future white-only SVG without a pair, use `light:brightness-0`.

---

## 5. The toggle

- **Placement:** in the existing **fixed bottom-left cluster** in `Galaxy/index.tsx:289`, to the right of the Audio chip. Change the wrapper to `<div className="fixed left-[3%] bottom-[4%] z-[110] flex items-center gap-2"><Audio audioSrc="bg.mp3" /><ThemeToggle /></div>`.
  - Audio stays the first child, so its position and size are unchanged. A `<button>` is fit-content in both block and flex flow, and the wrapper height stays 24px.
  - The toggle is visible at every scroll position.
  - Galaxy only renders on `/`, so the toggle never appears on other routes. No `showSideNav` check is needed.
  - Trade-off accepted: it's no longer beside the GitHub/LinkedIn chips. Being reachable everywhere matters more on a long single page.
- **Look:** a twin of the Audio chip: the same height, radius, glass and border, but square.
- **Markup:**
  ```tsx
  <button
    type="button"
    onClick={onClick}
    aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
    title={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
    className="grid h-6 w-6 place-items-center rounded-[6px] border border-line bg-[var(--chrome-bg-dim)] backdrop-blur-sm
               text-[color:var(--text-70)] transition-colors hover:border-[color:var(--accent)] hover:text-[color:var(--text-90)]
               focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
  >
    <span className="relative block h-3.5 w-3.5" aria-hidden="true">
      <FiSun className="tt-sun absolute inset-0 h-3.5 w-3.5" />
      <FiMoon className="tt-moon absolute inset-0 h-3.5 w-3.5" />
    </span>
  </button>
  ```
  - Icon: in dark show the **sun** ("go light"); in light show the **moon**. The icons come from Feather (`react-icons/fi`), the same family as `FiGithub`/`FiLinkedin`. Both icons are always rendered, and the scoped CSS in §2.3 decides visibility, so the right icon shows from first paint with no hydration mismatch.
  - `aria-label` follows `useTheme()`. The server and the first client render say "Switch to light theme", then it corrects itself after hydration. Screen readers only read it on focus, so that's fine.
  - Target size 24×24 (meets WCAG 2.5.8 minimum).
  - Contrast: the icon in light is `#4a5a5d` on the frosted chip (7.08:1), and the focus ring is `#0a7068` (5.57:1 on paper).
- **Keyboard:** native button, so Enter/Space work and the focus ring is visible in both themes. The global cursor CSS already shows the pointer for `button`.
- **Animation:** the circular View Transition reveal from the button (§3.4). With reduced motion it's instant. The icon swap animates on its own.

---

## 6. Implementation checklist (developer, in order)

0. **Before touching code**, the tester captures the dark baselines in §7 ("Dark unchanged").
1. **`src/app/globals.css`**:
   - Add `@custom-variant light`.
   - Add all dark tokens to `:root`. Keep the existing `--background`/`--foreground`/glow and the `prefers-color-scheme` block untouched.
   - Add the light block and `::selection`.
   - Extend `@theme inline`, including `--color-overlay-hover`.
   - Rewrite `.text-link` with the `@media (hover: hover)` wrapper.
   - Add the hide-only `.theme-*-only` helpers, the `.tt-sun/.tt-moon` CSS and the view-transition CSS.
2. **`src/lib/theme.ts`** (new): `readStored`, store, `useTheme` (§3.2).
3. **`src/lib/themeColors.ts`** (new) (§3.5).
4. **`src/components/Theme/ThemeScope.tsx`** (new, `useLayoutEffect`) and **`ThemeToggle.tsx`** (new) (§3.3, §3.4, §5).
5. **`src/app/layout.tsx`**: `suppressHydrationWarning`, `<head>` with the inline script (§3.1).
6. **`src/components/Experience/ExperienceCard.tsx`** and **`src/components/Education/components/EducationCard.tsx`**: **first** the `--card-accent` rename (§3.5), then hover, date and chips (§4.6). Do this before or together with step 7, never after.
7. **`src/app/landing/index.tsx`**: import `themeColors`, delete the local `theme`, render `<ThemeScope />` first, pass `colors={themeColors}` to About.
8. **`src/components/Education/index.tsx`**: use `themeColors`.
9. **`src/components/Audio/index.tsx`**: `--audio-accent` rename, tokens, stroke into style, exact shadow ternary (§4.4).
10. **`src/components/Galaxy/index.tsx`**: `uAlpha` uniform, `galaxyColors`, materials ref, theme effect, arrow fill (§4.2). Toggle slot in the fixed wrapper (§5).
11. **`src/components/Navbar/index.tsx`**: tokens and `light:backdrop-blur-sm` (§4.3). No toggle here.
12. **`src/components/About/index.tsx`**: defaults → vars, `text-muted`, portrait filter.
13. **`src/components/Skills/index.tsx`**: heading, pill classes (solid light focus), `light:bg-white`, `Header` `mono` prop, AWS path casing, adobe border.
14. **`src/components/Projects/index.tsx`**: card bg/shadow token (light ring inside), title vars, wash, media well, fallback, tags, GitHub button, the Run-live ring literal. Overlay pills untouched.
15. **`src/components/Recommendation/index.tsx`**, **`RecommendationCard.tsx`**, **`ToptalCard.tsx`**: tokens, `light:shadow-none` on the panel, `light:hover:border-…` on cards. h2 untouched.
16. **`src/components/Monkeytype/MonkeytypeSummary.tsx`**: `accent` → `"var(--mt-accent)"`, surfaces, text, danger.
17. **`src/components/Support/BuyMeCoffee.tsx`**: surfaces, `${accent}1f` fix, button `--accent-fill`/`--accent-fill-busy`/`--on-accent-fill`, shadows, text.
18. **`src/lib/cartoTiles.ts`** + **`src/components/Contacts/map.tsx`**: light tiles via `useMemo`, `styleCallback` branch (no key change), label, wrapper ring.
19. **`src/components/Contacts/index.tsx`**:
    - inputs `--input-bg` and the light placeholder
    - toast, submit, discs and SocialIcons on `--accent-fill`/`--on-accent-fill`
    - analytics tab
    - quote `light:shadow-none` and `--quote-edge` ends
    - muted and meta text
20. **`src/components/CustomCursor/index.tsx`**: dot and ring tokens.
21. **`src/components/Layouts/Footer/index.tsx`**: `text-muted`.
22. Collision grep (§3.5 item 4) and hex-alpha grep (§3.5) return nothing.
23. Literal-colour grep:
    ```sh
    grep -rnE "text-white|bg-black|white/|black/|gray-[0-9]|slate-[0-9]|#89d3ce|#ffbe0b|rgba\(" \
      src/components/{Navbar,Galaxy,Audio,About,Experience,Education,Skills,Projects,Recommendation,Monkeytype,Support,Contacts,CustomCursor,Layouts} \
      src/app/landing | grep -v TopTalentBadge
    ```
    **Expected hits (exactly these; anything else is a missed site):**
    - `Galaxy/index.tsx`: the `primaryColor = "#89d3ce"` default prop.
    - `Audio/index.tsx`: the playing-shadow ternary line (dark `rgba(137,211,206…)` + `light:` `rgba(10,112,104…)`), and the pre-existing commented `bg-white/25` line (~:122).
    - `Projects/index.tsx`: "Open full" and "Stop" pills (`bg-black/70 … text-white ring-white/20 hover:bg-black/90`, ~:375, ~:382), the run overlay (`bg-black/0 … hover:bg-black/25`, ~:414), the Run-live pill classes (`bg-black/70 … text-white`, ~:418) and its ring literal `rgba(137,211,206,0.40)` (~:419).
    - `Contacts/map.tsx`: the dark and light `styleCallback` literals (4 objects).
    - `Support/BuyMeCoffee.tsx`: the pre-existing commented-out contribution block (~:94-98).
24. `npm run lint && npm run build`.

Files touched: **21 edited + 4 new code files** (`theme.ts`, `themeColors.ts`, `ThemeScope.tsx`, `ThemeToggle.tsx`).
- Edited: globals.css, layout.tsx, landing/index.tsx, Education/index.tsx, ExperienceCard, EducationCard, Audio, Galaxy, Navbar, About, Skills, Projects, Recommendation/index, RecommendationCard, ToptalCard, MonkeytypeSummary, BuyMeCoffee, cartoTiles.ts, map.tsx, CustomCursor, Footer.
- **No change:** `MouseVars.tsx`, `Experience/index.tsx`, `Education/components/Education.tsx`, `TopTalentBadge.tsx`, `RecommendationCarousel.tsx`, `app/page.tsx`.

---

## 7. Acceptance checklist (tester)

Run a prod build (`npm run build && npm start`) and test in Chrome and Safari. Use a clean profile, or clear `localStorage.theme`, between first-visit tests. Playwright's `emulateMedia({ colorScheme })` / DevTools Rendering → "Emulate prefers-color-scheme" can stand in for the OS setting.

**Dark unchanged (most important; any dark difference is a defect)**
- [ ] **Before any code change**, take baseline full-page screenshots in dark at 1440×900 and 390×844:
  - `/`: hero, About, Experience, Education, Skills, Projects, Recommendations, Monkeytype + Coffee, Contacts + map, Footer
  - `/sports` and `/activities`: top of page including the Navbar chips; on `/sports` also the Footer
- [ ] After the change, take the same shots with dark stored (and with the OS in dark and no stored value). The pixel diff must show nothing beyond Galaxy particle randomness and the live-data values. Check both OS dark and OS light with "dark" stored: body bg must still be `#0a0a0a` / `#080808` respectively.
- [ ] Hover checks in dark:
  - **Experience row**: title, company and arrow turn `#89d3ce`; row bg `rgba(72,106,127,0.35)`.
  - **Education row**: the same teal text; row bg `rgba(137,211,206,0.30)`.
  - Chips are `#89d3ce` text (DevTools computed style).
- [ ] Hover checks in dark (continued):
  - Skills pill: hover border cyan/60, Tab focus ring cyan/40.
  - Project card: inset ring.
  - Audio chip: hover border `#89d3ce`; while playing, label `#89d3ce` and the glow is the teal shadow; while muted there's no shadow.
- [ ] **Navbar on `/sports` and `/activities`** in dark: the GitHub/LinkedIn chips are pixel-identical to baseline, with no backdrop blur (computed `backdrop-filter: none`).
- [ ] Recommendations h2 computed colour in dark is `#ededed` (not `#ffffff`).
- [ ] Audio chip position and size in the bottom-left are unchanged in dark; the new toggle sits to its right.
- [ ] Contacts in dark: submit, discs, social icons and toast are `#89d3ce` with black glyphs; quote still fades at the ends.
- [ ] **Touch hover**: in device emulation (iPhone, `hover: none`), tap the About `.text-link` phrases and the Footer "Ashif". No sticky teal colour remains after the tap, in either theme. On desktop, mouse hover still turns them teal.

**First visit, persistence, OS-follow**
- [ ] OS light, no stored value: first visit opens **light**, with no dark frame. Record a performance trace with screenshots (or a 4× slowed-CPU reload) and check the first painted frame.
- [ ] OS dark, no stored value: first visit opens dark.
- [ ] `no-preference` (Playwright `colorScheme: 'no-preference'`), no stored value: opens dark.
- [ ] Toggle to light, then hard reload: light, no flash, even with the OS in dark. Toggle to dark, then reload: dark, even with the OS in light.
- [ ] No stored value: flipping the OS theme with the page open follows it live (tokens, Galaxy colours, map tiles). After one toggle click it stops following.
- [ ] `localStorage.theme = "blue"`, then reload: treated as unset (follows the OS), and live OS flips are still followed.
- [ ] Two tabs: toggling in one updates the other.
- [ ] `localStorage` blocked (Safari private / disabled storage): page loads in the OS theme, toggle works for the session, no console errors.

**Scope**
- [ ] With light selected, visit `/sports`, `/activities`, `/music` and `/analytics` (via links and via back/forward). All are fully dark (body, Navbar, Footer, cursor) with **no light frame**, and no toggle is visible.
- [ ] Back/forward to `/`: light returns with **no dark frame**.
- [ ] Load `/blog` directly and via `math.localhost:3000/`: the journal looks unchanged and the system cursor is shown.

**Light visual pass (screenshots for review)** at 1440×900, 1024×768 and 390×844:
- [ ] Hero: particles visible and not blotchy (amber, steel blue, brand-hue teal). Name teal-ink, chips frosted, scroll arrow ink.
- [ ] Toggle: bottom-left next to the Audio chip, visible at every scroll position (scroll to Contacts and toggle there).
- [ ] About: portrait has a soft shadow and no dark fringe. Links distinguishable from body text.
- [ ] Experience/Education: hover wash visible, title/company/arrow turn `#0a7068`, chips tinted, arrow animates.
- [ ] Skills: header icons ink (not invisible white), AWS header icon loads (also check the request returns 200), pills read as white chips. Tab to a pill: solid teal focus ring clearly visible.
- [ ] Projects: white cards with a **visible 1px edge** and soft shadow on paper; the tag pills, GitHub button and media wells are all readable. "Run live", "Open full" and "Stop" are dark glass on the image, and the Run-live ring is pale teal. Hover ring is teal.
- [ ] Recommendations: three distinct layers (paper → grey-teal well → white cards). The panel has no drop shadow. Card hover keeps white and turns the border teal; it never darkens.
- [ ] Monkeytype amber-ink labels. Coffee: brand-teal `#89d3ce` button with ink label. Click it with network throttled: the busy state is pale teal `#bfe6e3` with a readable ink "Opening Stripe…".
- [ ] Contacts:
  - inputs white with teal-ink border, placeholder readable
  - submit, discs and social icons brand teal with ink glyphs
  - toast readable (submit the empty form to trigger)
  - **quote is solid teal-ink with no ghost shadow rectangle around it**
- [ ] Map uses Carto `light_all` tiles; WA polygon teal; label white pill. Toggle while the map is in view: the tiles swap without a reload, and **the WA polygon stays visible** (Network shows no second `geojson-wa.json` request).
- [ ] Cursor: ink dot and ring visible everywhere on paper. It hides over interactives as before.
- [ ] Toggle: circular reveal from the button (Chrome / Safari 18+). With reduced motion it's instant. The icon animates sun ↔ moon. Focus ring visible via Tab in both themes. Screen reader announces "Switch to light theme" / "Switch to dark theme". No network request on click.

**Contrast (light)**: use DevTools' contrast picker or the axe extension on `/`:
- [ ] Body text ≥ 4.5:1. Expected: `#4a5a5d` 6.75 on paper / 7.21 on white / 6.24 on the Rec panel; `#2b3a3d` 11.07 / 11.83.
- [ ] Teal text `#0a7068`: 5.57 on paper, 5.95 on white, 5.04 on the Exp/Edu hover wash. Chip text `#09625b` ≥ 5.63 on every chip.
- [ ] Ink on brand fills: 10.37 (`#89d3ce`), 13.22 (busy `#bfe6e3`). Amber `#9a5800`: 5.57 / 5.14.
- [ ] Contacts quote: 5.57 on every word (no faded ends in light).
- [ ] Non-text: input borders 5.95 against white; Skills pill focus ring 5.57 vs paper; focus outlines `#0a7068` 5.57.
- [ ] axe reports **no** colour-contrast violations in light on `/` (no exemptions claimed).

**Performance / stability**
- [ ] Toggling 10× quickly: no WebGL context loss, no console errors, the Galaxy doesn't re-randomise, FPS stays stable.
- [ ] No React hydration warnings in the console in either theme.

---

## 8. Risks & notes

1. **First-visit default follows the OS (owner decision).** Light-OS visitors land on light; dark stays the fallback. This is intended. It is not an open question.
2. **Local CSS-var name collisions** (`--accent: var(--accent)`) silently invalidate the property on the whole subtree, in dark too. The three known sites are renamed, and the §3.5 grep catches new ones.
3. **Hex-alpha string concatenation** (`${accent}66`, `${accent}1f`) silently produces invalid CSS once the props are `var()`. Both are fixed. The grep in §3.5 catches regressions.
4. **SVG `stroke` attribute with `var()`** doesn't resolve. Move it to `style` (Audio).
5. **three.js can't read CSS vars.** Galaxy keeps its own palette synced through `useTheme`. Don't pass `var()` strings to `THREE.Color`.
6. **Inline `box-shadow` silently kills Tailwind `ring-*`** on the same element (Projects article, hover ring, Run-live pill). Any edge that must show goes into the shadow token.
7. **Tailwind v4 tree-shakes palette vars**, so dark tokens use literal oklch values copied from Tailwind 4.1.13. If Tailwind is upgraded and its palette shifts, dark could drift by a hair. Acceptable.
8. **Carto `light_all`** uses the same key and URL scheme as `dark_all`. The first toggle loads new tiles (about 12 requests at 280px height).
9. **Pre-existing:** `Skills` requests `/svg/skills/dev/aws.svg`, but the file is `AWS.svg`. This breaks on case-sensitive hosts. Fix it in the same pass.

---

## 9. Response to critique

**Finding 2 (first visit should be dark-first): rejected by owner decision.** The owner has ruled that first visits follow `prefers-color-scheme`, with dark as the fallback when no preference is detectable and a stored choice always winning. The critique's underlying concern, a fork left for the developer, is resolved anyway: the old §8.1 open question is gone and the behaviour is fully specified in §2.1 item 8, §3.1 and §3.2. I kept the **live OS listener** for visitors who haven't chosen. Following the OS at load but ignoring it afterwards would make the same visitor's theme depend on when they opened the tab (e.g. macOS "Auto" at sunset). The listener validates stored values the same way as the inline script (finding 19), and it is switched off for good by the first toggle click.

**Finding 15 (keep raw `#89d3ce` for the Galaxy teal ring): partly rejected.** I adopted the brand-fill idea in full: `#89d3ce` with ink on every solid button and disc. For the particles, though, `#89d3ce` tops out at 1.60:1 against paper even at full alpha. Raising alpha can't fix that, because a translucent particle can never exceed its own colour's contrast, and the outer ring would read as a pale haze next to the amber and steel-blue rings. `#3fa9a1` keeps the brand hue at 2.66:1 per particle, which reads as teal rather than as the corporate `#0a7068`/`#0f8a81` the critic objected to. Dark keeps `#89d3ce` untouched.

**Finding 4 (busy fill `#227e77` with white text): superseded, not rejected.** Moving fills to brand teal with ink labels (finding 15) changes the pair. The busy state is now `#bfe6e3` with ink (13.22:1), which passes with more margin than the critic's 4.86:1 and keeps the "paler = busy" cue.
