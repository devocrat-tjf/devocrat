---
name: DEVOCRAT
description: A gold-and-black night-sky universe whose twelve planets open twelve complete design worlds.
colors:
  deep-space: "#090a12"
  void-black: "#05060c"
  observatory-panel: "#131522"
  starlight-white: "#f5f5fb"
  devocrat-gold: "#d4ad35"
  brass-shadow: "#9b7716"
  ivory-cream: "#f3ead6"
  parchment-ivory: "#e9e1cf"
  hairline: "#ffffff20"
typography:
  intro-display:
    fontFamily: "Orbitron, sans-serif"
    fontSize: "clamp(4.2rem, 15vw, 10rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
  intro-headline:
    fontFamily: "Josefin Sans, sans-serif"
    fontSize: "clamp(1.3rem, 3vw, 2.4rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.32em"
  title:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "1.55rem"
    fontWeight: 400
    lineHeight: 1.05
  body:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Share Tech Mono, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.14em"
  reading-headline:
    fontFamily: "Georgia, serif"
    fontSize: "clamp(24px, 4vw, 34px)"
    fontWeight: 700
    lineHeight: 1.25
rounded:
  panel: "14px"
  card: "22px"
  pill: "999px"
spacing:
  edge: "14px"
  label-x: "16px"
  hint-x: "16px"
components:
  pill-button:
    backgroundColor: "#05060ccc"
    textColor: "#cfc6b0"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
  pill-button-hover:
    backgroundColor: "#05060ccc"
    textColor: "{colors.ivory-cream}"
    rounded: "{rounded.pill}"
  hint-pill:
    backgroundColor: "#05060ccc"
    textColor: "{colors.parchment-ivory}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "9px 16px"
  planet-label:
    backgroundColor: "#070912d9"
    textColor: "{colors.starlight-white}"
    typography: "{typography.title}"
    rounded: "{rounded.panel}"
    padding: "12px 16px 13px"
    width: "260px"
  text-version-panel:
    backgroundColor: "#05060cf2"
    textColor: "{colors.parchment-ivory}"
    typography: "{typography.body}"
    width: "760px"
  close-button:
    backgroundColor: "#0b0c14"
    textColor: "{colors.ivory-cream}"
    rounded: "{rounded.pill}"
    size: "40px"
  fallback-planet:
    textColor: "{colors.starlight-white}"
    rounded: "{rounded.pill}"
    width: "140px"
---

# Design System: DEVOCRAT

## Overview

**Creative North Star: "The Gilded Observatory"**

DEVOCRAT is a night-sky gallery in black and metallic gold. The visitor arrives through a galaxy, is greeted ("Hoi", then "Welcome to DEVOCRAT Universe"), and lands in a 3D solar system where every planet is a door to a different studio. The shell is the observatory: deep space, gold dust, gold-edged glass. Each world behind a planet is a complete site in its own visual language, and nothing from the shell leaks into it except the DEVOCRAT wordmark and the way back.

The shell is a **playful frame**. It invites touch and play: planets spin under the pointer, labels glow in each planet's own colour, pills light up gold on hover, and the intro is theatre. It stays dark so the planet art and the worlds carry the colour, but it is never inert. Depth comes from **glow on black**: soft gold and accent halos on near-black glass, not grey drop shadows.

The twelve worlds are the proof of range, and every one is fully committed to its own style. The system below therefore has two layers: the **shell tokens** in the frontmatter, and a **world register** (in Colors and Typography) that records each world's own palette, font and corner language.

**Key Characteristics:**
- Deep-space black (`deep-space`, `void-black`) with metallic gold (`devocrat-gold`) as the one shell accent.
- Ivory text on black; gold for lines, borders, loading states and the wordmark's DEV.
- Glow on black: halos and accent-tinted borders, never flat grey shadows.
- Mono uppercase labels for instructions, serif display for names, Orbitron and Josefin Sans for the intro.
- Twelve worlds, twelve independent visual systems; the shell never restyles them.

## Colors

A night sky lit by one metal: deep blue-black grounds, ivory text, and gold used for every brand and interactive accent.

### Primary
- **DEVOCRAT Gold** (`devocrat-gold`): the brand metal. Cursor colour, loading text, pill borders (at 25% alpha at rest, full on hover), the text version's section headings and the DEV half of the wordmark on dark worlds.
- **Brass Shadow** (`brass-shadow`): the darker gold used for DEV in the world wordmark on light worlds, where full gold would wash out.

### Neutral
- **Deep Space** (`deep-space`): page ground, browser theme colour and favicon field.
- **Void Black** (`void-black`): the base under translucent pills, hint bars and the text-version panel (used at 80% and 95% alpha).
- **Observatory Panel** (`observatory-panel`): raised surfaces on the shell.
- **Starlight White** (`starlight-white`): planet names and high-emphasis text.
- **Ivory Cream** (`ivory-cream`): headings and strong text in the text version; hovered pill text; OCRAT on dark backgrounds.
- **Parchment Ivory** (`parchment-ivory`): body text in the text version and the hint bar.
- **Hairline** (`hairline`): thin dividers on dark surfaces.

### World register

