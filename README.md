<p align="center"><img src="public/brand/icon.svg" width="112" alt="Waka-TRACE icon: an open indigo chrono dial framing an ascending teal activity trace" /></p>

# Waka-TRACE

[![CI](https://github.com/LienThuan04/Waka-TRACE/actions/workflows/ci.yml/badge.svg)](https://github.com/LienThuan04/Waka-TRACE/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1b1938.svg)](LICENSE)

**TRACE** is the Telemetry Render & Activity Coding Engine: coding activity cards for GitHub profile READMEs and a live auto-resizing embed for websites, maintained by [LianHarman(LienThuan04)](https://github.com/LienThuan04). Eighteen themes (including GitHub Primer and iconic VS Code workbenches like Tokyo Night, Dracula, Catppuccin, Nord, Gruvbox, Monokai Pro, and One Dark Pro), 14 PatternCraft-inspired background patterns with full tint/opacity/scale customization, automatic WCAG contrast, and active IDE header badges powered by WakaTime or Wakapi.

<p align="center">
  <img src="public/examples/editorial-dark.svg" width="46%" alt="Editorial dark WakaTime coding activity card" />
  <img src="public/examples/editorial-light.svg" width="46%" alt="Editorial light WakaTime coding activity card" />
</p>

Show coding time, daily average, best day, top languages with GitHub Linguist colors, active projects, IDE/OS/category footers, and live active IDE icons (`VS Code`, `Cursor`, `Windsurf`, `Antigravity`, `Neovim`, `JetBrains`, `Zed`, and more) powered by inline [`thesvg`](https://github.com/glincker/thesvg) vectors with **zero external image fetches** at SVG render time. Bundled previews use sanitized fixture metrics; your cards render live public telemetry.

## Quick start

1. Sign in to [WakaTime](https://wakatime.com) → **Settings → Profile** and enable both public stats checkboxes:
   - **Display code time publicly**
   - **Display languages, editors, os, categories publicly**
2. Copy your WakaTime **Username** or **User ID** (with or without a leading `@` — leading `@` is stripped automatically). **No API key is required for public profiles.**
3. Open **Card Studio** ([`https://wakatrace.vercel.app`](https://wakatrace.vercel.app) or your own deployment `/`), enter your username or ID, pick a theme and style axes, and copy Markdown, HTML, `<picture>`, Live iframe, SVG URL, or JSON URL. Or replace `YOUR_WAKATIME_USERNAME` below with your own handle (and replace `https://wakatrace.vercel.app` with your own origin if self-hosting):

```markdown
[![Coding activity](https://wakatrace.vercel.app/api/YOUR_WAKATIME_USERNAME?theme=editorial)](https://wakatime.com/@YOUR_WAKATIME_USERNAME)
```

> Using **Wakapi** instead of WakaTime? Add `source=wakapi` (or pick **Wakapi (Compat API)** in Card Studio) so requests route through `/api/compat/wakatime/v1/users/{username}/stats/{range}`.

## Theme gallery

Every theme supports `dark` and `light` modes, deterministic height measurement (`measure()`), automatic WCAG text polarity switching when pairing custom dark/light backgrounds or gradients, translucent inner surfaces when layering background patterns, and inline active IDE header marks (`IdeMark`). See the [dark & light previews](https://github.com/LienThuan04/Waka-TRACE/wiki#dark-and-light-previews), the [style axes, patterns & SVG icons guide](https://github.com/LienThuan04/Waka-TRACE/wiki#style-axes-patterns-and-icons), and the [offline example gallery](public/examples/index.html).

| Theme | Preview |
|---|---|
| `editorial` · signature indigo & warm white | <img src="public/examples/editorial-dark.svg" width="380" alt="Editorial theme" /> |
| `bento` · asymmetric hero & stacked tiles | <img src="public/examples/bento-dark.svg" width="380" alt="Bento theme" /> |
| `terminal` · monospace CLI telemetry | <img src="public/examples/terminal-dark.svg" width="380" alt="Terminal theme" /> |
| `glass` · frosted split-pane sidebar | <img src="public/examples/glass-dark.svg" width="380" alt="Glass theme" /> |
| `wave` · liquid top-language color wave | <img src="public/examples/wave-dark.svg" width="380" alt="Wave theme" /> |
| `compact` · slim 100px README strip | <img src="public/examples/compact-dark.svg" width="380" alt="Compact theme" /> |
| `neon` · luminous cyberpunk HUD console | <img src="public/examples/neon-dark.svg" width="380" alt="Neon theme" /> |
| `badge` · compact 32px shields pill | <img src="public/examples/badge-dark.svg" width="280" alt="Badge theme" /> |
| `mesh` · hero typography over mesh wash | <img src="public/examples/mesh-dark.svg" width="380" alt="Mesh theme" /> |
| `blueprint` · CAD title-block & spec sheet | <img src="public/examples/blueprint-dark.svg" width="380" alt="Blueprint theme" /> |
| `github` · Primer repo card & contribution matrix | <img src="public/examples/github-dark.svg" width="380" alt="GitHub theme" /> |
| `tokyo_night` · Activity bar & split Explorer tree | <img src="public/examples/tokyo_night-dark.svg" width="380" alt="Tokyo Night theme" /> |
| `dracula` · Neovim Lua buffer & Telescope float | <img src="public/examples/dracula-dark.svg" width="380" alt="Dracula theme" /> |
| `catppuccin` · macOS window, bento capsules & dock | <img src="public/examples/catppuccin-dark.svg" width="380" alt="Catppuccin theme" /> |
| `nord` · Arctic Swiss grid & frost spectrum | <img src="public/examples/nord-dark.svg" width="380" alt="Nord theme" /> |
| `gruvbox` · Retro TUI multiplexer & VU gauges | <img src="public/examples/gruvbox-dark.svg" width="380" alt="Gruvbox theme" /> |
| `monokai` · Sublime tab chrome & vertical minimap | <img src="public/examples/monokai-dark.svg" width="380" alt="Monokai Pro theme" /> |
| `one_dark` · Atom toolbar & right-hand Inspector | <img src="public/examples/one_dark-dark.svg" width="380" alt="One Dark Pro theme" /> |
| **Coming soon** · more themes in development | Have an idea? [Suggest a theme or feature](https://github.com/LienThuan04) |

## Options

All 34 snake_case parameters work on `/api/{username}` and `/live/{username}` where the selected theme supports them (`badge` and `compact` support focused subsets). Studio hides unsupported controls per theme and omits defaults from generated snippets. Unknown keys are ignored, invalid values fall back independently, and numeric options are rounded and clamped. See the [full Wiki reference](https://github.com/LienThuan04/Waka-TRACE/wiki) for [Card Studio tips](https://github.com/LienThuan04/Waka-TRACE/wiki#card-studio), [Caching & GitHub Camo](https://github.com/LienThuan04/Waka-TRACE/wiki#caching-and-github-camo), and [Troubleshooting](https://github.com/LienThuan04/Waka-TRACE/wiki#troubleshooting).

<details>
<summary>Every parameter, accepted value and default</summary>

| Parameter | Accepted values | Default | Effect |
|---|---|---|---|
| `theme` | `editorial`, `bento`, `terminal`, `glass`, `wave`, `compact`, `neon`, `badge`, `mesh`, `blueprint`, `github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark` | `editorial` | Card layout |
| `mode` | `dark`, `light` | `dark` | Base color polarity (overridden automatically when a custom `bg` or `gradient` luminance requires opposite ink contrast) |
| `range` | `auto`, `last_7_days`, `last_30_days`, `last_6_months`, `last_year`, `all_time`, `today` | `auto` | Time range; `auto` reads the user's configured public default window (`/stats`). `today` requires server-side owner API key configuration and is hidden in Studio for non-owner users |
| `source` | `wakatime`, `wakapi` | `wakatime` | Telemetry provider |
| `accent` | 3, 6 or 8 hex digits; optional `#` | `null` (theme auto) | Accent color override |
| `bg` | Hex color, `transparent`, or `gradient` | `null` (theme auto) | Card background; custom hex, `gradient`, and language bar/marker colors apply automatic WCAG contrast against the surface and track |
| `gradient` | 2–4 hex colors separated by `-` or `,` (e.g. `1b1938-3f2b96-0e3030`) | `[]` | Custom linear gradient stops used by `bg=gradient`, `border=gradient`, atmospheric patterns (`aurora`, `spotlight`, `horizon`, `mesh`, `grid_glow`), `glass`, and `mesh` |
| `gradient_angle` | Number, `0–360` | `135` | Linear gradient angle in degrees |
| `radius` | Number, `0–48` | `16` | Outer corner radius (`badge` caps at `16`) |
| `width` | Number, `300–900` | `460` (`bento`/`terminal`/`blueprint`/`github` & VS Code themes `480`) | Card width in px; `badge` auto-sizes from label text |
| `animated` | `true`, `false` | `true` | Enables CSS progress/shimmer/wave animations |
| `chart_style` | `bar`, `stacked`, `blocks`, `pills`, `ring`, `dots` | `bar` | Top Languages chart visualization |
| `lang_icon` | `dot`, `svg` | `dot` | Language marker style (`dot` uses Linguist colored dots; `svg` renders inline [`thesvg`](https://github.com/glincker/thesvg) logos when available and falls back to `dot` automatically) |
| `pattern` | `none`, `dots`, `grid`, `grid_glow`, `blueprint`, `crosshatch`, `diagonal`, `hex`, `circuit`, `waves`, `aurora`, `spotlight`, `horizon`, `mesh` | `none` | PatternCraft-inspired background pattern or radial glow overlay |
| `pattern_color` | 3, 6 or 8 hex digits; optional `#` | `null` (auto ink/accent) | Tint color override for geometric patterns and atmospheric glows |
| `pattern_opacity` | Number, `5–100` | `20` | Pattern and glow intensity percentage |
| `pattern_scale` | Number, `50–200` | `100` | Geometric pattern tile scale percentage (`50%–200%`) |
| `border` | `subtle`, `none`, `accent`, `gradient`, `glow`, `dashed` | `subtle` | Card frame border treatment |
| `font` | `default`, `rounded`, `mono`, `serif`, `condensed` | `default` | Font stack (`terminal` and `badge` default to `mono`) |
| `max_langs` | Number, `1–8` | `5` | Maximum number of languages rendered |
| `max_projects` | Number, `1–5` | `3` | Maximum number of project chips rendered when `hide_projects=false` |
| `title` | Trimmed non-empty text, max `60` chars | `null` (`Coding Activity`) | Custom card header title |
| `display_name` | Trimmed non-empty text, max `48` chars | `null` | Override displayed handle label (defaults to WakaTime display name or `@username`) |
| `hide_total` | `true`, `false` | `false` | Hide Total Time metric |
| `hide_daily_avg` | `true`, `false` | `false` | Hide Daily Average metric |
| `hide_best_day` | `true`, `false` | `false` | Hide Best Day metric |
| `hide_langs` | `true`, `false` | `false` | Hide Top Languages section |
| `hide_editors` | `true`, `false` | `false` | Hide top IDE / editor footer telemetry |
| `hide_os` | `true`, `false` | `false` | Hide operating system footer telemetry |
| `hide_projects` | `true`, `false` | `true` | Hide Projects grid (`false` shows project breakdown chips) |
| `hide_categories` | `true`, `false` | `true` | Hide coding/debugging categories footer item |
| `hide_header` | `true`, `false` | `false` | Hide card header row |
| `hide_percent` | `true`, `false` | `false` | Hide language percentages |
| `hide_other` | `true`, `false` | `false` | Exclude `Other` bucket and re-normalize remaining languages |

</details>

## Public API vs. server-only API key

**Visitors do not need to enter or share their WakaTime API key.**

- Every standard range (`auto`, `last_7_days`, `last_30_days`, `last_6_months`, `last_year`, `all_time`) uses WakaTime's unauthenticated public `/users/{username}/stats` API for visitors as long as the user turns on the two public checkboxes in WakaTime Profile Settings.
- Users should **never** paste their personal WakaTime API key into third-party websites.
- When `WAKATIME_API_KEY` + `WAKATIME_OWNER_USERNAME` are configured on the server and the requested username matches `WAKATIME_OWNER_USERNAME`, Waka-TRACE authenticates **all** ranges for the owner: `range=today` via `/users/current/status_bar/today` and `auto`/`last_7_days`/`last_30_days`/`last_6_months`/`last_year`/`all_time` via `/users/current/stats[/{range}]` (with transparent fallback to public endpoints). That unlocks true multi-range switching and range-scoped `projects` for the owner even when WakaTime's public profile range is locked to `all_time`. Without an owner API key, public `/users/{username}/stats` omits `projects` and follows the profile's public range setting. Each time range strictly renders its own upstream payload without mixing `today` projects into historical ranges.
- In Card Studio, `today` is **automatically hidden** from the **Time range** dropdown unless:
  1. `source` is `wakatime`, **and**
  2. `WAKATIME_API_KEY` + `WAKATIME_OWNER_USERNAME` are configured on the server, **and**
  3. the active username/ID in Card Studio matches `WAKATIME_OWNER_USERNAME` (case-insensitive, with or without `@`).

This guarantees visitors never run into confusing `401 Unauthorized` errors on a shared host while still letting self-hosters unlock `today` for their own profile safely on the server. See [the Wiki explanation](https://github.com/LienThuan04/Waka-TRACE/wiki#public-api-vs-server-only-owner-api-key) for full details.

## Self-hosting & personal deployment

You can clone or fork `Waka-TRACE` and deploy your own instance in a few minutes so your instance caches your snapshots and optionally unlocks `range=today` for your own WakaTime handle:

```sh
git clone https://github.com/LienThuan04/Waka-TRACE.git
cd Waka-TRACE
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

### Environment variables (`.env.example`)

| Variable | Default / Required | Scope | Purpose |
|---|---|---|---|
| `WAKATIME_API_URL` | `https://wakatime.com/api/v1` | Server | WakaTime v1 base URL |
| `WAKAPI_API_URL` | `https://wakapi.dev` | Server | Wakapi compat base URL when `source=wakapi` |
| `WAKATIME_API_KEY` | Optional (empty) | **Server only** | Optional personal WakaTime API key to unlock `range=today` and authenticated multi-range stats (`/users/current/stats/{range}`) on your own instance; never sent to browsers or accepted in query strings |
| `WAKATIME_OWNER_USERNAME` | Optional (empty) | Server (`page.tsx` + `client.ts`) | Your WakaTime username or UUID (must match the user whose key is in `WAKATIME_API_KEY` so authenticated owner stats and `today` activate only for your handle) |
| `NEXT_PUBLIC_SITE_URL` | Optional (empty) | Build / Public | Public origin used in generated snippets; falls back to request host headers when omitted |
| `NEXT_PUBLIC_DEMO_USERNAME` | Owner demo ID | Build / Public | Default preview user loaded when Card Studio username input is left blank |
| `NEXT_PUBLIC_DEMO_DISPLAY_NAME` | `LianHarman` | Build / Public | Default display label used for the blank Studio preview |
| `FEEDBACK_URL` | `https://github.com/LienThuan04` | Server | Destination for "Coming soon" tile and footer feedback links |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Optional (empty) | **Server only** | Upstash Redis REST cache (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` also supported) to serve last-known-good snapshots during WakaTime HTTP `202` compiling or upstream timeouts |
| `WAKA_STORE` | `on` (`off` disables) | Server | Set `off` to disable Redis snapshot caching |

> **Important when configuring `today` on your own deployment:** set `WAKATIME_OWNER_USERNAME` to the exact handle or User ID of the WakaTime account that owns `WAKATIME_API_KEY` (if your profile uses a UUID handle without a public alias, use the UUID — WakaTime returns `username: null` for those accounts). Never commit `.env`!

### Deploy targets

- **Vercel:** Import the repository in Vercel, keep build command `pnpm build`, and optionally add `WAKATIME_API_KEY` + `WAKATIME_OWNER_USERNAME` + Upstash env vars in Project Settings → Environment Variables.
- **Cloudflare Workers (OpenNext):** Full step-by-step checklist and troubleshooting guide in [`docs/DEPLOY-CLOUDFLARE.md`](docs/DEPLOY-CLOUDFLARE.md).

## README snapshot vs. live website embed

- `/api/{username}` returns a self-contained SVG snapshot (`Content-Type: image/svg+xml; charset=utf-8`, always HTTP `200` even for private/compiling/empty/unknown profiles so GitHub never shows broken image icons). New telemetry updates on each fresh HTTP request within GitHub Camo cache rules.
- `/live/{username}` renders a live React card with auto-refresh and posts its height (`{ type: "wt:height", height }`) to parent windows for seamless portfolio embeds. Copy **Live iframe** from Card Studio and review the safe parent listener snippet in the [Wiki iframe guide](https://github.com/LienThuan04/Waka-TRACE/wiki#iframe-and-auto-resize).
- `/api/{username}/stats` exposes normalized CORS-enabled JSON metrics for custom portfolio widgets.

## Icon

The app icon ([public/brand/icon.svg](public/brand/icon.svg), also the favicon `src/app/icon.svg` and Card Studio's header emblem) is original vector artwork: a 270° open indigo dial (`#4F46E5`) framing a rising teal activity trace and terminal node (`#14B8A6`). In empty or generic IDE states, `<TraceMark />` renders the matching inline vector dial and trace emblem.

Maintained by [LianHarman(LienThuan04)](https://github.com/LienThuan04) under the [MIT License](LICENSE).
