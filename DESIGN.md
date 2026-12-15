# Papa Masala — Design System: "HORN OK PLEASE"

## Concept

The site is a painted truck. Indian highway truck art supplies the visual language: riotous color,
scalloped trims, mirror chips, painted flowers and parrots, and tailgate lettering with heavy
shadows. The street-food stall supplies the objects: steel plates, paper cones of fries, a tall
mango shake, clay kulhad cups. It should be maximal but organized. Every section is a framed panel,
each panel has one or two motifs, and nothing is piled on.

Honesty is part of the design. The site shows only facts from `src/content/business.ts`. Anything
not yet confirmed (hours, prices, photos, ordering link) either hides or turns into a friendly
"Call us" prompt styled as part of the truck. It is never filled with a guess.

## Motif library

| Motif | Where it appears | Notes |
|---|---|---|
| Scalloped trim (SVG, repeating) | Section tops/bottoms, notice banner, footer | Alternates marigold / chili / peacock |
| Chevron + dot borders | Card frames, menu board | CSS `repeating-linear-gradient` + SVG dots |
| Painted lettering | H1, H2, logo | Rozha One + layered text-shadow + `-webkit-text-stroke` |
| Plates ("HORN OK PLEASE") | Micro-labels, footer plate | Bungee only |
| Lotus (original 8-petal, geometric) | Logo, About panel | Not a religious symbol: drawn as a flower, no seat/deity context |
| Parrot (original, flat, 4 shapes) | About panel, truck texture | |
| Paisley / mango shape | Card corners, dividers | |
| Marigold garland + tassels | Nav underside, hero truck roof | Swing animation (CSS + vertex shader) |
| Mirror chips (shisha) | One corner per card | Light sweep on hover |
| Steel plate / paper cone / kulhad | Icons, card illustrations | |

**Never:** Taj Mahal, elephants, snake charmers, turbans or caricatures of people, deities or
religious symbols (Om, swastika-like motifs, Ganesha), Bollywood likenesses, the Indian flag,
"curry house" clichés, fake-Indian Latin fonts, or Indian-language script while
`nativeScriptConfirmed` is false.

## Color tokens (`src/theme/tokens.css`)

| Token | Hex | Use |
|---|---|---|
| `--chai-cream` | #FFF4E0 | Page background |
| `--ink` | #1C1530 | Body text (contrast on cream ≈ 16:1) |
| `--marigold` | #FFA41B | Trims, garlands, highlights |
| `--chili` | #D7261E | Primary button, lettering shadow (cream on chili ≈ 4.9:1) |
| `--peacock` | #0E7C86 | Secondary button, panels (cream on peacock ≈ 4.8:1) |
| `--magenta` | #C3177E | Accents, review panels |
| `--leaf` | #3BA55C | Leaves, chips (decorative only) |
| `--mango` | #FFC93C | Panels, rating rosette |
| `--truck-blue` | #1F4FBF | Truck body, nav plate |
| `--ink-soft` | #4A3F5C | Secondary text (≈ 8:1 on cream) |

Saturated colors appear only on panels, borders and large lettering. Body text is always `--ink`
or `--ink-soft` on cream, or cream on a dark panel. Status is never shown by color alone: every
chip and badge has a text label, and flags have an icon plus text.

## Typography

| Role | Family | Scale (clamp) |
|---|---|---|
| Display (truck lettering) | Rozha One | H1 `clamp(3rem, 11vw, 8.5rem)`, H2 `clamp(2.2rem, 6vw, 4rem)` |
| Plates | Bungee | 0.75–1rem, letter-spacing .06em |
| Handwritten notes, reviews | Kalam | 1.05–1.35rem |
| Body | Baloo 2 | 1.0625rem / 1.6, small 0.9rem |

Rozha One, Kalam and Baloo 2 also cover Devanagari, so a script can be added later. None is
added now. Fonts are self-hosted from `@fontsource` (Latin subset only), so there is no
third-party font request and no layout shift (`font-display: swap` + fallback metrics).

**Painted lettering recipe:** fill cream or mango, `-webkit-text-stroke` in ink, then stacked
`text-shadow` (chili 3px, ink 6px, soft 10px blur). The H1 paint-on effect is: stroke draws in
(SVG text `stroke-dasharray`), fill fades in, and the shadow drops in, all within 1.1 s total.

## Layout and texture

- Warm cream base with a painted-metal noise texture (SVG turbulence, opacity 0.05).
- Each major section is a `Panel`: a thick 2-color painted border, scalloped top trim and an
  optional garland. Max content width is 1200px.
- Cards are truck-art panels with chevron borders, scalloped corners (CSS mask) and a mirror chip
  in the top-right corner.
- Buttons are painted plates (chili or peacock) with cream Bungee lettering, an ink outline and a
  4px offset drop shadow. On press they do a "honk" squash (scale 1.06, 0.94 for 180ms).
- Tap targets are at least 44px. Focus rings are 3px mango with an ink offset ring, visible on
  every surface.

## Motion

| Moment | Spec |
|---|---|
| Hero load | Truck rolls in from the right (600ms, spring overshoot = bounce), garlands swing, lettering paints on |
| Section reveal | rise 24px + fade, 450ms, once |
| Serving window | slides open as the hero scrolls 0–30% (3D), steam/spice particles puff |
| Card hover | mirror chip glint (sweep 500ms) + wobble ±1.2° (400ms) |
| Button press | honk squash 180ms |
| Ambient | garland sway 3–4s loop, tassels, spice dust |

