VERDICT: REVISE

# Critique of `docs/light-theme-plan.md`

Reviewed against the code on 2026-11-27 (Next 15.5.12, React 19.1.2, Tailwind 4.1.13, TS 5.9.2, pigeon-maps 0.22.1).

**Tally:** 1 blocker, 5 major, 13 minor.

## What I checked and found correct (no action)

- **Line references:** every file:line in §1 was spot-checked (about 70 sites) and matches the current code.
- **Dark token values:** all are exact. The Tailwind palette oklch values (gray-400, slate-100/200/300/400, teal-300, red-300, cyan-400/500) match `node_modules/tailwindcss/theme.css`. The opacity-modifier equivalents (`white/10` → `rgba(255,255,255,0.10)`, `#0c0f17/90`, `#0f1320/85`, `bg-black/30`, `cyan-400/60` as color-mix oklab) are correct. The `${accent}66` → `rgba(137,211,206,0.40)` and `${accent}1f` → `0.122` conversions are exact at 8 bits.
- **Tag ring:** the `--tag-ring` analysis (Tailwind v4 `ring-1` defaults to currentColor) is correct.
- **Hover ring:** the observation that the hover-ring inline `boxShadow` overrides `ring-1` is correct.
- **Light contrast ratios** (all recomputed):

  | Pair | Ratio |
  |---|---|
  | ink on paper | 16.61 |
  | body text on paper | 11.07 |
  | muted text on paper | 6.75 |
  | subtle text on paper | 5.27 |
  | teal-ink on paper | 5.57 |
  | teal-ink on white | 5.95 |
  | white on teal-ink | 5.95 |
  | chip text on chip | 6.43 (6.11 if the chip sits on paper) |
  | amber on white | 5.57 (5.10 on a Monkeytype stat tile) |
  | danger on white | 6.57 |
  | teal-ink on Exp/Edu hover wash | 5.04 |

  The body-text AA claims hold. The failures are in findings 4 and 9.
- **Mechanisms that are sound:**
  - Specificity of `:root[data-theme][data-theme-scope]` (0,3,0) over the `prefers-color-scheme` `:root` rule.
  - `@custom-variant light (&:where(...))` syntax.
  - `suppressHydrationWarning` on `<html>`.
  - The math-host check in the inline script.
  - The pigeon-maps provider swap: tile `img` URLs are recomputed every render (`lib/index.esm.js:1263`).
  - The Galaxy uniform update without a rebuild.
  - The `useSyncExternalStore` server snapshot. The forced post-hydration re-render happens in the same task, so a light first load never paints dark particles.
  - `startViewTransition` is typed in TS 5.9.

---

## Findings

### 1. [BLOCKER] Global `--accent` token creates a CSS custom-property cycle in Experience/Education cards

- **Evidence:** `src/components/Experience/ExperienceCard.tsx:22` and `src/components/Education/components/EducationCard.tsx:30` set a local `["--accent"]: colors.primary` on the card `<a>`.
- **What goes wrong:**
  - After §3.5, `colors.primary === "var(--accent)"`, so each card declares `--accent: var(--accent)`. That is a self-reference cycle, so `--accent` becomes guaranteed-invalid on the card and all its descendants.
  - Every `group-hover:text-[color:var(--accent)]` (ExperienceCard.tsx:52, :56, :61, :71; EducationCard.tsx:62, :66, :72, :82) then falls back to `unset` (inherited colour). The hover title, company and arrow no longer turn teal, in **dark mode too**.
  - The chips (`color: colors.primary`, ExperienceCard.tsx:98 / EducationCard.tsx:113) would also go white if the dev did §3.5 before §4.6.
  - Plan §1 line 92 ("they keep working once the props are vars") is false.
