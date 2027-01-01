---
name: Rightly Minimal Workspace
colors:
  canvas: '#fbf8ee'
  panel: '#eae4d3'
  panel-soft: '#f2ede0'
  surface-lowest: '#ffffff'
  hairline: '#dfd8c6'
  ink: '#1b1b18'
  muted: '#5e5a50'
  outline: '#8d8677'
  accent-yellow: '#f6b72e'
  accent-yellow-hover: '#e5a61e'
  accent-violet: '#7b5fc7'
  accent-violet-deep: '#5b41a8'
  accent-violet-soft: '#efeaf9'
  success: '#2f6f4f'
  error: '#ba1a1a'
typography:
  display: Inter Tight (600/700, tight tracking -0.02em)
  body: Inter (400/500/600/700)
radius:
  default: 4px
  pill: 9999px
---

## Aesthetic Direction

Calm, flat, minimalist workspace on a warm cream canvas (`#fbf8ee`). High legibility and low visual clutter for citizens navigating sensitive legal and mental-health support in Bangladesh.

- **Flat tonal surfaces over heavy chrome:** Primary sections sit on the canvas or soft beige panels (`#eae4d3` / `#f2ede0`) separated by generous whitespace and hairline rules (`#dfd8c6`), never thick drop shadows.
- **Restrained accents:**
  - **Ink (`#1b1b18`):** Primary action buttons (with trailing `↗`), headings, active icons.
  - **Yellow (`#f6b72e`):** Featured support card, emergency safety card, completion badges. Always paired with dark ink text.
  - **Violet (`#7b5fc7` / `#5b41a8`):** Active navigation states, progress bar, accent card, status dots.
  - **Red (`#ba1a1a`) / Green (`#2f6f4f`):** Reserved strictly for danger/error/quick exit and verified/success states.
- **Safety always visible:** The persistent Crisis Bar (`999`, `109`, Kaan Pete Roi, and `Quick Exit`) remains pinned at the top of every route.

## Components

- **Buttons:** Primary (ink `#1b1b18` + white text, optional `ArrowUpRight`), Accent (yellow `#f6b72e` + ink text), Secondary (beige `#eae4d3` + ink), Outline (white + hairline), Danger (red `#ba1a1a`).
- **Tag Pills:** White pill with hairline border and small colored status dot (`yellow`, `violet`, `neutral`, `success`, `danger`).
- **Stat Chips:** Compact white pill for real live metrics (verification status, upcoming meetings count).
- **Progress Bar:** Thin violet fill on a beige track with numeric percentage.
- **Step Tiles:** Square icon tile; dark fill + yellow check badge when complete, outlined when current, muted when upcoming.