Each world sets its own tokens on `#worldView.theme-<id>`. These are the live values (the later V2 blocks in `css/style.css` override the first set where both exist).

| World | Ground | Ink | Accent | Second accent | Corners | Body font |
|---|---|---|---|---|---|---|
| Modern | #f6f7fc | #14142b | #5b4ff5 | #10b8a6 | 20px | Space Grotesk |
| Elegant | #f6f0e6 | #2b211c | #a8834a | #b8955a | 0 | Jost 300 (Cormorant Garamond display) |
| Hospital | #f3fbfb | #123447 | #0b95a6 | #2f7de1 | 18px | Nunito |
| Salon | #fbf4f1 | #1f2a44 | #c9a24a | #d4607c | 18px | Jost (Playfair Display display) |
| Illustrative | #fdf6e3 | #243b4a | #e76f51 | #2a9d8f | 14px | Patrick Hand (Caveat display) |
| Mandala | #fff4e0 | #2a1f4d | #c8391f | #0b7a7c | 14px; cards 44px 6px | Nunito (Yatra One display) |
| Interior | #ece5d9 | #38372f | #66765a | #b08560 | 60px 60px 6px 6px (arches) | DM Serif Display |
| Architect | #0d3b6e | #eaf3ff | #ffffff | #8bbcff | 0 | Space Grotesk (Share Tech Mono labels) |
| Funny | #fff3b0 | #2b1b3d | #ff5d8f | #3ec6e0 | 20px | Fredoka |
| Kids | #e8f6ff | #1d3b63 | #ff7a1a | #7ac943 | 28px | Baloo 2 (Fredoka display) |
| Automotive | #0e0e10 | #f2f2f2 | #e10600 | #ffb400 | 0 | Oswald |
| Futuristic | #05060f | #d6f6ff | #00e5ff | #ff2bd6 | 0 | Rajdhani (Orbitron display) |

Automotive also opens as the drivable 3D page `drive.html`; Hospital opens the walk-through `hospital.html`. Their in-world screens follow the DEVOCRAT OS rule below.

### Named Rules

**The One Metal Rule.** On the shell, gold is the only accent. Each planet's label may glow in that planet's own colour, but buttons, borders, loaders and brand marks are gold.