- **Fix:**
  - Rename the local var in both cards to `--card-accent` and update the four `var(--accent)` class references per card. Alternatively, delete the `["--accent"]` line, since the global token already resolves to the same value.
  - In `Audio/index.tsx:115`, rename the inline `--accent` to `--audio-accent` as well (not a cycle as planned, but the same trap) and update :110 and :149.
  - Add to §7: "hover an Experience row in dark: title/company/arrow turn #89d3ce".

### 2. [MAJOR] First-visit default follows the OS, contradicting "dark is the default look"

- **Evidence:**
  - Plan §3.1 script: `matchMedia('(prefers-color-scheme: light)') ? 'light' : 'dark'`.
  - Plan §8.1 admits that "most visitors on light-mode OSes will land on light" and leaves the decision open.
- **Why it matters:** The owner's requirement says dark is the default. A plan meant for a one-pass implementation can't leave a fork for the developer to resolve.
- **Fix:** Decide dark-first:
  - Script: `var t=(s==='light'||s==='dark')?s:'dark';`
  - Drop the `matchMedia` listener (`onOs`) from `subscribe` in §3.2.
  - Delete §7 items "With the OS in light, a first visit opens light" and "flipping the OS theme ... follows it live". Replace them with "first visit is dark regardless of OS; light only after toggling".
  - Optionally keep OS-follow behind a single `const FOLLOW_OS = false` flag, documented as owner opt-in.

### 3. [MAJOR] Project card "ring" is dead code, so light white cards have no edge

