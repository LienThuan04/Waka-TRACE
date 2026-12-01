# Waka-TRACE — Design System

## Overview

Waka-TRACE's Card Studio and marketing surfaces open in an editorial dark register: a deep indigo navy `{colors.primary}` (`#1b1938`) canvas overlaid with a soft violet-and-sky atmospheric backdrop and a half-bleed floating Waka-TRACE card showcase on the right half. Headlines render in `{typography.display-xxl}` (Inter Variable at 64px / weight 540, substituting for Super Sans VF) with negative tracking, set in white over the indigo. A single pill CTA button anchors the hero — never two, never three.

The body of every page flips to white. `{colors.canvas}` (`#ffffff`) takes over below the hero, with body type in `{colors.ink}` (`#292827` — a slightly warm dark grey, never pure black) and feature/studio rows alternating between white and `{colors.canvas-soft}` (a barely-tinted off-white). Theme gallery cards sit on this white surface; the active or featured theme tile inverts to the indigo navy, completing the brand's binary polarity.

Every page closes with a **deep-teal CTA band** (`{colors.surface-teal-deep}` — `#0e3030`). The teal is a single chromatic interlude: rich, almost-black green-blue, that breaks up what would otherwise be an indigo/white-only page. The teal band always contains the closing CTA in `{typography.display-lg}` paired with a single white button (`button-on-teal`).

Typography runs **Inter Variable** (substituting for Super Sans VF) at unusual mid-weights (`460`, `540`, `600`). The variable axes let the brand pick precise sub-default weights that read as warmer and more human than typical `400/500/700` SaaS scales. Display sizes use negative letter-spacing of `-1.32px` to `-0.315px` depending on size; line-heights are unusually tight (`0.96` on 48–64px display).

**Key Characteristics:**
- Three-canvas system: indigo navy (`{colors.primary}`) for hero, white (`{colors.canvas}`) for body & Card Studio, deep teal (`{colors.surface-teal-deep}`) for closing CTA.
- Half-bleed floating Waka-TRACE card showcase in the hero with violet-sky atmospheric backdrop.
- Single CTA per band; the Studio and landing bands never crowd actions.
- Inter Variable at sub-default weights (`460`, `540`, `600`) — the brand's typographic warmth signature.
- Tight line-heights (`0.96`) on display sizes — vertical compression as editorial density.
- Off-warm-grey body ink (`#292827`) — never pure black; the brand's quiet warmth.
- Pill-shaped on-hero CTA in pale violet (`{colors.surface-violet-soft}`); rounded-rectangle CTAs (`8px`) everywhere else.

## Colors

> **Source pages:** `/` (Card Studio & Hero Showcase), `/live/[username]` (Live Embed Wrapper), and `/api/[username]` (Default `editorial` SVG Card).

### Brand & Accent
- **Primary Indigo Navy** (`{colors.primary}` — `#1b1938`): The brand's primary surface and CTA color. Hero canvas, filled rounded-rectangle button, active/featured theme tile.
- **Indigo Deep** (`{colors.primary-deep}` — `#0e0c1f`): Pressed-state lift / deeper navy used in hero gradient stops.
- **Surface Violet Soft** (`{colors.surface-violet-soft}` — `#c9b4fa`): The hero pill-button fill — pale violet over the indigo canvas. Also appears in atmospheric backdrops.
- **Surface Teal Deep** (`{colors.surface-teal-deep}` — `#0e3030`): The signature closing-CTA band color. Rich green-blue, almost black.
- **Surface Teal Mid** (`{colors.surface-teal-mid}` — `#155555`): Slightly lifted teal for nested chrome inside the closing band.

### Surface
- **Canvas** (`{colors.canvas}` — `#ffffff`): Default body and Studio background.
- **Canvas Soft** (`{colors.canvas-soft}` — `#fafaf8`): Barely-warm off-white for alternating Studio control sections and feature rows.
- **Hairline** (`{colors.hairline}` — `#e8e4dd`): 1px borders, slightly warm grey.
- **Hairline Dark** (`{colors.hairline-dark}` — `#3f3a52`): 1px borders on dark surfaces and outline CTAs.

### Text
- **Ink** (`{colors.ink}` — `#292827`): Default body text. Warm dark grey, never pure black.
- **Ink Mute** (`{colors.ink-mute}` — `#73706d`): Secondary text, captions, control descriptions.
- **Ink Faint** (`{colors.ink-faint}` — `#9a9794`): Tertiary / disabled text, subtle placeholders.
- **On Primary** (`{colors.on-primary}` — `#ffffff`): Text on dark navy / teal surfaces.
- **On Dark Mute** (`{colors.on-dark-mute}` — `rgba(255, 255, 255, 0.72)`): Secondary text on dark surfaces.
- **On Dark Faint** (`{colors.on-dark-faint}` — `rgba(255, 255, 255, 0.48)`): Tertiary text on dark surfaces.

