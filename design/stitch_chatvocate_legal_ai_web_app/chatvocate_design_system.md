---
name: "CHATVOCATE Editorial Legal Archive"
description: "Dark, monochrome, editorial design system for CHATVOCATE, an AI legal assistant for the Indian Penal Code."
---

## Overview

CHATVOCATE pairs the quiet gravitas of a museum archive with the clarity of a legal reference desk. Every screen is built on deep charcoal grounds, warm cream typography, thin hairline dividers, and halftone-dithered monochrome imagery. The interface is calm, serious, and unhurried—free of startup gloss, gradients, glassmorphism, neon accents, or decorative stock icons.

## Colors

The palette is strictly monochrome and warm-neutral: pitch charcoal backgrounds, subtle tonal surface steps, warm cream ink, and muted stone secondary text. Semantic red and green are reserved exclusively for small inline validation and status text.

- **Background (`background`):** `#0E0E0E` primary canvas ground.
- **Surface (`surface`):** `#171717` for cards, panels, and floating controls.
- **Raised Surface (`surface-raised`):** `#1F1F1F` for assistant chat bubbles and elevated inputs.
- **Primary (`primary`):** `#E9E2D3` warm cream for primary text, headlines, and primary button fills.
- **Secondary (`secondary`):** `#8F8B82` muted stone for metadata, captions, and supporting copy.
- **Outline (`outline`):** `#302E2B` subtle hairline divider approximating 14% cream opacity over `#0E0E0E`.
- **Error / Success (`error`, `success`):** `#D9625B` and `#7FB88A`, used sparingly for form validation and status messages.

```yaml
colors:
  background: "#0E0E0E"
  on-background: "#E9E2D3"
  surface: "#171717"
  on-surface: "#E9E2D3"
  surface-raised: "#1F1F1F"
  on-surface-raised: "#E9E2D3"
  primary: "#E9E2D3"
  on-primary: "#0E0E0E"
  secondary: "#8F8B82"
  on-secondary: "#0E0E0E"
  outline: "#302E2B"
  error: "#D9625B"
  on-error: "#0E0E0E"
  success: "#7FB88A"
  on-success: "#0E0E0E"
```

## Typography

Three typographic voices structure every page:

1. **Instrument Serif (Italic):** High-contrast editorial serif in italic, uppercase for hero display titles and section headings.
2. **JetBrains Mono:** Uppercase monospace with wide tracking for navigation links, section numbers (`01`–`08`), buttons, metadata, and source chips.
3. **Inter:** Clean sans-serif for body copy, legal explanations, and all AI chat responses. Never use monospace for long-form prose or chat answers.

All UI icons use thin-stroke inline SVGs (`1.25px` stroke) rather than icon fonts or filled circular badges.

```yaml
typography:
  display-lg:
    fontFamily: "Instrument Serif"
    fontSize: 72px
    fontWeight: 400
    lineHeight: 76px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Instrument Serif"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 52px
    letterSpacing: -1px
  display-md-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Instrument Serif"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "JetBrains Mono"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.5px
  headline-sm:
    fontFamily: "Instrument Serif"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 1.5px
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 1.5px
  label-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 10px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 1.2px
```

## Layout & Spacing

Desktop layouts target `1440px` (`max-w-[1280px]` inner reading and editorial grid) with generous side margins (`48px`), asymmetric image-and-text splits, and `1px` horizontal rules between numbered sections. Mobile layouts target `390px` with `20px` side padding, single-column stacking, and `-mobile` display tokens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  section-lg: 96px
  page-margin: 48px
```

## Elevation & Depth

Flat tonal architecture with zero drop shadows, zero blur/glassmorphism, and zero gradients. Hierarchy is established strictly through surface stepping (`#0E0E0E` → `#171717` → `#1F1F1F`), `1px` hairline borders (`border-outline` or `border-primary/15`), and subtle analog film grain overlays on hero and full-bleed dark areas.

## Shapes

Rectangular, architectural geometry with minimal corner radii (`2px`–`4px`) on buttons, inputs, cards, and chips. Only the floating chat trigger button uses a full circle (`9999px`).

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 3px
  md: 4px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained and mechanical. Interactive controls respond crisply within `120ms`, drawers and panels enter with a calm deceleration (`220ms`), and loading states use three sequentially blinking small squares rather than bouncing dots.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, precise, scholarly, and transparent. Never use startup buzzwords or exclamation-heavy marketing copy.
- **Capitalization:** Hero display titles and monospace labels/buttons are uppercase; body paragraphs and chat answers use sentence case.
- **Disclaimers:** Always clarify that CHATVOCATE is an educational legal information assistant for the Indian Penal Code, not legal advice or a substitute for a lawyer.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Loading** → `@components/loading.html` — `loading-linear`, `loading-linear-2`, `loading-circular`, `loading-circular-2`, `loading-meter`

## Do's and Don'ts

- **Do:** Use `Instrument Serif` italic for display titles, `JetBrains Mono` uppercase for labels/numbers/buttons, and `Inter` for all readable prose and chat responses.
- **Do:** Use subtle film grain overlays and black-and-white halftone/dithered imagery.
- **Don't:** Use gradients, glassmorphism (`backdrop-blur`), neon colors, navy/gold/blue hues, drop shadows, pill buttons, or stock icons in colored circles.
- **Don't:** Use bouncing dots for loading indicators; always use three blinking squares.