- **Evidence:** `Projects/index.tsx:270` has `ring-1 ring-white/5`, but :273 sets an inline `boxShadow`. That overrides Tailwind v4's composite `box-shadow`, so the ring has never rendered. The plan correctly notes this for the hover ring (:311) but misses it on the article itself.
- **What goes wrong:**
  - §4.8 "Ring: `ring-line-subtle`" does nothing.
  - §7 "A `--line` ring plus the card shadow frames them" will not be true.
  - White (#fff) on paper (#f5f8f7) is 1.07:1, and the light `--shadow-card` is mostly a soft 28px blur, so the bento grid will look washed out.
- **Fix:**
  - Put the ring into the light shadow token: `--shadow-card` (light) = `0 0 0 1px rgba(14,26,28,0.07), 0 1px 2px rgba(14,26,28,0.05), 0 10px 28px -16px rgba(14,26,28,0.22)`.
  - Keep the dark value as is, without a ring (identical to today).
  - Drop the `ring-line-subtle` instruction, or keep the class but note that it is inert.

### 4. [MAJOR] Coffee button busy state fails contrast in light (2.44:1)

- **Evidence:** `BuyMeCoffee.tsx:108-109`. Plan `--accent-busy` (light) is `rgba(10,112,104,0.55)` with white label text (`--on-accent`). Over the white card that composites to `#78b0ac`, and white on it is **2.44:1**. "Opening Stripe…" is 15px semibold, which is not large text, so it needs 4.5:1. (Dark today is 4.54:1 and passes.)
- **Fix:** Light `--accent-busy: #227e77` (white on it = 4.86:1). Leave dark unchanged.

### 5. [MAJOR] Contacts quote box shows a ghost shadow rectangle in light (missed in inventory)

- **Evidence:** `Contacts/index.tsx:171`: `rounded-2xl bg-white/5 ... shadow-lg backdrop-blur`, and :172-177 clips the background to the text (`backgroundClip: "text"`, `color: transparent`).
- **What goes wrong:**
  - The box itself has no visible fill, but `shadow-lg` still paints outside its border box.
  - On dark that black shadow is invisible.
  - On paper it shows as a floating shadow halo around an empty rounded rectangle.
- **Fix:** Add `light:shadow-none` (and optionally `light:backdrop-blur-none`) to that div. Add the line to §1 Contacts and to §6 step 19.

### 6. [MAJOR] Three places where the plan changes dark mode

The owner's main constraint is that dark stays identical. These three steps break it:

- **(a) Navbar chips get a blur.** §4.3 adds `backdrop-blur-sm` to the GitHub/LinkedIn chips "harmless in dark" (`Navbar/index.tsx:74`, :84).
  - It isn't harmless: it blurs the Galaxy particles behind the chips, and the change also shows on `/sports` and `/activities`, which render the same Navbar.
  - Fix: use `light:backdrop-blur-sm`.
- **(b) Recommendations heading turns white.** §4.9 sets the heading to `text-ink` "make it explicit" (`Recommendation/index.tsx:46`).
  - `text-ink` maps to `--text-strong` = `#ffffff` in dark, but today the h2 inherits `--foreground` = `#ededed`.
  - Fix: use `text-foreground`, or leave it inheriting. Light then gets `#0e1a1c` via `--foreground`.
- **(c) `.text-link` hover sticks on touch.** §2.3 rewrites the hover as plain `.text-link:hover {…}`.
  - Tailwind v4's `hover:` (the current `hover:text-teal-300`, globals.css:85) is wrapped in `@media (hover: hover)`. Without that wrapper, touch devices get a sticky teal colour after a tap.
  - Fix: `@media (hover: hover) { .text-link:hover { color: var(--link-hover); } } .text-link:focus-visible { color: var(--link-hover); }`.

### 7. [MINOR] `ThemeScope` with `useEffect` paints the wrong theme for a frame on back/forward navigation

- **Evidence:** §3.3. On `/` → back to `/sports`, the scope is removed in a passive cleanup, after the destination route has painted, so `/sports` flashes light (Navbar, Footer, body). Navigating into `/` flashes dark, which §3.3 and §8.5 accept.
- **Scope of the problem:** All other in-app links are plain `<a>` (full loads), so this only happens on back/forward, but it is avoidable.
- **Fix:** Use `useLayoutEffect` (React 19 no longer warns about it on the server). Both flashes go away. Remove §8.5.

### 8. [MINOR] Skills pill focus ring fails 3:1 in light

- **Evidence:** `--pill-focus` (light) = `rgba(10,112,104,0.40)`, which is **1.82:1** against paper for a 2px focus indicator.
- **Fix:** Light `--pill-focus: rgba(10,112,104,0.80)` (3.78:1) or solid `#0a7068`. Leave dark unchanged.

### 9. [MINOR] Contacts quote fades to near-invisible, and the "decorative, exempt" claim is wrong

- **Evidence:** Plan §7: "apart from the decorative quote gradient ends, which are exempt as decorative." The quote at `Contacts/index.tsx:179` is real content, so it isn't exempt. Light `--quote-edge` `rgba(10,112,104,0.35)` gives **1.69:1** at the first and last words. (Dark today is 1.31:1, so this is not a regression.)
- **Fix:**
  - Delete the exemption sentence.
  - In light, raising `--quote-edge` to `rgba(10,112,104,0.75)` still gives only 3.42:1, which is below 4.5:1 for 18px semibold text. The clean fix is to drop the fade in light (`--quote-edge: var(--accent)`, so the quote is solid teal-ink at 5.57:1).

### 10. [MINOR] The final grep in §6 step 23 contradicts the plan

- **Evidence:** The step says the grep "must return nothing" except the Projects pills and TopTalentBadge. But the plan itself keeps these, all of which match:
  - Dark GeoJSON literals in `map.tsx` (`rgba(0,160,175,0.73)`, etc.)
  - `#89d3ce` in `GALAXY_PALETTE`
  - The dark Audio `shadow-[…rgba(137,211,206…)]` and the new `light:shadow-[…rgba(10,112,104…)]`
  - The Projects run overlay `bg-black/0 hover:bg-black/25` (:414)
  - Projects `hover:bg-black/90` (:375, :382)
  - TopTalentBadge, which lives inside the grepped `Recommendation/` directory, so it can't be "excluded" by the command as written
- **Fix:** Give the exact expected allow-list (file:pattern), or add `| grep -v -e TopTalentBadge -e GALAXY_PALETTE -e 'light:'` and list the remaining expected hits.

### 11. [MINOR] Map: changing the `GeoJsonLoader` key causes a flicker and isn't needed

- **Evidence:** pigeon-maps `GeoJsonLoader` refetches on mount (`lib/index.esm.js:1836-1847`). `Map` has no `shouldComponentUpdate`, so a re-render of `map.tsx` already passes the new `styleCallback` through.
- **What goes wrong:** Keying on `theme` remounts the loader, so the WA polygon disappears until `geojson-wa.json` refetches.
- **Fix:** Don't change the key. Just branch on `theme` inside `styleCallback`.

### 12. [MINOR] Audio light shadow placement is ambiguous

- **Evidence:** §4.4 says to add `light:shadow-[…]` but `Audio/index.tsx:112` is a ternary.
- **Why it matters:** If the class is added outside the `playing` branch, the glow shows while muted.
- **Fix:** Spell it out:
  `playing ? "shadow-[0_0_0_1px_rgba(137,211,206,0.35),0_0_12px_-2px_rgba(137,211,206,0.45)] light:shadow-[0_0_0_1px_rgba(10,112,104,0.35),0_0_12px_-2px_rgba(10,112,104,0.30)]" : "shadow-none"`.

### 13. [MINOR] "Run live" ring in light is invisible

- **Evidence:** §4.8 keeps the pill as dark glass (`bg-black/70`, `Projects/index.tsx:418`) over screenshots. Light `--accent-ring` = `rgba(10,112,104,0.45)` is about 1.2:1 against a mid-tone image, so the "deep-teal ring" claim doesn't hold.
- **Fix:** Since the pill is theme-independent dark glass, set light `--accent-ring` to the dark value `rgba(137,211,206,0.40)`, or don't tokenise it: use the literal `0 0 0 1px rgba(137,211,206,0.40)`.

### 14. [MINOR] Toggle placement scrolls away with the hero

- **Evidence:** §5 puts the toggle in `Navbar/index.tsx:68` (`absolute right-6 top-6`). Navbar is `absolute`, so on a long single-page site the toggle is only reachable at the very top.
- **Fix:** Consider a `fixed` slot next to the existing fixed Audio chip (`Galaxy/index.tsx:289`, `fixed left-[3%] bottom-[4%]`), which is already visible throughout `/` and is already home-only. If the owner prefers the top-right cluster, say so explicitly as an accepted trade-off.

### 15. [MINOR] Brand teal `#89d3ce` mostly disappears from light UI

- **What happens:** In light the brand hex survives only as a 22% chip tint (#e5f5f4) and the selection colour. Even the Galaxy teal ring is changed to `#0f8a81`. Every fill (submit, 11 social discs, toast, coffee button, icon discs) becomes `#0a7068` with white glyphs. The result reads as a generic dark-teal corporate theme rather than this brand.
- **Fix (design):**
  - Add `--accent-fill` / `--on-accent-fill` tokens: dark `#89d3ce`/`#000`; light `#89d3ce`/`#0e1a1c` (ink on brand teal = **10.37:1**, passes AA).
  - Use them for the solid fills: Contacts submit (:262-263), icon discs (:303, :319), SocialIcon (:335-367), toast (:134-135), coffee button (:108-109).
  - Keep `#0a7068` for text and 2px input borders, where the brand teal would fail at 1.6:1.
  - Consider keeping the Galaxy teal ring at `#89d3ce` with the alpha raised, since the brand colour would then sit where people look first.

### 16. [MINOR] Recommendations: three near-white layers with no separation

- **Evidence:** White cards (`--card-bg #fff`) sit on `--panel-bg rgba(255,255,255,0.55)` over paper, which composites to ≈ #fafcfb (1.02:1 vs the cards). The panel adds nothing visually, and a card's hover (`#fbfdfd`) is darker than its rest state.
- **Fix:**
  - Light `--panel-bg: #e9f0ef` (the plan's own "Sunken" colour) so the white cards read, or make the panel transparent with just the `--line` border.
  - Light `--card-bg-hover: #ffffff` with a stronger border on hover instead of a darker fill.

### 17. [MINOR] Underspecified bits a developer will trip on

- **(a) `--color-overlay-hover`** is used in §4.10 (`hover:bg-overlay-hover`) but is missing from the §2.3 `@theme inline` block. Add it.
- **(b) Toggle icon stacking:** "render both icons stacked" needs explicit positioning. Example: `<span class="relative block h-5 w-5"><FiSun class="tt-sun absolute inset-0"/><FiMoon class="tt-moon absolute inset-0"/></span>`. Also give the full CSS for both states, not "the mirror for `.tt-moon`".
- **(c) Scope the icon CSS:** The toggle-icon CSS keys on bare `[data-theme="light"]`. Use the scoped selector `[data-theme="light"][data-theme-scope="home"]` so the icon can never disagree with the tokens.
- **(d) `track()` isn't reachable from the toggle:** `track("theme_toggle", next)` lives inside Navbar (`Navbar/index.tsx:25`), but the toggle is a separate component. Either pass an `onToggle` prop or say "skip analytics".
- **(e) Galaxy build-effect colours:** In light, the build effect must take its initial colours from `GALAXY_PALETTE[getTheme()]`, not from `primaryColor`. State that `primaryColor` only overrides the dark teal.

### 18. [MINOR] `.theme-light-only { display: revert }` overrides Tailwind display utilities

- **Evidence:** `revert` rolls back to the user-agent value and ignores all author styles, so `flex`/`inline-flex` on the same element are lost. The rule is also unlayered and beats Tailwind's utilities layer.
- **Why it's minor:** This is fine for the `<img>` use in §4.14, but it's a trap for other uses.
- **Fix:** Document "img only", or use `.theme-dark-only` hiding plus an explicit display.

### 19. [MINOR] Inconsistent handling of invalid stored values

- **Evidence:** The inline script treats any `localStorage.theme` other than `light`/`dark` as unset. `subscribe.onOs` (§3.2) treats any non-empty string as "user has chosen" and stops following the OS.
- **Fix:** Validate the same way in both places. This becomes moot if finding 2 removes OS-follow.

---

## Notes for the revision

- The inventory, dark-value fidelity and mechanism choices are solid. Fix 1–6, and the plan is close to one-pass ready.
- After the fixes, add three acceptance checks to §7:
  - Exp/Edu hover colour in dark.
  - Navbar chips on `/sports` unchanged in dark.
  - Contacts quote has no ghost box in light.

---

## Round 2

VERDICT: APPROVED

I reviewed the revised plan (Revision 1) against the code on 2026-11-27. I re-checked only what changed, plus the code sites that matter. I re-ran both greps on the current tree and recomputed every new colour pair.

**Tally:** 0 blocker, 0 major, 0 minor, 4 nits (developer notes below).

### Round-1 findings

| # | Sev | Status | Verification |
|---|---|---|---|
| 1 | BLOCKER | RESOLVED | §3.5 renames the local var to `--card-accent` in both cards and lists all 4 class sites in each, and Audio uses `--audio-accent`. I ran the §3.5 collision grep on today's tree: it hits exactly the three sites (ExperienceCard:22, EducationCard:30, Audio:115), so it will return nothing after the rename. No other local var (`--hoverBg`, `--title`, `--text`, `--title-hover`, `--section-bg`, `--spotify-progress`, `--mouse-*`) clashes with a §2.2 token. The dark hover check is in §7. |
| 2 | MAJOR | RESOLVED (owner decision) | OS-follow is now fully specified in §2.1.8, §3.1 and §3.2, so no fork is left for the developer. Keeping the live listener while no choice is stored is consistent with the owner's rule. |
| 3 | MAJOR | RESOLVED | The light `--shadow-card` has the 1px ink ring as its first layer. The dark value has no ring layer and matches today's `0 8px 28px -14px ${primary30}`. |
| 4 | MAJOR | RESOLVED | Superseded by #15. Ink on `#bfe6e3` = 13.22:1 (recomputed). Dark is unchanged: `rgba(137,211,206,0.55)` with black. |
| 5 | MAJOR | RESOLVED | `light:shadow-none` on the quote box appears in §1, §4.11, §6 step 19 and §7. The inline `background` doesn't touch box-shadow, so the variant wins over `shadow-lg`. |
| 6a | MAJOR | RESOLVED | `light:backdrop-blur-sm`, and §7 checks for computed `backdrop-filter: none` on `/sports` and `/activities`. |
| 6b | MAJOR | RESOLVED | The h2 is left inheriting `--foreground` (#ededed), and §7 checks it. |
| 6c | MAJOR | RESOLVED | The `@media (hover: hover)` wrapper is used. Today's `@apply font-medium text-slate-200 hover:text-teal-300 focus-visible:text-teal-300` (globals.css:85) is reproduced exactly. |
| 7 | minor | RESOLVED | `useLayoutEffect` is used, and the back/forward checks in both directions are in §7. |
| 8 | minor | RESOLVED | `#0a7068`: 5.57:1 on paper (recomputed). |
| 9 | minor | RESOLVED | The light quote is solid at 5.57:1, and the exemption sentence is gone. |
| 10 | minor | PARTIAL | The allow-list exists but misses three lines the plan itself keeps (nit N1). |
| 11 | minor | RESOLVED | The key is unchanged and only `styleCallback` branches. |
| 12 | minor | RESOLVED | The exact ternary is given, and the `light:` shadow is inside the `playing` branch. |
| 13 | minor | RESOLVED | The literal `rgba(137,211,206,0.40)` equals today's `#89d3ce66` in dark. |
| 14 | minor | RESOLVED | The toggle sits in the fixed cluster. Audio's root is a `<button>` with `flex h-6`, and a button is fit-content in both block and flex flow, so the wrapper stays 24px tall and Audio's position is unchanged. Galaxy is only rendered by `landing/index.tsx:36`. |
| 15 | minor | RESOLVED | I checked every `colors.primary`-as-fill site (Contacts :134, :262, :303, :319, the 11 SocialIcons, Coffee :107). All of them move to `--accent-fill`. Dark `--accent-fill` is `#89d3ce` and `--on-accent-fill` is `#000`, both the same as today. |
| 16 | minor | RESOLVED | Ink on the panel is 15.36:1 and `#4a5a5d` on the panel is 6.24:1 (recomputed). Card hover no longer darkens. |
| 17a–e | minor | RESOLVED | All five are specified. |
| 18 | minor | RESOLVED | The helpers only hide now. |
| 19 | minor | RESOLVED | One validator is shared, and the storage handler validates too. |

### Check for new problems

- **Dark identity:** I checked every new class and token against today's literal:
  - Navbar chips, Audio bg and border, Recommendations link and cards, Monkeytype tiles, Coffee message box and button, Projects media well and GitHub ring, cursor ring, inputs (`--input-bg` #000 = `colors.secondary`).
  - Coffee shadows: `primary30` is always passed (`landing/index.tsx:57`), so dropping the `?? 0.35` fallback doesn't change dark.
  - Every `light:` addition is gated by the compound scope.

  I found no new dark change.
- **Tailwind v4 syntax:** `@custom-variant light (&:where(... *))`, `light:hover:`, `light:placeholder:`, `light:shadow-none` over `shadow-xl`/`shadow-lg`, `ring-[color:var(--x)]`, `bg-[var(--x)]` and `text-[color:var(--x)]` are all valid. `--color-line*` gives the `ring-line*` utilities.
- **Hydration/flash:** The Galaxy order (build effect reads `getTheme()`, the theme effect may briefly apply dark, then the forced uSES re-render applies light) resolves inside one passive-effect flush, before any rAF draw. That's fine. The one residual case is the map (N2).
- **New contrast pairs** (all recomputed, all pass):

  | Pair | Ratio |
  |---|---|
  | ink on `#89d3ce` | 10.37 |
  | ink on `#bfe6e3` | 13.22 |
  | teal-ink on `--accent-soft` tile | 5.15 on white, 5.13 on the 0.92 coffee card |
  | toggle icon on frosted chip | 7.09 |
  | chip text on chip over the Exp/Edu wash | 5.65 |
  | amber on Monkeytype card | 5.54 |
  | amber on stat tile | 5.12 |
  | 8px meta label on stat tile | 6.62 |
  | selection | 12.86 |
  | placeholder `#4a5a5d` on white | 7.21 |

  Some plan figures are off by 0.01–0.05 from rounding, which doesn't matter.

### Designer's rejections

- **Galaxy teal `#3fa9a1` instead of `#89d3ce`: ACCEPT.** The argument is correct. A translucent particle's contrast against paper is capped by its own colour, and `#89d3ce` is 1.60:1, so raising alpha can't help. `#3fa9a1` (2.66:1) keeps the brand hue and is clearly not the corporate `#0a7068`. My round-1 concern was brand presence, and that is now carried by the brand fills on every disc and button. The 0.6–0.9 alpha tuning band and the "no hue change without review" rule are the right guardrails.
- **Coffee busy `#bfe6e3` with ink instead of `#227e77` with white: ACCEPT.** It follows from the brand-fill decision, keeps the "paler = busy" cue, and passes with far more margin (13.22 vs 4.86).

### Developer notes (nits; apply inline, no re-review needed)

- **N1 (nit): §6 step 23 allow-list is incomplete.**
  - **Evidence:** I ran the grep on today's tree. These lines will still hit after the plan is applied:
    - `Projects/index.tsx:270` `ring-white/5`. §4.8 says to leave it untouched.
    - `Contacts/index.tsx:171` `bg-white/5` and `text-white`. §4.11 says "keep the other classes".
    - `BuyMeCoffee.tsx:87` `text-slate-300`. §4.10 doesn't mention it.

    All three are inert: the inline `boxShadow`, `background`/`color` and `color` styles already override them.
  - **Fix:** Add the three lines to the allow-list, or swap them for token classes (`ring-line-subtle`, `bg-overlay text-ink`, `text-body`). Swapping is a no-op either way because the inline styles win.
- **N2 (nit): the map can briefly use dark tiles on a light first load.**
  - **Cause:** `map.tsx` is SSR'd, and the `useTheme` server snapshot is `"dark"`, so the hydration render builds the provider with `dark_all`.
  - **Why it's only a nit:** The tiles are `loading="lazy"` and the map is far below the fold, so normally nothing is fetched before the forced re-render.
  - **Test:** In light, reload while scrolled to Contacts and watch Network for `dark_all` requests.
  - **Fix (only if they appear):** Render `<Map>` only after mount (`const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), [])`), or accept the one-frame swap.
- **N3 (nit): the §3.5 collision grep checks only a subset of §2.2 names.** It catches today's real collisions. To enforce the stated rule fully, extend the alternation with `text-|chrome|panel|card-bg|raised|project-bg|media|input-bg|row-hover|pill|chip|tag|shadow-card|wash|glow|cursor|audio-(idle|active)|mt-accent|map-label|portrait|selection|quote-edge|on-accent`. None of these match a local var today.
- **N4 (nit): script tag warning in dev.** If React 19 logs "Encountered a script tag while rendering React component" in dev, it means the script ended up inside a client component. Keep it in the server `layout.tsx` `<head>` as written, and don't move it into a provider. The no-hydration-warning check in §7 applies.
