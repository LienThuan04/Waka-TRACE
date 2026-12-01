# Waka-TRACE Wiki

Comprehensive reference for **Waka-TRACE** (*Telemetry Render & Activity Coding Engine*) — maintained by [LianHarman(LienThuan04)](https://github.com/LienThuan04).

---

## Themes

All 10 built-in themes follow [`docs/THEME-CONTRACT.md`](https://github.com/LienThuan04/Waka-TRACE/blob/main/docs/THEME-CONTRACT.md): pure React components rendered to inline SVG via `renderToStaticMarkup` (`react-dom/server.edge`), zero external images or font requests, deterministic `measure()` bounding boxes, automatic WCAG contrast polarity when pairing custom backgrounds or gradients, and inline active IDE header emblems (`IdeMark`).

### Dark and light previews

| Theme | Dark Mode | Light Mode |
|---|---|---|
| `editorial` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/editorial-dark.svg" width="320" alt="Editorial dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/editorial-light.svg" width="320" alt="Editorial light" /> |
| `bento` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/bento-dark.svg" width="320" alt="Bento dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/bento-light.svg" width="320" alt="Bento light" /> |
| `terminal` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/terminal-dark.svg" width="320" alt="Terminal dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/terminal-light.svg" width="320" alt="Terminal light" /> |
| `glass` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/glass-dark.svg" width="320" alt="Glass dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/glass-light.svg" width="320" alt="Glass light" /> |
| `wave` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/wave-dark.svg" width="320" alt="Wave dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/wave-light.svg" width="320" alt="Wave light" /> |
| `compact` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/compact-dark.svg" width="320" alt="Compact dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/compact-light.svg" width="320" alt="Compact light" /> |
| `neon` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/neon-dark.svg" width="320" alt="Neon dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/neon-light.svg" width="320" alt="Neon light" /> |
| `badge` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/badge-dark.svg" width="260" alt="Badge dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/badge-light.svg" width="260" alt="Badge light" /> |
| `mesh` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/mesh-dark.svg" width="320" alt="Mesh dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/mesh-light.svg" width="320" alt="Mesh light" /> |
| `blueprint` | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/blueprint-dark.svg" width="320" alt="Blueprint dark" /> | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/blueprint-light.svg" width="320" alt="Blueprint light" /> |

<details>
<summary>Notice states, projects grid & Wave contrast checks</summary>

| State | Preview |
|---|---|
| Projects grid (`hide_projects=false`) | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/editorial-projects-dark.svg" width="320" alt="Editorial with projects" /> |
| Empty coding window | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/editorial-empty-dark.svg" width="320" alt="Editorial empty notice" /> |
| Private profile notice | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/editorial-private-dark.svg" width="320" alt="Editorial private notice" /> |
| Wave bright language ink (`JavaScript` yellow) | <img src="https://github.com/LienThuan04/Waka-TRACE/raw/main/public/examples/wave-js-contrast-dark.svg" width="320" alt="Wave bright background contrast" /> |

</details>

---

## Style axes and custom gradients

Waka-TRACE exposes 4 composable visual axes alongside custom background/gradient parameters:

1. **`chart_style`**: `bar` (default), `stacked`, `blocks`, `pills`, `ring`, `dots`.
2. **`lang_icon`**: `dot` (default Linguist colored dot) or `svg` (inline [`thesvg`](https://github.com/glincker/thesvg) language logos with automatic fallback to `dot` for unmapped languages).
3. **`pattern`**: `none` (default), `dots`, `grid`, `grid_glow`, `blueprint`, `crosshatch`, `diagonal`, `hex`, `circuit`, `waves`, `aurora`, `spotlight`, `horizon`, `mesh`.
4. **`pattern_color` / `pattern_opacity` / `pattern_scale`**: Fine-tune any PatternCraft-inspired background with custom tint hex, `5–100%` intensity, and `50–200%` geometric tile scale.
5. **`border`**: `subtle` (default), `none`, `accent`, `gradient`, `glow`, `dashed`.
6. **`font`**: `default`, `rounded`, `mono`, `serif`, `condensed`.

### Custom gradients & automatic contrast

- Pass `bg=gradient` together with `gradient=hex1-hex2[-hex3-hex4]` and `gradient_angle=0..360` to render your own multi-stop linear background gradient across every theme.
- The `gradient` parameter also drives `border=gradient`, `pattern=aurora`, and the default backdrop of `theme=glass`.
- Waka-TRACE evaluates WCAG relative sRGB luminance (`isLightHex` / `isLightGradient`) on custom backgrounds and gradients. Even if `mode=dark`, choosing a bright background like `bg=f6f8fa` or a pastel gradient like `gradient=fef08a-bae6fd` automatically flips body ink to dark charcoal so text always stays legible.

---

## WakaTime and Wakapi setup

### WakaTime public checklist

1. Install the official WakaTime plugin in your IDE (`VS Code`, `Cursor`, `Antigravity`, `Neovim`, `JetBrains`, `Xcode`, `Zed`, etc.) and code for a few minutes.
2. Open WakaTime **Settings → Profile** and check **both**:
   - **Display code time publicly**
   - **Display languages, editors, os, categories publicly**
3. Make sure your account username or User ID (`66e506fe-...`) is entered accurately. Leading `@` signs are stripped automatically.

### Status notices explained

| Status | When it appears | What to do |
|---|---|---|
| `private` | Upstream returns `401`/`403` or `is_coding_activity_visible=false` | Enable both public stats checkboxes in WakaTime Settings → Profile |
| `compiling` | Upstream returns `202` or `is_up_to_date=false` with zero metrics | WakaTime is generating your public window; wait 1–2 minutes and refresh (or configure Upstash Redis to serve cached snapshots meanwhile) |
| `empty` | Brand-new profile before WakaTime aggregates its first completed day (`totalSeconds=0`) | Keep coding in your IDE; WakaTime updates aggregated public windows after the first completed day |
| `not_found` | Upstream returns `404` | Verify your exact username or WakaTime User ID |
| HTTP 400 range mismatch | Profile only exposes e.g. `all_time` publicly while `last_7_days` was requested | Waka-TRACE automatically falls back to `/users/{username}/stats` (`range=auto`) and still returns your card |

### Wakapi support

Set `source=wakapi` in query parameters (or choose **Wakapi (Compat API)** in Card Studio). Self-hosters running a private Wakapi server can override `WAKAPI_API_URL` in `.env` or `wrangler.jsonc`.

---

## Public API vs. server-only owner API key

One common question when deploying **Waka-TRACE** is whether visitors need to supply an API key to view their coding card.

- **For all public stats (`auto`, `last_7_days`, `last_30_days`, `last_6_months`, `last_year`, `all_time`):** **NO API key is needed.** Waka-TRACE calls WakaTime's public read-only `/api/v1/users/{username}/stats` endpoint, so anyone can paste their public username/User ID and generate an SVG or live embed immediately.
- **Why `today` is hidden on other handles:** WakaTime's same-day `/users/current/status_bar/today` endpoint requires an authenticated `WAKATIME_API_KEY`. On a hosted Card Studio, letting other users trigger server requests with the host's personal `WAKATIME_API_KEY` would fail or leak the host's own account data, while asking visitors to paste their own key in a browser form is an anti-pattern. Therefore:
  - Card Studio hides `today` from the **Time range** selector whenever `WAKATIME_API_KEY` is unset, `WAKATIME_OWNER_USERNAME` does not match the active Studio username, or `source=wakapi`.
  - Direct API requests to `/api/{other_user}?range=today` also safely fall through to the public stats endpoint instead of using the owner's key.

### Enabling `today` on your personal deployment

When you clone/fork `Waka-TRACE` and deploy your own copy:

1. Set `WAKATIME_API_KEY` in your hosting provider's **encrypted Secrets** (Vercel Environment Variables or Cloudflare Workers Secrets).
2. Set `WAKATIME_OWNER_USERNAME` to your exact WakaTime username or User ID (e.g. `66e506fe-4593-425e-9957-fefffdd20a83` if your account uses a UUID handle).
3. Rebuild/redeploy so Server Components pick up the new environment configuration. Whenever Card Studio loads your handle (including the blank default preview), `today` becomes selectable for you while remaining hidden for any other username typed into Studio.

---

## Iframe and auto-resize

For personal websites or portfolios, copy **Live iframe** from Card Studio (`/live/{username}` emits `{ type: "wt:height", height }` via `postMessage` whenever its `ResizeObserver` detects layout changes). Validate both `event.origin` and `event.source` before resizing:

```html
<iframe
  id="waka-trace-card"
  src="https://your-deployment.vercel.app/live/YOUR_WAKATIME_USERNAME?theme=editorial&mode=dark&bg=transparent"
  style="width: 100%; max-width: 460px; border: 0; background: transparent;"
  loading="lazy"
  title="WakaTime coding activity"
></iframe>
<script>
  (() => {
    const allowedOrigin = "https://your-deployment.vercel.app";
    const frame = document.getElementById("waka-trace-card");
    window.addEventListener("message", (event) => {
      if (event.origin !== allowedOrigin || event.source !== frame?.contentWindow) return;
      if (event.data?.type !== "wt:height") return;
      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 0 && height < 10000) {
        frame.style.height = `${Math.ceil(height)}px`;
      }
    });
  })();
</script>
```

---

## Architecture and development

- [Architecture Design Spec](https://github.com/LienThuan04/Waka-TRACE/blob/main/docs/superpowers/specs/2026-12-01-waka-trace-design.md)
- [Theme Contract](https://github.com/LienThuan04/Waka-TRACE/blob/main/docs/THEME-CONTRACT.md)
- [Editorial Design System](https://github.com/LienThuan04/Waka-TRACE/blob/main/docs/DESIGN.md)
- [Cloudflare Workers Deploy Guide](https://github.com/LienThuan04/Waka-TRACE/blob/main/docs/DEPLOY-CLOUDFLARE.md)

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm examples
pnpm build
```
