# Hero: floating island (three.js)

Reference: `reference.png` (owner's pick, Concept 2). Code: `src/components/Hero/IslandStage.tsx` + `src/components/Hero/island/`.

## Built (2026-11-27)
- `rock.ts`: procedural inverted limestone cone (layered strata with lips, blocky joints), triplanar Poly Haven textures in object space, ochre bands, lichen, patchy moss, tip fades into mist; boulders; ~900 instanced moss cushions.
- `trees.ts`: 3 wind-bent junipers, gnarled tapered tubes + roots, tufted foliage pads of instanced spray cards; shared `windOffset` (gusts roll left→right) for bark and leaves + per-card flutter.
- `water.ts`: stream across the top, accelerating waterfall sheet + veil (sqrt scroll = gravity, no shear), droplets, mist puffs.
- `atmosphere.ts`: sky gradient + sun/moon glow, cloud sea plane, ~27 drifting cloud banks, motes (teal fireflies in dark).
- `scene.ts`: ACES, PCF soft shadows, light/dark palettes crossfaded (0.9s), island bob/roll, cursor parallax, pause offscreen/hidden tab, reduced-motion = slow wind and no parallax, DPR cap 1.75, narrow-screen fit. `window.__island.setTime(t)` freezes time for frame review.

## Critic loop
Rounds 1-4: screenshots vs reference + time-strip crops (t=10..11.5) to confirm sway / water flow. 44 draw calls, ~416k tris.

## Open
- Rock walls still slightly "crumpled" at close range vs the painted reference; could sculpt/bake in Blender if wanted.
- Waterfall is thin; could add a pool/foam at the lip.
- Navbar still sans-serif, not the reference's serif small caps; side nav overlaps the island on mobile.
- Real-device perf not measured (headless sample 120 fps).