### Data Visualization (Card Internals Only)
- Language breakdown bars, ring charts, and activity blocks inside rendered SVG/live cards use curated **GitHub Linguist** language colors (or the user's explicit `accent` hex parameter). Studio chrome outside the preview canvas strictly stays within the Indigo / Violet Soft / Teal / Warm Grey palette.

## Typography

### Font Family

The display and UI tier uses **Inter Variable** (open-source via `next/font/google`, `latin` + `vietnamese` subsets) as the faithful substitute for Super Sans VF, configured at sub-default variable weights (`460`, `540`, `600`). Fallback chain is the system sans-serif stack. System monospace (`ui-monospace`, `SFMono-Regular`, `Menlo`, `Consolas`, monospace) is reserved strictly for embed code snippets and the `terminal` card theme.

Avoid fixed-weight Inter at `400 / 500 / 700` for headings and body — set `font-variation-settings: "wght" 540` for display and `"wght" 460` for body so the in-between weights remain the brand's typographic signature.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-xxl}` | 64px | 540 | 0.96 | 0 | Hero headline |
| `{typography.display-xl}` | 48px | 460 | 0.96 | -1.32px | Section opener on light surfaces |
| `{typography.display-lg}` | 28px | 540 | 1.14 | -0.63px | Sub-section / Studio band / closing CTA title |
| `{typography.display-md}` | 22px | 460 | 1.1 | -0.315px | Card title / Studio panel title |
| `{typography.heading-lg}` | 20px | 460 | 1.2 | -0.4px | Compact card title |
| `{typography.body-lg}` | 18px | 540 | 1.5 | -0.135px | Marketing & hero body lead |
| `{typography.body-md}` | 16px | 460 | 1.5 | 0 | Default UI body |
| `{typography.body-strong}` | 18.72px | 700 | 1.5 | 0 | Emphasized inline body |
| `{typography.button-md}` | 16px | 700 | 1.0 | 0 | Rounded-rectangle button label |
| `{typography.button-cap}` | 14px | 600 | 1.0 | 0 | Compact button / pill-tab label |
| `{typography.caption}` | 14px | 460 | 1.4 | 0 | Helper text, parameter hints, footnotes |
| `{typography.micro}` | 12px | 540 | 1.4 | 0 | Pill label, badge, fine print |

### Principles
- **Sub-default weights.** Pick `460 / 540 / 600` instead of `400 / 500 / 700` — a quiet warmth in the typography that distinguishes Waka-TRACE from generic developer dashboards.
- **Tight display leading.** `0.96` on `48–64px` display — the type stacks unusually compact.
- **Negative tracking on display sizes.** `-1.32px` at `48px` scaling proportionally — tightens the variable letterforms into editorial density.

## Layout

### Spacing System
- **Base unit**: `8px` (with `2 / 4 / 12` sub-tokens for fine work).
- **Tokens**: `{spacing.xxs}` `2px` · `{spacing.xs}` `4px` · `{spacing.sm}` `8px` · `{spacing.md}` `12px` · `{spacing.lg}` `16px` · `{spacing.xl}` `24px` · `{spacing.xxl}` `32px` · `{spacing.huge}` `64px`.
- **Section padding**: `64–96px` on most sections; closing teal band uses `96–128px` for editorial weight.
- **Card internal padding**: `32px` on featured/gallery cards; `24px` on alternating Studio/feature rows.

### Grid & Container
- Hero spans full viewport width with the violet-sky backdrop edge-to-edge; content centers in a `~960–1100px` column.
- Studio workspace centers in `~1100px` (two-column layout: sticky preview column on the right/left + configuration panels, collapsing cleanly to single column below `800px`).
- Theme gallery collapses `3-up → 2-up → 1-up` at `1024 / 768` breakpoints.

### Whitespace Philosophy
Use generous editorial whitespace on both polarities — dark hero and white Studio body. Section gaps tend toward `96px`; the teal closing band gets up to `128px` of vertical air. The whitespace itself reinforces a calm, considered rhythm.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat | Default white & `#fafaf8` surfaces |
| 1 | `box-shadow: 0 1px 3px rgba(0,0,0,0.08)` | Subtle card lift (Studio preview frame, theme cards) |
| 2 | `box-shadow: 0 8px 24px rgba(0,0,0,0.12)` | Floating panels, hero showcase card |
| 3 | Atmospheric backdrop (violet-sky over indigo) | The hero's depth medium |

### Decorative Depth
The hero's depth is the **violet-sky atmospheric backdrop** — a soft indigo-to-violet-to-sky-blue radial wash (`#1b1938` → `#0e0c1f` with `#c9b4fa` atmospheric glow) that sits behind the half-bleed floating Waka-TRACE card showcase. Implemented as a CSS radial gradient. Below the hero, depth stays minimal — the white canvas is flat.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | `4px` | Hairline tags, micro badges |
| `{rounded.sm}` | `6px` | Form inputs, selects |
| `{rounded.md}` | `8px` | Buttons (the brand's signature button shape — rounded rectangle, never pill outside hero) |
| `{rounded.lg}` | `12px` | Theme gallery cards, Studio panels |
| `{rounded.xl}` | `16px` | Large showcase frames, modal dialogs, default SVG card outer radius |
| `{rounded.full}` | `9999px` | Pill tabs in Studio embed/feature selectors, hero CTA |

### Hero Showcase Geometry
The hero uses a **half-bleed floating Waka-TRACE card showcase** occupying the right half of the indigo hero canvas, layered softly over the violet-sky atmospheric wash, while editorial typography and the single pill CTA sit on the left half.

## Components

### Buttons

**`button-primary-dark`** — the dominant rounded-rectangle CTA on white surfaces (e.g., primary Copy Embed button).
- Background `{colors.primary}`, text `{colors.on-primary}`, type `{typography.button-md}`, padding `{spacing.md} {spacing.xl}` (`12px 24px`), rounded `{rounded.md}` `8px`.
- Pressed/hover state `button-primary-dark-pressed` shifts to `{colors.primary-deep}`.

**`button-on-dark-pill`** — the hero CTA in pale violet pill shape.
- Background `{colors.surface-violet-soft}`, text `{colors.primary}`, type `{typography.button-md}`, padding `12px 24px`, rounded `{rounded.full}`. The pill shape only appears on the hero — body CTAs use the rounded rectangle.

**`button-secondary-outline`** — outline alternative on white (e.g., Reset options, secondary actions).
- Background `{colors.canvas}`, text `{colors.ink}`, `1px solid {colors.hairline-dark}` border, same shape (`8px` radius) as `button-primary-dark`.

**`button-on-teal`** — CTA inside the closing teal band (e.g., open docs, connect WakaTime, or suggest a theme).
- Background `{colors.canvas}`, text `{colors.surface-teal-deep}`, rounded-rectangle (`8px`), same typography.

### Cards & Containers

**`card-feature-light`** — Studio configuration card / feature card on white.
- Background `{colors.canvas}`, padding `{spacing.xxl}` (`32px`), rounded `{rounded.lg}` (`12px`), `1px {colors.hairline}` border.

**`card-theme-tile`** — standard theme selector card in the Studio gallery.
- Background `{colors.canvas}`, padding `{spacing.xl}` (`24px`), rounded `{rounded.lg}` (`12px`), `1px {colors.hairline}` border.

**`card-theme-tile-active`** — inverted indigo active/featured theme tile.
- Background `{colors.primary}`, text `{colors.on-primary}`, otherwise identical to `card-theme-tile`.

**`card-teal-band`** — the closing CTA band on Studio and landing pages.
- Background `{colors.surface-teal-deep}`, text `{colors.on-primary}`, padding `{spacing.huge}` (`64px`–`128px` vertically), rounded `{rounded.lg}` `12px` (or full-bleed edge-to-edge). Holds a single closing headline in `{typography.display-lg}` and a single `button-on-teal`, with optional nested controls in `{colors.surface-teal-mid}`.

**`card-feature-row`** — alternating capability/guide row on the body.
- Background `{colors.canvas-soft}`, text `{colors.ink}`, padding `{spacing.xl}` (`24px`), rounded `{rounded.md}` (`8px`). Used in pairs/triplets below the Studio to explain WakaTime, Wakapi, and self-hosting.

### Inputs & Forms

**`text-input`** — standard form input (username, custom title, hex color, Wakapi base URL).
- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body-md}`, padding `10px 12px`, rounded `{rounded.sm}` (`6px`), `1px {colors.hairline}` border.

### Navigation

**`nav-bar-dark`** — top nav over the indigo hero.
- Background `{colors.primary}`, text `{colors.on-primary}`, padding `{spacing.lg} {spacing.xl}`. Waka-TRACE icon + wordmark on the left, concise nav links center, single `button-on-dark-pill` ("Open Studio") on the right.

**`nav-bar-light`** — top nav on light subpages if added later.
- Background `{colors.canvas}`, text `{colors.ink}`, otherwise same structure with `button-primary-dark` on the right.

### Pills, Tags, and Chips

**`pill-tab-light`** — Studio output format & category tab selector (Markdown / HTML / Picture / Live iframe / SVG URL / JSON; or Dark / Light preview toggle).
- Background `{colors.canvas}`, text `{colors.ink}`, `1px solid {colors.hairline}`, type `{typography.button-cap}`, padding `{spacing.sm} {spacing.lg}`, rounded `{rounded.full}`.

### Signature Components

**Half-Bleed Card Showcase Hero** — live/editorial Waka-TRACE SVG card showcase floating over the right half of the indigo hero with the violet-sky atmospheric backdrop behind. Editorial headline and single `button-on-dark-pill` sit on the left.

**Closing Teal Band** — every landing/Studio page closes with a `card-teal-band` containing a `{typography.display-lg}` closing headline and a single `button-on-teal`. The teal band is the page's resolving chord.

**`link-on-light`** — inline links on white/soft-white body surfaces.
- Text `{colors.ink}` rendered in `{typography.body-md}` with persistent underline.

**`footer-light`** — site-wide footer.
- Background `{colors.canvas}`, text `{colors.ink-mute}`, type `{typography.caption}`, padding `{spacing.huge} {spacing.xl}` (`64px 24px`). Holds grouped links (Docs, Wiki, GitHub, Suggest a theme/feature, sibling links to Spotify-SPARK and Discord-PULSE) and MIT attribution for `LianHarman(LienThuan04)`.

## Do's and Don'ts

### Do
- Pair every hero with the violet-sky atmospheric backdrop and the half-bleed Waka-TRACE card showcase.
- Render display and body tiers at sub-default weights (`460 / 540`) — warmth is the typographic signature.
- Use rounded-rectangle CTAs at `8px` radius everywhere except the hero (where pill-shaped is the rule).
- Close every landing/Studio page with a deep-teal (`#0e3030`) CTA band.
- Use warm dark grey `{colors.ink}` (`#292827`) for body text — never pure `#000000`.
- Apply tight `0.96` line-height on display sizes (`48–64px`); editorial compression is the brand.

### Don't
- Don't use pill-shaped CTA buttons in the body of the page; the pill CTA is hero-only (pills in the body are reserved for `pill-tab-light` tab selectors).
- Don't bump display weight above `540` unless using `body-strong` (`700`) for emphasized inline body.
- Don't render body text in pure black `#000000` — warm grey `#292827` is part of the brand.
- Don't omit the closing teal band — the Studio page resolves there.
- Don't introduce extra UI accent colors outside indigo, violet-soft, teal, and warm greys (keep Linguist language colors strictly inside the rendered card preview).

## Responsive Behavior

### Breakpoints

| Name | Width | Key Changes |
|---|---|---|
| Wide | `>= 1440px` | Half-bleed card showcase at full scale; closing teal band `128px` vertical padding |
| Desktop | `1024–1439px` | Default content max-width (`~1100px`); theme gallery 3-up |
| Tablet | `768–1023px` | Theme gallery 2-up; hero showcase scales cleanly |
| Mobile | `< 768px` | Theme gallery 1-up; Studio stacks single-column; compact mobile nav; display drops `64px -> 36px` |

### Touch Targets
- Buttons hit `>= 44x44px` on mobile via `12px` vertical padding x `16px` line-height (WCAG AAA).
- Form fields and interactive switches maintain a minimum `44px` tap target height on touch viewports.

### Collapsing Strategy
- Display tiers stair-step `64 -> 48 -> 36 -> 28 -> 22px`.
- Half-bleed card showcase stacks cleanly below hero copy on narrow screens; atmospheric backdrop simplifies.
- Theme gallery stair-steps `3-up -> 2-up -> 1-up`.
- Top nav collapses gracefully below `768px`.
- Closing teal band reduces vertical padding from `128px -> 64px` on mobile.

## Iteration Guide

1. Focus on ONE component at a time.
2. Reference component names and tokens directly.
3. Run `npx @google/design.md lint docs/DESIGN.md` after edits.
4. Default body to `{typography.body-md}`; reserve `{typography.body-lg}` for marketing leads.
5. Keep the three-canvas rhythm (indigo / white / teal) — adding a fourth canvas color breaks the system.
6. The closing teal band is non-negotiable — Card Studio and landing pages resolve there.