All motion is under 600ms except ambient loops. With `prefers-reduced-motion`, everything is
static: the truck is already parked, garlands are still, the 3D canvases are replaced by posters,
and Burger Lab shows two labelled still images.

Audio: an optional tiny horn (WebAudio-synthesised, no file) on the logo. It is off by default,
with a visible labelled mute/unmute toggle in the nav. Audio never autoplays.

## 3D plan

All geometry is procedural (box, cylinder, lathe and extrude). There are no external models.
Truck-art textures are drawn once with Canvas 2D into a single 2048×1024 atlas, then cached
as a `CanvasTexture` that all materials share.

### Hero — "Truck at golden hour" (`TruckScene`)
- **Truck:** body (rounded box), cab, wheels (cylinders), chrome bumper/trim (metalness 1),
  roof rack, fold-up serving window with an awning that rotates open on scroll, and an atlas-painted
  side panel with scallops, flowers, parrots, stripes and "PAPA MASALA".
- **Garland:** instanced marigold spheres (≈ 90) along the roof edge, with a custom
  `onBeforeCompile` vertex sway. There are tassels at each end.
- **String lights:** 24 instanced emissive bulbs, with bloom.
- **Counter:** a paper cone of fries (lathe + instanced sticks), a mango shake glass (lathe,
  transmission-free transparent material, instanced droplets), and a steel plate with pakoda
  (instanced deformed icospheres).
- **Spice dust:** 120 instanced particles drifting up from the fries.
- **Ground:** dark asphalt plane, `MeshReflectorMaterial` disabled (too costly), replaced by a
  rough physical material plus fake light-pool decals under the bulbs. There are two picnic stools.
- **Lighting:** directional key #FFB55E, hemisphere fill #4FB3BF / ground brown, ACES Filmic.
- **Interaction:** pointer parallax (desktop) and device tilt (mobile, with a "Tilt" button that
  asks iOS for permission). Hovering a counter item shows its name tag.

### Burger Lab (`BurgerScene`)
- 5 layers: top bun (lathe dome + sesame instancing), sauces (thin wavy disc), noodles
  (instanced tube curves), tikki (bevelled cylinder), bottom bun.
- A single `progress` value (0 = exploded, 1 = stacked) is driven by scroll, drag, a range
  slider, and the ←/→ keys. Each label is an HTML overlay with a leader line.
- A screen-reader summary lists the layers in order. There is a 2D SVG fallback with the same
  slider for no-WebGL, and two labelled stills for reduced motion.

### Favorites pedestal (`PedestalScene`)
- A spinning stainless steel plate on a short column. It swaps between procedurally modeled
  items: tikka burger, kathi roll in a paper wrap, masala fries cone, fish pakoda with a chutney
  cup, mango shake, and the noodle tikki burger. The item is selected by the active card.

### Performance budget
- Each Canvas is `React.lazy` and mounted only when in view (IntersectionObserver). It is
  paused (`frameloop="never"`) when offscreen and set to `demand` when idle.
- DPR is capped at `[1, 1.75]`. Total is about 45k triangles.
- A WebP poster renders instantly in the same box (fixed aspect ratio, so there is no CLS) and
  cross-fades to the canvas once it is ready.
- No WebGL, or `navigator.hardwareConcurrency <= 2` / save-data: posters only, plus the 2D SVG
  Burger Lab.

## Section map

0. Notice banner (only when `notice` is set; dismissible; scalloped)
1. Nav (logo plate, anchors, horn toggle) + mobile bottom bar (Call · Directions · Order*)
2. Hero (3D truck, H1, sub-line, CTAs, rating rosette)
3. Truck favorites (6 cards + pedestal)
4. Burger Lab
5. Menu board
6. About
7. Reviews (mudflap cards, rotating pairing rule)
8. Visit (map, address copy, Plus Code, hours, service chips, phone)
9. Footer (NAP, notes, concept line, scalloped trim + HORN OK PLEASE plate)

\* Order is hidden until `orderUrl` is set.

## Implementation notes (as built)

- **Hero poster = two layers.** `hero-*.webp` (sky, trees, ground) plus `hero-*-truck.webp` (truck
  only, transparent). The truck layer does the CSS roll-in with a bounce on first paint. The 3D
  scene loads after the first visitor interaction and cross-fades in, already parked, at the same
  camera framing. That keeps Lighthouse TBT near zero.
- **Mobile/tablet (< 900px):** the copy comes first. The truck sits in its own 5:6 block below, with a
  masked fade into the sky, so the stacked copy never hides it. The camera fits the truck's width to
  the canvas aspect.
- **Contrast:** painted lettering on cream uses chili or truck-blue fills (≥ 4.5:1). Cream fill
  is used only on the hero sky and dark panels.
- **Reviews:** the stars row was dropped from review cards. Per-review star ratings aren't in the
  source data, so the cards carry a "GOOGLE REVIEW" plate instead.
- **Handwritten note** reads "Hungry for more? Ask at the window for the full menu." "Extra
  spicy? Just ask!" implied an unconfirmed service.
- **Motion** is the current name of Framer Motion (`motion/react`).
- **Lookup of posters:** `?capture=1` (dev only) re-renders every scene and writes all posters + OG image.
