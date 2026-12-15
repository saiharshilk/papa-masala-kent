# Papa Masala — website

**Live:** https://saiharshilk.github.io/papa-masala-kent/
**Repo:** https://github.com/saiharshilk/papa-masala-kent

A single-page marketing site for **Papa Masala**, an Indian street-food truck at
10610 SE Kent-Kangley Rd, Kent, WA 98030. It is styled after hand-painted Indian highway truck art
("HORN OK PLEASE"). It has a procedural 3D hero truck, a 3D Burger Lab and a spinning
steel-plate favorites pedestal.

> **Status: concept / preview.** The owner hasn't approved the site yet. Until they do, it shows
> a "Concept site" line in the footer and sets `<meta name="robots" content="noindex">`. Both are
> controlled by `isApprovedByOwner` in `src/content/business.ts`.

## Lighthouse (mobile, live URL)

Measured 2026-12-14 with Lighthouse (default mobile emulation, simulated throttling), two runs on the live URL:

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| **97–99** | **100** | **100** | 66 (noindex on purpose) |

LCP 1.5–1.9 s · TBT 30–40 ms · CLS ≤ 0.01

SEO is 66 while `noindex` is on, because that is the point of the flag. With `isApprovedByOwner: true`,
a local build scores **SEO 100**.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/papa-masala-kent/
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at /papa-masala-kent/
```

Stack: Vite + React + TypeScript, Tailwind CSS v4 (tokens in `src/theme/tokens.css`),
Three.js via @react-three/fiber + drei + postprocessing, Motion (formerly Framer Motion).
Design rules live in [DESIGN.md](DESIGN.md).

## Deploy

Push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) builds and publishes to GitHub
Pages in about a minute. You can also run it by hand from the **Actions** tab → *Deploy to GitHub Pages* →
*Run workflow*.

## Everything you'll edit is in one file

**`src/content/business.ts`** holds every fact on the site. Components only read from it.

### Set or clear today's notice (under a minute)

The notice shows a banner at the top of the site. It also replaces the open/closed badge, for
example when the truck is at an event.

1. On GitHub, open `src/content/business.ts` and click the ✏️ pencil.
2. Change
   ```ts
   notice: null as string | null,
   ```
   to
   ```ts
   notice: "Today we're at the Kent Farmers Market until 3 PM" as string | null,
   ```
3. Click **Commit changes** (commit straight to `main`). The site updates in about a minute.
4. To clear it, set it back to `null` and commit.

### Fill in TODOs and flip flags

| Field | What to do |
|---|---|
| `hours` | Fill **all seven days** (`{ open: '11:00', close: '21:30' }` in 24h Pacific time, `null` = closed). The live open/closed badge, the hours table and the JSON-LD `openingHoursSpecification` switch on automatically. Closing after midnight (e.g. `close: '01:00'`) works. |
| `truckMoves` | `true` if the truck moves around. Shows "check the banner for where we are today" in Visit. |
| `orderUrl` | The owner's direct ordering link (Toast, Square, DoorDash…). The Order buttons appear in the hero and the mobile bar. **Never** use Google's session "Order online" link or the sponsored Uber Eats ad. |
| `menu` | Add `price: '$11.99'` to items, add new items, and set `menuIsComplete: true` once the full menu is in. Only categories with items render. |
| `favorites[].descriptor` | Only describe what's confirmed. The noodle tikki burger line stays generic until the owner says what's in it. |
| `dineInDetail` | e.g. `"Picnic tables next to the truck"`. |
| `socials` | e.g. `{ instagram: 'https://instagram.com/…' }`. Also added to JSON-LD `sameAs`. |
| `isApprovedByOwner` | `true` removes the concept footer line and `noindex`. |
| `nativeScriptConfirmed` | Leave `false` unless the owner asks for Hindi/Punjabi/other script. Then add the strings via `src/content/i18n.ts`. |
| ice cream | It appears in Google photo tags only. Add it to `menu` **after** the owner confirms. |

### Add the owner's photos

Never download or hotlink Google Maps photos. Ask the owner for the original files.

1. Export them as WebP (about 1600px wide), put them in `public/photos/`.
2. List them in `business.ts`:
   ```ts
   photos: [{ src: 'photos/truck.webp', alt: 'The Papa Masala truck parked on Kent-Kangley Rd' }],
   ```
   The first photo replaces the "Photo coming soon" placeholder in About.
3. Commit, then add a note about photo ownership to `CREDITS.md`.

### Regenerate the 3D posters

The posters in `public/posters/` and `public/og-image.jpg` are stills of the real 3D scenes.
Visitors see them first, and they're the fallback for reduced motion or no WebGL. After you change a
scene:

```bash
npm run dev
```

Then open `http://localhost:5173/papa-masala-kent/?capture=1` in Chrome and wait for **DONE**.
The dev server writes the files. The capture page doesn't exist in production builds.

## Custom domain later

1. Add a file `public/CNAME` containing just the domain, e.g. `papamasalakent.com`.
2. In `vite.config.ts`, change `base: '/papa-masala-kent/'` to `base: '/'`. In `business.ts`,
   change `site.url` to `https://papamasalakent.com/`.
3. At the DNS provider, create the records:
   - apex: `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www`: `CNAME` → `saiharshilk.github.io`
4. Repo **Settings → Pages**: enter the domain, wait for the certificate, and tick **Enforce HTTPS**.

## How the site stays fast

- The hero shows a two-layer WebP poster instantly. The truck layer rolls in with CSS. The 3D
  bundle loads only after the visitor first moves, touches, scrolls or types. Then it cross-fades
  in at the same framing.
- The Burger Lab and pedestal canvases mount only when scrolled near, and pause offscreen.
- DPR is capped at 1.75, garland/bulbs/particles are instanced, and there's one cached 2048² canvas texture atlas.
- `prefers-reduced-motion` gives static posters and two labelled Burger Lab stills. No WebGL (or
  `?no3d`) gives posters plus a 2D SVG Burger Lab.

## Questions to ask the owner

1. What are your full weekly hours?
2. Is the truck always at 10610 SE Kent-Kangley Rd, or does it move (events, other spots)?
3. Do you have a direct online ordering link (Toast, Square, DoorDash, etc.)?
4. Can you share your current menu with prices?
5. What's in the noodle tikki burger, and which common allergens does it contain, so we can describe it accurately?
6. Is ice cream on the menu?
7. What does "dine-in" look like at the truck (picnic tables, seating)?
8. Would you like a regional style named (e.g. Mumbai, Delhi, Punjabi), or a Hindi/Punjabi/other script on the site? (Totally fine to say no.)
9. Who is "Papa"? Is there a story you'd like told, in your own words?
10. Do you have Instagram, Facebook, TikTok or other social links?
11. May we use your photos? Please send the originals.
12. Would you like this site added as the "Website" on your Google Business Profile?

## License

Code: MIT (see [LICENSE](LICENSE)). The business name, business information and any owner photos
belong to Papa Masala and are **not** covered by the license. See [CREDITS.md](CREDITS.md).
