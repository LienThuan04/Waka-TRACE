# Waka-TRACE — Design & Architecture Specification

Date: 2026-12-01 · Owner: `LianHarman(LienThuan04)` · Proposed Repo: `https://github.com/LienThuan04/Waka-TRACE` (branch `main`)

## 1. Intent & Ecosystem Fit

**Waka-TRACE** (**T**elemetry **R**ender & **A**ctivity **C**oding **E**ngine) is a customizable coding-activity card engine for GitHub profile READMEs and personal websites. It completes the owner's Live Presence trilogy alongside:

- **Spotify-SPARK** — what the user is listening to
- **Discord-PULSE** — what the user is doing on Discord
- **Waka-TRACE** — what the user is coding (languages, editors, OS, time, and optional projects)

Like `Discord-PULSE`, one pure React card tree drives two output modes plus an interactive builder:

1. **SVG snapshot (`/api/[username]`)** — self-contained SVG (`<svg><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">...`) for GitHub profile READMEs, rendered server-side without external image dependencies so GitHub Camo loads it reliably under 150ms.
2. **Live card (`/live/[username]`) & JSON stats (`/api/[username]/stats`)** — transparent auto-resizing iframe (`postMessage({ type: "wt:height", height })`) and normalized JSON endpoint for websites and portfolios (including `My-Portfolio`), polling or revalidating cleanly on tab visibility.
3. **Card Studio (`/`)** — editorial three-canvas studio built strictly to `docs/DESIGN.md` where users enter a WakaTime or Wakapi username, preview live/SVG outputs side-by-side, customize theme, style axes, and visibility toggles, and copy Markdown, HTML, `<picture>`, Live iframe, SVG URL, or JSON URL embeds in one click.

## 2. Hard Rules (Apply to Every Agent)

- **Original code only:** Do not copy any code from `github-readme-stats`, `waka-readme`, `anmol098/waka-readme-stats`, or any third-party repo. Only public WakaTime/Wakapi API contracts and GitHub Linguist language colors are referenced.
- **Language rules:** Communicate with the user in Vietnamese. Keep `AGENTS.md`, `docs/PROJECT.md`, and `docs/PROGRESS.md` in Vietnamese (matching `Discord-PULSE`). Write all code, comments, tests, specs, `DESIGN.md`, `THEME-CONTRACT.md`, `README.md`, `wiki/`, release notes, and commit messages in **English**.
- **Author & license:** Use `LianHarman(LienThuan04)` everywhere (`README.md`, `LICENSE`, `package.json`, footer, metadata). License is MIT with `Copyright (c) 2026 LianHarman(LienThuan04)`.
- **Git boundaries:** Do **not** commit or push unless explicitly requested by the user in the current conversation. Commits must **not** include `Co-authored-by` unless explicitly requested. Do **not** modify sibling repos (`../LienThuan04/`, `../spotify-github-profile/`, `../Discord-Github-Profile/`) or root workspace docs.
- **Windows shell:** Always run `pnpm.cmd` / `npm.cmd` in PowerShell (because `.ps1` shims are blocked by execution policy).
- **Demo user:** Configured via `NEXT_PUBLIC_DEMO_USERNAME` (`66e506fe-4593-425e-9957-fefffdd20a83`) and `NEXT_PUBLIC_DEMO_DISPLAY_NAME` (`LianHarman`), falling back gracefully to a sanitized offline demo fixture when unset or during cold private/new-account states. Leading `@` in handles is always stripped automatically.

## 3. Stack (Pinned to Match `Discord-PULSE`)

