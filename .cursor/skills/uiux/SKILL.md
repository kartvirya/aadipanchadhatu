---
name: uiux
description: >-
  Aadi Panchadhatu storefront UI/UX standards — dark/light jewelry theme, gold
  accent system, accessibility, and component patterns. Use when designing,
  styling, or improving pages, components, layout, colors, typography, or
  interaction for this Next.js e-commerce site.
---

# Aadi Panchadhatu UI/UX

## Brand

- **Name:** Aadi Panchadhatu Collection
- **Product:** Traditional Panchadhatu jewelry & spiritual ornaments (Nepal)
- **Tone:** Sacred heritage, artisan craftsmanship, timeless elegance

## Theme System

- Themes: `data-theme="dark"` (default) | `data-theme="light"` on `<html>`
- Toggle: `ThemeToggle` in header; persisted in `localStorage` key `aadi-theme`
- CSS variables in `src/app/css/style.css` (`--aadi-*`)
- Storefront wrapper: `.aadi-storefront` on site layout

### Dark (default)

| Token | Value | Use |
|-------|-------|-----|
| ink | `#0A0A0F` | Page background |
| surface | `#12121A` | Sections |
| surface-elevated | `#1A1A24` | Cards |
| gold | `#C9A227` | CTAs, accents |
| cream | `#F5F0E6` | Headings |

### Light

| Token | Value | Use |
|-------|-------|-----|
| ink | `#FAF7F2` | Warm ivory background |
| surface | `#F3EDE3` | Sections |
| surface-elevated | `#FFFFFF` | Cards |
| text | `#1A1814` | Headings |
| text-muted | `#5C5650` | Body |

## Typography

- **Display:** Cormorant Garamond (`font-display`) — hero, section titles
- **Body:** DM Sans (`font-dm-sans`)
- **Devanagari:** Noto Sans Devanagari (`font-devanagari`) — Sanskrit labels

## Component Classes

Use existing `.aadi-*` utilities — do not invent parallel button/card systems:

| Class | Purpose |
|-------|---------|
| `.aadi-btn-primary` | Gold gradient CTA |
| `.aadi-btn-outline` | Gold border secondary |
| `.aadi-card` | Product/content card |
| `.aadi-section-title` | Section heading |
| `.aadi-section-eyebrow` | Uppercase gold label |
| `.aadi-metal-chip` | Five-metal badge pill |
| `.aadi-ornament-border` | Gradient gold border |
| `.aadi-divider` | Gold gradient rule |

## UX Rules (priority)

1. **Contrast:** 4.5:1 minimum for body text in both themes
2. **Touch targets:** 44×44px minimum (buttons, nav, theme toggle)
3. **Focus:** Visible `focus-visible:ring-2 ring-gold/50` on interactive elements
4. **Loading:** Skeleton/shimmer for lists; never blank white flash in dark mode
5. **CMS fallbacks:** Use `safeCmsLoad` + static defaults when DB unavailable
6. **Icons:** Lucide React only — no emoji as UI icons
7. **Motion:** 150–300ms transitions; respect `prefers-reduced-motion`
8. **Images:** `loading="lazy"` below fold; meaningful `alt` text

## Page Patterns

- **Hero:** `font-display`, `aadi-section-eyebrow`, `aadi-btn-primary`
- **Product grids:** `aadi-card` via `ProductItem`
- **Trust/features:** Icon in gold circle + title + short description
- **Empty states:** Friendly copy in `aadi-card`, not bare text

## Anti-patterns

- Legacy `text-blue` / electronics copy ("smartphones", "SB Vision")
- Hardcoded `#158dcb` SVG strokes — use `currentColor` or gold
- Server pages that throw when `DATABASE_URL` is missing — use `safeCmsLoad`
- Light-gray-on-white in light mode without checking contrast

## Key Files

- `src/app/css/style.css` — theme tokens & components
- `tailwind.config.ts` — color extensions (gold, copper, brass)
- `src/context/ThemeContext.tsx` — theme state
- `src/lib/cms/safe-cms-load.ts` — resilient CMS loading