**The Wordmark Rule.** Wherever "DEVOCRAT" appears, DEV is metallic gold (a gold gradient, never flat yellow) and OCRAT is black on light grounds or ivory cream on dark grounds. Never the reverse. The logo file only gives the letter shape; CSS paints the colours through it. On the universe, DEV uses the `--gold-metal` gradient and OCRAT ivory. In the worlds, DEV is a metallic band built around `--logo-dev` (`brass-shadow` on light worlds, `devocrat-gold` on Architect, Automotive and Futuristic, a light gold on Salon). OCRAT is set by `--logo-ocrat`: black by default, ivory cream (#f3ead6) on the dark headers of Salon, Architect, Automotive and Futuristic.

**The DEVOCRAT OS Rule.** Screens shown inside 3D worlds (reception monitors, lobby TVs, kiosks, signs) use the DEVOCRAT OS theme: black with metallic gold and ivory cream, gold Art Deco lines, Cinzel for titles, Lexend for UI text. A screen that shows a prototype keeps that app's own theme.

## Typography

**Display Font:** Orbitron (intro greeting only) and DM Serif Display (planet names), with Georgia as fallback
**Body Font:** Space Grotesk (shell default), with system sans as fallback
**Label/Mono Font:** Share Tech Mono

**Character:** A sci-fi greeting (Orbitron), an engraved-sign serif for names, and a control-room mono for instructions. The text version switches to Georgia and the system sans for calm, long-form reading.

### Hierarchy
- **Intro display** (800, clamp(4.2rem, 15vw, 10rem), 1): the single word "Hoi". Its tracking opens from 0.08em to 0.35em as it leaves.
- **Intro headline** (600, clamp(1.3rem, 3vw, 2.4rem), 1, 0.32em, uppercase): "Welcome to" and "Universe" around the logo. "Universe" is gold (#f2c94c) with wider 0.5em tracking.
- **Title** (400, 1.55rem, 1.05): the planet name in the label card.
- **Body** (400, 16px, 1.65): the text version, measure capped by its 760px column.
- **Label** (400, 10-11px, 0.14-0.24em, uppercase): the hint bar, the label's world line and its "Click to enter" line.
- **Reading headline** (700 Georgia, clamp(24px, 4vw, 34px), 1.25): the text version's h1; its h2s are gold 21px Georgia.

Each world brings its own type pairing (see the world register); the shell's fonts never appear inside a world unless that world chose them.

### Named Rules

**The Mono-for-Instructions Rule.** Share Tech Mono is reserved for instructions and metadata (how to move, which world, how to enter). Names and content never use it on the shell.

## Layout

The shell is a single full-viewport stage: the WebGL canvas fills it, and every piece of UI floats above it. The text-version pill sits fixed at the top-left, 14px from the edges (respecting safe-area insets). The hint bar is centred at the bottom, 18px up or above the safe area, as wide as its content up to the viewport minus 32px. The planet label is positioned in script next to the hovered or focused planet: beside it in landscape, above it (or below when there is no room) in portrait.

The text version is a fixed full-screen reading layer with a centred 760px column, 56px top and 64px bottom padding, and 16px side padding.

Breakpoints in use: 560px is the main phone breakpoint (world nav compacts, the wordmark shrinks from 150px to 104px, fallback planets drop from four to three columns); 900px and 1050px handle tablet layouts in the worlds; 420px, 600px, 650px and 760px are one-off adjustments.

### Named Rules

**The Floating UI Rule.** Nothing on the shell takes space from the universe. Every control floats over the canvas and can be hidden while the camera moves (the text-version pill fades out while flying into a world).

## Elevation & Depth

Depth on the shell is **glow on black**. Panels are translucent near-black glass with a backdrop blur, a border tinted by the accent, and a soft halo in the same colour. The planet label carries a three-part shadow: a 1px dark ring, a long soft drop (0 14px 40px) and an accent glow (0 0 30px at 25%). The intro text sits on stacked black text-shadows with a faint gold halo so it reads over any part of the galaxy.

### Shadow Vocabulary
- **Label glow** (`box-shadow: 0 0 0 1px #0006, 0 14px 40px #000a, 0 0 30px color-mix(in srgb, var(--pl), transparent 75%)`): the planet label card.
- **Intro lift** (`text-shadow: 0 3px 8px #000, 0 0 30px #000, 0 0 60px #000c, 0 0 90px #d4ad3555`): the "Hoi" greeting.
- **Logo lift** (`filter: drop-shadow(0 3px 4px #000) drop-shadow(0 0 26px #000) drop-shadow(0 0 34px #d4ad3566)`): the DEVOCRAT logo on the universe.

### Named Rules

**The Glow-Matches-Its-Owner Rule.** A glow is always the colour of what it belongs to: a planet's label glows in that planet's accent, brand elements glow gold. No neutral grey shadows on the shell.

## Shapes

Round and soft on the shell: pills (999px) for every button and bar, 14px corners on the planet label, circles for the close button and the fallback planets, and a 22px card radius as the shell default. Borders are 1px and tinted, never solid white. Each world has its own corner language (from sharp 0 on Architect, Automotive and Futuristic to arches on Interior and leaf corners on Mandala); see the world register.

## Components

### Buttons
Small, round and quietly gold until touched.
- **Shape:** fully rounded pill (999px).
- **Pill button:** translucent void black (80%), muted ivory text (#cfc6b0), 11px system sans, a gold border at 25% alpha, 80% opacity at rest. Prefixed with a small ✦ mark added by `js/effects.js`.
- **Hover / Focus:** full opacity, full gold border, ivory cream text. On touch screens the pill is at least 44px tall.
- **Close button:** a 40px circle, dark (#0b0c14), ivory ✕, gold border at 40%. It stays pinned to the top of the text version while it scrolls.

### Planet Label (signature)
The card that names a world when its planet is hovered, tapped or focused.
- **Corner Style:** 14px.
- **Background:** #070912 at 85% with a 10px backdrop blur.
- **Border and glow:** 1px in the planet's accent (`--pl`) at 65%, plus the label glow above.
- **Content:** mono world line ("WORLD 08 · STRUCTURE & VISION") in the accent, the name in DM Serif Display, a 12.5px description in #c9cbe0, and a mono action line ("Click to enter ↗", "Tap again to enter ↗" or "Press Enter to open ↗").
- **Width:** 190px to 260px.

### Hint Bar
A pill centred at the bottom: void black at 80%, gold border at 25%, ivory mono uppercase text at 0.14em, telling the visitor how to drag, hover and enter. It fades in after the intro.

### Text Version Panel
A full-screen reading layer (void black at 95%) opened by the "About DEVOCRAT · text version" pill or `#about-devocrat`. A 760px column, Georgia headings in ivory and gold, a gold kicker, gold links (#e8c766) and a footer divided by a faint gold rule.

### Fallback Planets
When 3D cannot start: a centred logo, a short message and a grid of round planet buttons (4 columns, 3 under 560px), each a radial gradient in its world colour with white text.

## Do's and Don'ts

### Do:
- **Do** keep the shell on deep-space black (#090a12 / #05060c) with gold (#d4ad35) as its only accent.
- **Do** write DEVOCRAT with DEV in metallic gold and OCRAT in black or ivory, everywhere.
- **Do** make glows match their owner: planet accent for planet labels, gold for brand elements.
- **Do** keep shell controls as floating pills that can step aside while the camera moves.
- **Do** keep every world fully in its own register; when two worlds would share an effect, build a separate variant for each.
- **Do** use the DEVOCRAT OS theme (black, gold, ivory, Art Deco lines, Cinzel, Lexend) for screens inside 3D worlds.

### Don't:
- **Don't** put the shell's gold, pills or mono labels inside a world that did not choose them.
- **Don't** reverse the wordmark (dark DEV with gold OCRAT) or fill DEV with flat yellow.
- **Don't** use neutral grey drop shadows on the shell; depth there is glow on black.
- **Don't** let a shell control cover a planet or the universe permanently.