- **Framework:** Next.js `16.4.6` (App Router, `src/` directory)
- **UI & Language:** React `19.3.1`, TypeScript `6.0.3` (`strict: true`)
- **Validation:** Zod `4.6.7`
- **Styling:** Plain CSS Modules + CSS variables (no Tailwind CSS, no external UI component kit); Inter Variable loaded via `next/font/google` (`latin` + `vietnamese` subsets) for Card Studio
- **Testing & Linting:** Vitest `5.1.2`, ESLint `9.39.5` flat config (`eslint-config-next`), `@xmldom/xmldom` `0.9.12` for SVG XML assertions
- **Tooling:** `pnpm@12.21.0`, Node `>=22.0.0` (`24.x`), `tsx` for offline example generation
- **Dual Deployment:**
  - Primary: **Vercel** (Next.js preset, Corepack enabled)
  - Secondary: **Cloudflare Workers** via `@opennextjs/cloudflare` (`1.20.16`) + `wrangler` (`4.160.1`), with `wrangler.jsonc`, `open-next.config.ts`, and `pnpm-workspace.yaml` (`packages: ["."]`, `allowBuilds` for `esbuild` and `workerd`)

## 4. Data Sources & Contracts

### 4.1 WakaTime Public Stats API (`source=wakatime`, default)

```http
GET https://wakatime.com/api/v1/users/{username}/stats
GET https://wakatime.com/api/v1/users/{username}/stats/{range}
```

