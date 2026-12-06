# Waka-TRACE — Card Theme Contract

The shared card tree renders both the GitHub README SVG snapshot (`/api/[username]`) and the live website card (`/live/[username]`). All theme components are **pure functions**: no React hooks, no network calls, no browser globals, and no implicit wall-clock reads.

## Files and Types

- `src/lib/waka/types.ts`: Raw WakaTime/Wakapi API response types and status enums (`ok` | `private` | `empty` | `compiling` | `not_found` | `error`).
- `src/lib/waka/normalize.ts`: `normalizeStats(raw, options): WakaCardData`. Normalization is pure and deterministic.
- `src/lib/waka/colors.ts`: Curated GitHub Linguist language palette, deterministic fallback color resolver, and `ensureColorContrast()` surface/track WCAG adjustment helper.
- `src/lib/options.ts`: `WakaCardOptions`, `OptionName`, `OPTION_NAMES`, `parseOptions(input): WakaCardOptions`. Query keys remain `snake_case`. Invalid values fall back independently without throwing.
- `src/card/types.ts`: `CardProps`, `CardSize`, `CardError`, `ThemeDefinition`.
- `src/card/theme-registry.ts`: `themes`, `THEME_NAMES`, `THEME_WIDTHS`, and `getTheme(name)` (falls back to `editorial`).
- `src/card/parts/`: Shared header, summary metrics, width-responsive range labels (`formatResponsiveRangeLabel()` in `theme-kit.tsx`), language charts (`LanguageChart` / `CompactCard` / `BadgeCard` adjust swatch contrast via `ensureColorContrast()` and scale label budgets with `cardWidth`), editor/OS/project strips (`ProjectsGrid` scales chip label truncation with `cardWidth`), and error/private/compiling fallbacks.
- `src/card/styles/index.ts`: `.wt-root` explicitly pins `font-weight: 400`, `font-variation-settings: normal`, and `line-height: 1.4` so Studio/Live global styles never drift from `/api/[username]` SVGs.
- `src/card/themes/<name>.tsx` (plus `src/card/themes/vscode-themes.tsx` which implements 7 distinct editor-inspired layout architectures and dedicated `measure()` calculators for `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, and `one_dark`): Theme component, deterministic layout calculator, and `ThemeDefinition`. CSS is scoped under `.wt-<name>` with `wt-` prefixed keyframes.
- `src/lib/svg/render.tsx`: Synchronous `renderSvg(data, options, error?)` wrapping `renderToStaticMarkup` (`react-dom/server.edge`) inside `<svg><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">...`.

```ts
export interface CardProps {
  data: WakaCardData;
  options: WakaCardOptions;
  error?: CardError;
  target?: "svg" | "live";
}

export interface CardSize {
  width: number;
  height: number;
}

export interface ThemeDefinition {
  name: string;
  label: string;
  supportedParams: readonly OptionName[];
  measure(data: WakaCardData, options: WakaCardOptions, error?: CardError): CardSize;
  Component: ComponentType<CardProps>;
}
```

## Layout & Measurement Rules

- `measure()` must return the exact outer border-box `width` and `height`.
- Share section-height constants directly between `measure()` and `Component`.
- Bound long labels (language names, project names, custom `title`) with ellipsis or explicit line clamps; never rely on DOM measurement, randomness, or `Date.now()`.
- `mode=dark`, `mode=light`, empty/private/compiling states, and all `hide_*` toggles must use the exact same deterministic `measure()` math.
- All icons, language bars, ring charts, and decorative textures must be **inline SVG or CSS only** — zero external `<img>` URLs or external font requests inside rendered cards.

## Style Axes

Style and surface parameters restyle any theme that opts in via `supportedParams`. Values live in `src/lib/style-options.ts` (first value is default); shared rendering lives in `src/card/styles/`.

| Param | Values (Default First) | Rendered By |
|---|---|---|
| `chart_style` | `bar`, `stacked`, `blocks`, `pills`, `ring`, `dots` | Shared `LanguageChart` part |
| `lang_icon` | `dot`, `svg` | Shared `LanguageMarker` part (`src/card/parts/lang-icons.tsx`) |
| `pattern` | `none`, `dots`, `grid`, `grid_glow`, `blueprint`, `crosshatch`, `diagonal`, `hex`, `circuit`, `waves`, `aurora`, `spotlight`, `horizon`, `mesh` | `PatternLayer` inside `StyleLayers` (tuned via `pattern_color`, `pattern_opacity`, `pattern_scale`) |
| `border` | `subtle`, `none`, `accent`, `gradient`, `glow`, `dashed` | Root class + `BorderFrame` inside `StyleLayers` |
| `font` | `default`, `rounded`, `mono`, `serif`, `condensed` | Root font-family class using system font stacks |

### Style Axis Rules

1. **Never alter `measure()`.** Background patterns and border frames sit inside the existing box via absolute positioning (`isolation: isolate`, pattern at `z-index: -1`, border frame above content). `border=none` turns the border transparent while preserving border width.
2. **Scoped & unique IDs.** Inline SVG `<pattern>` / `<linearGradient>` / `<mask>` IDs (`wt-pt-*`, `wt-ring-*`, `wt-ide-*`, `wt-lg-*`) must incorporate the sanitized username + theme slug so multiple cards on the same page never collide.
3. **Motion discipline.** Animations emit only when `animated=true`, always wrapped in `@media (prefers-reduced-motion: no-preference)`. Every animated state has a clean static frame when `animated=false`.
4. **Emit only active rules.** Do not bloat SVG CSS with rules for unused style variants.
5. **Explicit theme opt-in.** Themes start with `cardStyle(rawOptions, theme.supportedParams)` so undeclared axes reset to their defaults even when passed in a hand-crafted URL.
6. **Translucent inner panels over patterns.** Multi-panel themes (`bento`, `neon`, `github`, and the 7 VS Code workbench themes) must use translucent `rgba(...)` fills for inner sub-panels (`surfaceSoft`) whenever `options.pattern !== "none"` or `options.bg` is customized so background textures remain visible through the entire card.

## Add a Theme Checklist

1. Create `src/card/themes/<name>.tsx` (or add a preset to `src/card/themes/vscode-themes.tsx`) implementing `ThemeDefinition` and scoped CSS (`.wt-<name>`). Reuse `src/card/parts/` and `WakaCardData`; never parse raw WakaTime/Wakapi JSON in a theme.
2. Share layout constants with deterministic `measure()`.
3. Register the theme in `src/card/theme-registry.ts` and update `THEME_NAMES` / `THEME_WIDTHS` + `src/lib/options.ts` + `src/components/studio/CardStudio.tsx`.
4. Add fixture tests in `tests/` covering `dark` and `light` modes, narrow/wide widths, long language/project names, `hide_*` toggles, `empty`/`private`/`compiling`/`error` states, and exact `measure()` dimensions.
5. Regenerate `public/examples/` via `pnpm examples` and verify generated SVGs parse cleanly with `@xmldom/xmldom`, contain zero remote image/font URLs, and stay comfortably under 100 KB.