Supported public ranges: `auto` (default — calls `/users/{username}/stats` with no trailing range segment so WakaTime returns the user's configured public range without mismatch), `last_7_days`, `last_30_days`, `last_6_months`, `last_year`, `all_time`.

**Verified Live WakaTime Behavior (2026-12-01):**
- When an account's public stats range is `all_time` (e.g., `66e506fe-4593-425e-9957-fefffdd20a83`), calling `/stats/last_7_days` returns **HTTP 400** `{"error": "Time range not matching user's public stats range."}`, while `/stats` returns **HTTP 200** with `"range": "all_time"`, `"username": null`, `"user_id": "..."`, `"human_readable_range": "since Dec 1 2026"`, `"ai_models": []`, and `is_*_visible` flags.
- Therefore, `range=auto` defaults to `/users/{username}/stats`, and if an explicit range returns HTTP 400 with range mismatch on WakaTime, the client automatically falls back once to `/users/{username}/stats`.

Key fields consumed from `data`:
- `human_readable_total`, `total_seconds`, `total_seconds_including_other_language`
- `human_readable_daily_average`, `daily_average`, `daily_average_including_other_language`
- `is_coding_activity_visible`, `is_up_to_date`, `is_up_to_date_pending_future`, `status`
- `range`, `human_readable_range`, `start`, `end`, `timezone`, `username`, `user_id`
- `best_day`: `{ date, text, total_seconds }` (optional)
- `languages[]`, `editors[]`, `operating_systems[]`, `categories[]`, `projects[]` (optional), `ai_models[]` (optional): `{ name, total_seconds, percent, digital, text, hours, minutes }`
- `days[]`: `{ date, grand_total: { hours, minutes, total_seconds, digital, text } }` (optional daily breakdown when present)

Edge cases the client and normalizer must handle cleanly:
1. **HTTP `202 Accepted` / `is_up_to_date: false`:** WakaTime is still compiling stats. Return a clean themed "Compiling stats" state or serve the last stored snapshot if Redis cache has one.
2. **`is_coding_activity_visible: false` or HTTP `401`/`403`:** Privacy toggle disabled on WakaTime. Render a clear themed notice telling the user to enable *Display code time publicly* and *Display languages, editors, os, categories publicly* in WakaTime Profile Settings.
3. **New account / empty public window (`total_seconds === 0` or empty `languages`):** Explain cleanly that public stats use a rolling window from yesterday (or show owner `today` data if configured on self-host), never crashing or returning HTTP 500.
4. **HTTP `404`:** User not found on the chosen provider.
5. **Upstream timeout / 5xx / 429:** Bounded 4s upstream timeout with single lightweight retry on transient errors, falling back to Upstash Redis snapshot store when configured.

### 4.2 Wakapi Compatibility (`source=wakapi`)

```http
GET {base}/api/compat/wakatime/v1/users/{username}/stats/{range}
```

- Default base URL comes from `WAKAPI_API_URL` (e.g., `https://wakapi.dev`).
- Optional `wakapi_url` / custom host support, if exposed later, must enforce strict HTTPS + DNS/private-IP SSRF checks (reusing the safe-fetch pattern). In v1, keeping Wakapi target configured via `WAKAPI_API_URL` or allowlisted hosts eliminates arbitrary SSRF risk completely.
- Unknown extra fields from Wakapi (e.g., pagination metadata or `status: "ok"`) are safely ignored by Zod `.passthrough()` / explicit projection.

### 4.3 Optional Server-Only Owner Key (`WAKATIME_API_KEY` + `WAKATIME_OWNER_USERNAME`)

- Strictly server-side env vars — **never** accepted via URL query parameters and **never** exposed to browser/client bundles.
- When `WAKATIME_API_KEY` is set and the requested `username` matches `WAKATIME_OWNER_USERNAME` (case-insensitive):
  - Enables `range=today` via `GET https://wakatime.com/api/v1/users/current/status_bar/today` (or falls back gracefully if unconfigured).
  - Allows reading private stats or owner's today summary on self-hosted instances without exposing the secret.
  - If an external user requests `range=today` without owner key eligibility, fall back cleanly to `last_7_days` (or display a friendly note in Studio).

### 4.4 Optional Upstash Redis Snapshot Store (`src/lib/waka/stats-store.ts`)

- Activated when `KV_REST_API_URL` + `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) are configured and `WAKA_STORE !== "off"`.
- Stores the last complete normalized snapshot per `{source}:{username}:{range}` (HTTPS only, localhost allowed for dev).
- Protects GitHub READMEs from losing cards during WakaTime `202` recomputes or upstream rate limits.

### 4.5 Normalized View Model (`WakaCardData`) & Linguist Colors

- `normalize(rawStats, options)` produces a pure, deterministic `WakaCardData` object (`username`, `source`, `range`, `rangeLabel`, `totalText`, `totalSeconds`, `dailyAvgText`, `dailyAvgSeconds`, `bestDay`, `languages[]` with resolved Linguist hex color + clamped percentages, `editors[]`, `operatingSystems[]`, `categories[]`, `projects[]`, `days[]`, `visibility`, `compiling`).
- `src/lib/waka/colors.ts` holds a curated **GitHub Linguist** color table for top languages (TypeScript, JavaScript, Python, C#, Rust, Go, Java, Kotlin, Swift, HTML, CSS, SCSS, Vue, Svelte, SQL, Shell, PowerShell, JSON, Markdown, YAML, Docker, etc.) plus a deterministic HSL fallback hash for uncommon languages so colors never flicker across renders.

## 5. Architecture & SVG Constraints

```text
WakaTime / Wakapi REST ──► normalize() ──► WakaCardData (pure view model)
URL query params ────────► parseOptions() ─► WakaCardOptions (Zod, defaults, clamp)
                                  │
                  <Theme.Component data options error target />
                     │                                     │
  SVG target (`/api/[username]`):              Live target (`/live/[username]` & Studio):
  - Pure React SSR (`renderToStaticMarkup`     - Client wrapper fetching `/api/[username]/stats`
    from `react-dom/server.edge`)              - Revalidates on interval / tab visibility
  - Self-contained `<svg><foreignObject>`      - Reports height via `wt:height` postMessage
  - Zero remote `<img>` or external fonts
```

- **Zero external image/font fetches during SVG render:** All icons (editor/OS glyphs, code flame badges, clock, sparklines), progress bars, donut/ring arcs, and background patterns are inline SVG + scoped CSS. Result: ~10–40 KB SVG payloads, sub-150ms server render, immune to GitHub Camo external-fetch failures and 4s timeouts.
- **Always HTTP 200 on `/api/[username]`:** Invalid usernames, private profiles, compiling states, or upstream failures return clean, themed SVG cards with HTTP 200 so GitHub READMEs never show broken image icons.
- **Cache headers (`src/lib/cache-policy.ts`):**
  - Complete fresh snapshot: `public, max-age=0, s-maxage=300, stale-while-revalidate=3600`
  - Fallback/degraded/compiling/error state: `public, max-age=0, s-maxage=30` + Next.js `after()` background revalidation when applicable.
- **Security:** Strict username validation (`^[A-Za-z0-9_.-]{1,64}$`), text truncation & React automatic XML/HTML escaping, bounded `width`/`radius`/`max_langs`/`max_projects`, no arbitrary external URL fetching from query params.

## 6. Themes & Style Axes

### 6.1 Themes (18 Total, All Support `mode=dark|light` + Deterministic `measure()`)

- **Phase 1 (Foundation):**
  1. `editorial` *(default)* — Signature Waka-TRACE aesthetic derived from `docs/DESIGN.md`: deep indigo navy `#1b1938` / warm white `#ffffff`, subtle `#c9b4fa` violet-soft & `#0e3030` teal accents, clean metric grid + primary language chart + editor/OS strip.
- **Phase 2 (Original Suite):**
  2. `bento` — Asymmetric modular multi-tile dashboard separating Total Time hero, Daily Avg / Best Day sub-tiles, Top Languages, and split footer pills.
  3. `terminal` — Monospace CLI `waka --stats` readout with prompt header, traffic-light window chrome, and GitHub-matched dark/light surfaces.
  4. `glass` — VisionOS split-pane frosted sidebar (`Total` / `Avg` / `Best` beside languages) over subtle atmospheric gradient wash.
  5. `wave` — Header identity bar + dual-layer (`21px`) counter-scrolling liquid wave surface colored by the top language with automatic WCAG text contrast (`460×341`).
  6. `compact` — Slim `100px` horizontal strip for narrow README columns or side-by-side placements.
  7. `neon` — Cyberpunk HUD telemetry console with top beam gradient, corner reticles, and vertical accent readout strip.
  8. `badge` — Ultra-compact `32px` shields-style pill showing handle + total coding time + top language for inline README badges.
- **Phase 3+ Extensions (Studio Mesh, CAD Blueprint, GitHub Primer & 7 VS Code Workbenches):**
  9. `mesh` — Hero-first studio poster (`32px` total time directly over a 4-corner mesh wash + floating sheet for languages/projects).
  10. `blueprint` — CAD engineering spec sheet (`DWG WT-01` title block, joined 1px spec table, `[FIG. 01]` frame, `REV 1.0` stamp).
  11. `github` — GitHub Primer repository card (`user / wakatime-stats`, `Public` badge, 2-column Primer KPI cells paired with a 4-row multi-week contribution calendar matrix, diff-stat squares in the Languages bar, and a `Verified` commit footer).
  12. `tokyo_night` — VS Code Tokyo Night Storm/Night & Day workbench with a vertical left Activity Bar (`30px`), collapsible Split Explorer Tree (`▾ EXPLORER` with `▸ const totalTime`, `▸ let dailyAvg`, `▸ export peakDay`) beside `editor.languages.ts`, and a bottom status bar (`main*`).
  13. `dracula` — Neovim Lua Buffer (`NVIM` tabline, `init.lua [+]`, line-numbered gutter `01..04` with `vim.g.total_time` / `vim.g.daily_avg` / `vim.g.peak_day` assignments + `-- virtual-text` comments, floating `╭─ Telescope Languages ❯` window, and `NORMAL` LuaLine status bar).
  14. `catppuccin` — Catppuccin Mocha (`#1e1e2e` / `#cba6f7`) & Latte (`#eff1f5` / `#8839ef`) macOS rounded window with traffic-light dots (`#f38ba8`, `#f9e2af`, `#a6e3a1`), centered pill address bar, asymmetric pastel Bento (`1.35fr 1fr`) pairing a `✿ Total Coding Time` hero card with stacked side pills, and a bottom capsule dock.
  15. `nord` — Arctic Swiss Horizon editorial layout (`#2e3440` / `#88c0d0` Polar Night & `#eceff4` / `#5e81ac` Snow Storm) with open header typography, a full-width segmented Frost Spectrum bar, and a borderless 3-column hairline ledger (`01 / TOTAL DURATION`, `02 / DAILY PACE`, `03 / PEAK OUTPUT`).
  16. `gruvbox` — Retro TUI Multiplexer (`btop` / `lazygit` inspired) with box-drawing frame headers (`┌─[ Coding Activity ]`, `├─[ 01: TELEMETRY GAUGES ]`, `├─[ 02: LANGUAGE ALLOCATION ]`), 10-segment ASCII VU meter bars (`■■■■■■■■□□`), and a bottom `F1` function-key bar.
  17. `monokai` — Sublime Text workbench (`#2d2a2e` / `#ff6188` / `#ffd866`) with active tab + `×` close glyph, JSON-key metric strip (`"total_time"`, `"daily_avg"`, `"peak_day"`), and a vertical right-hand **Sublime Minimap** rail (`36px`) with a viewport slider box and 18 multi-colored code micro-bars.
  18. `one_dark` — Atom / JetBrains Fleet workbench (`#282c34` / `#61afef` / `#c678dd`) with a breadcrumb run toolbar (`⌘ user`, `▶ wakatime`) and an inverted split (`1fr 152px`) placing `Workspace · Languages` on the left and a docked `INSPECTOR` column (`✓ OK`) with status-dot metric cards on the right.

### 6.2 Style Axes & PatternCraft Layers

All style axes are pure visual layers/renderers that **never** alter `measure()` outer dimensions:

| Axis | Values (First is Default) | Effect |
|---|---|---|
| `chart_style` | `bar`, `stacked`, `blocks`, `pills`, `ring`, `dots` | How language breakdown is visualized inside the card |
| `lang_icon` | `dot`, `svg` | Linguist colored dots vs. inline `thesvg` language logos with automatic dot fallback |
| `pattern` | `none`, `dots`, `grid`, `grid_glow`, `blueprint`, `crosshatch`, `diagonal`, `hex`, `circuit`, `waves`, `aurora`, `spotlight`, `horizon`, `mesh` | 14 PatternCraft-inspired precision SVG textures and multi-radial atmospheric glows (`pattern_color`, `pattern_opacity`, `pattern_scale`) |
| `border` | `subtle`, `none`, `accent`, `gradient`, `glow`, `dashed` | Outer frame styling (keeps border box constant; `none` makes border transparent) |
| `font` | `default`, `rounded`, `mono`, `serif`, `condensed` | System font stack selection (`default` uses crisp system sans matching editorial proportions) |

## 7. Query Parameters (`snake_case`, 34 Total, Shared Across `/api/[username]`, `/live/[username]`, `/api/[username]/stats`)

Parsed by `parseOptions()` with Zod; unknown keys ignored; invalid fields fall back independently without causing 500s:

- **Core:** `theme` (18 themes, default `editorial`), `mode` (`dark|light`, default `dark`), `range` (`auto|last_7_days|last_30_days|last_6_months|last_year|all_time|today`, default `auto`), `source` (`wakatime|wakapi`, default `wakatime`)
- **Appearance & Gradients:** `accent` (3/6/8-digit hex, optional `#`), `bg` (hex, `transparent`, or `gradient`), `gradient` (2–4 hex stops separated by `-` or `,`), `gradient_angle` (`0–360`, default `135`), `radius` (`0–48`, default `16`), `width` (`300–900`, default `460` or `480` per theme), `animated` (`true|false`, default `true`)
- **Style axes & Pattern tuning:** `chart_style`, `lang_icon`, `pattern`, `pattern_color` (hex tint), `pattern_opacity` (`5–100`, default `20`), `pattern_scale` (`50–200`, default `100`), `border`, `font`
- **Content & limits:** `max_langs` (`1–8`, default `5`), `max_projects` (`1–5`, default `3`), `title` (trimmed, max `60` chars, default `Coding Activity`), `display_name` (trimmed, max `48` chars, optional human-readable label for UUID-based WakaTime handles)
- **Hide toggles (`true|false`):**
  - `hide_total` (default `false`)
  - `hide_daily_avg` (default `false`)
  - `hide_best_day` (default `false`)
  - `hide_langs` (default `false`)
  - `hide_editors` (default `false`)
  - `hide_os` (default `false`)
  - `hide_projects` (default `true` for privacy-first defaults; users opt in with `hide_projects=false`)
  - `hide_categories` (default `true`)
  - `hide_header` (default `false`)
  - `hide_percent` (default `false`)
  - `hide_other` (default `false` — hides `"Other"` language entry when `true`)

## 8. Card Studio & Routes

- **`/` (Card Studio):** Implements `docs/DESIGN.md` end-to-end:
  - Top `nav-bar-dark` over `#1b1938` with Waka-TRACE mark, concise nav links, and single `button-on-dark-pill` CTA.
  - Editorial `#1b1938` Hero with violet-sky atmospheric wash (`#c9b4fa`), left headline (`display-xxl`) + lead + single pill CTA scrolling to Studio, and right half-bleed floating Waka-TRACE card showcase.
  - `#ffffff` & `#fafaf8` Studio Workspace (`~1100px` max-width): sticky preview column (Live / SVG toggle, Dark / Light pill switch, dimension & payload indicator) paired with controls filtered strictly by `theme.supportedParams`, active theme tile inverted to `#1b1938`, **Coming soon** tile pointing to `FEEDBACK_URL`, and 1-click embed tabs (`Markdown`, `HTML`, `Picture`, `Live iframe`, `SVG URL`, `JSON`).
  - Alternating `#fafaf8` capability rows explaining WakaTime public settings, Wakapi self-hosting, and privacy defaults.
  - Closing `#0e3030` (`card-teal-band`) CTA band with `{typography.display-lg}` headline and single `button-on-teal`.
  - Clean `footer-light` with links to Docs, Wiki, GitHub, feedback, and sibling projects (`Spotify-SPARK`, `Discord-PULSE`).
- **`/live/[username]`:** Transparent live card wrapper that fetches `/api/[username]/stats`, updates cleanly when visible, and posts `{ type: "wt:height", height }` via `postMessage` for auto-resizing iframes.
- **`/api/[username]`:** SVG snapshot route.
- **`/api/[username]/stats`:** Normalized JSON stats endpoint (consumed by `/live/[username]`, Studio preview, and external portfolios).

## 9. Original App Icon

- Same family DNA as **Spotify-SPARK** and **Discord-PULSE**: cosmic flame rising from the 3-spike collar and four-point star, shaded in Waka-TRACE's signature palette (`#c9b4fa` soft violet to `#155555` / `#2dd4bf` teal), paired with a `</>` code-trace badge.
- Stored identically at `public/brand/icon.svg` and `src/app/icon.svg` (verified by tests), inlined as Card Studio's favicon and header mark.

## 10. Phased Delivery Plan

1. **Phase 1 — Foundation:** Scaffold Next.js 16 + TypeScript + Vitest + ESLint + dual-deploy configs; build `src/lib/waka/` (types, Zod schema, WakaTime & Wakapi client, normalizer, Linguist colors, snapshot store), `src/lib/options.ts`, `src/lib/cache-policy.ts`, `src/lib/svg/render.tsx`, `editorial` theme, `/api/[username]`, and comprehensive unit + SVG XML tests.
2. **Phase 2 — Themes & Style Axes:** Build the remaining 7 themes (`bento`, `terminal`, `glass`, `wave`, `compact`, `neon`, `badge`), the 4 style axes (`chart_style`, `pattern`, `border`, `font`), and offline `pnpm.cmd examples` generator (`public/examples/` + XML/size verification).
3. **Phase 3 — Live Card & Card Studio:** Build `/api/[username]/stats`, `/live/[username]` (`wt:height`), `src/lib/embed.ts`, `public/brand/icon.svg` + `src/app/icon.svg`, and `/` Card Studio implementing `docs/DESIGN.md` with full accessibility and responsive behavior.
4. **Phase 4 — Documentation & Deployment Readiness:** Write `README.md`, single-page `wiki/Home.md`, `docs/DEPLOY-CLOUDFLARE.md`, `scripts/check-doc-links.py`, update `docs/PROJECT.md` / `docs/PROGRESS.md`, and run `graphify`.
5. **Phase 5 — Full QA & Verification:** Run `lint`, `typecheck`, `test`, `build`, worst-case SVG/dimension matrix, Playwright/browser visual inspection at desktop & mobile breakpoints, and design-system audit against `docs/DESIGN.md`.
