# Deploying Waka-TRACE to Cloudflare Workers (OpenNext)

This repository is preconfigured to deploy to Cloudflare Workers alongside Vercel using [OpenNext for Cloudflare](https://opennext.js.org/cloudflare): `opennextjs-cloudflare build` runs `next build`, compiles server routes into `.open-next/worker.js`, and places static assets under `.open-next/assets`.

## Before you start

- **CPU time.** Workers Free allows 10 ms CPU time per request; Workers Paid (\$5/month) raises the limit to 30 s. Heavy multi-widget SSR traffic is much safer on Workers Paid.
- **Caching.** Responses from Workers run in front of Cloudflare's CDN cache unless explicitly cached via KV/Redis; optional Upstash Redis (`KV_REST_API_URL` + `KV_REST_API_TOKEN`) keeps last-known-good snapshots available during WakaTime `202` compilation.
- **Runtime.** `wrangler.jsonc` enables `nodejs_compat` and `global_fetch_strictly_public` for `workerd`. Do not pass Node-only fetch options like `redirect: "error"`.
- **Dual hosting.** Vercel ignores `wrangler.jsonc` and `open-next.config.ts`, so both Vercel and Cloudflare Workers work from the same branch.

## 1. Repository configuration (already included)

- `pnpm-workspace.yaml` includes `packages: ["."]` and `allowBuilds` for `esbuild` and `workerd`.
- `wrangler.jsonc` sets Worker `"name": "waka-trace"`, `WORKER_SELF_REFERENCE` binding `"service": "waka-trace"`, `ASSETS` binding, observability, and public runtime `vars`:
  - `FEEDBACK_URL`
  - `WAKATIME_API_URL` (`https://wakatime.com/api/v1`)
  - `WAKAPI_API_URL` (`https://wakapi.dev`)
- `open-next.config.ts` exports `defineCloudflareConfig()`.
- `package.json` includes `preview`, `deploy`, `upload`, and `cf-typegen` scripts (run with `pnpm run <script>`).

## 2. Create the Worker in Cloudflare Dashboard

1. Open **Workers & Pages → Create → Import a repository → GitHub** and select your forked/cloned `Waka-TRACE` repo.
2. Set **Project name** to match `name` in `wrangler.jsonc` (`waka-trace`).
3. Configure **Settings → Build**:

   | Setting | Value |
   | --- | --- |
   | Build command | `pnpm exec opennextjs-cloudflare build` |
   | Deploy command | `pnpm exec opennextjs-cloudflare deploy` |
   | Preview command (optional) | `pnpm exec opennextjs-cloudflare upload` |
   | Production branch | `main` |

4. Under **Build variables and secrets** (used at build time):
   - Optional: `NEXT_PUBLIC_SITE_URL` (leave empty to derive the deployment origin automatically from request headers).
   - Optional: `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_DISPLAY_NAME` to customize the default Studio showcase handle.
   - `package.json` pins `"packageManager": "pnpm@12.21.0"`, so `PNPM_VERSION` is unnecessary unless your Cloudflare image overrides it.
5. Under **Settings → Variables and Secrets** (runtime):
   - Optional Secret: `WAKATIME_API_KEY` (stored as **Secret** so it is encrypted and preserved across deploys) plus `WAKATIME_OWNER_USERNAME` matching your WakaTime handle to unlock `range=today` in Studio only for your handle.
   - Optional Secrets: `KV_REST_API_URL` and `KV_REST_API_TOKEN` for Upstash Redis snapshot persistence.
   - Note: Plain-text variables in the Cloudflare dashboard are overwritten by `wrangler.jsonc` `vars` on every deploy; store tokens as **Secret** and plain config in `wrangler.jsonc`.

## 3. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ERR_PNPM_IGNORED_BUILDS … esbuild, workerd` | pnpm blocked postinstall scripts | Keep `esbuild: true` and `workerd: true` in `pnpm-workspace.yaml` `allowBuilds` |
| Worker deploy fails due to name mismatch | Dashboard Worker name differs from `wrangler.jsonc` | Make `name` and `services[0].service` in `wrangler.jsonc` match your Worker name |
| `today` missing from Studio Time range dropdown | Either `WAKATIME_API_KEY` or `WAKATIME_OWNER_USERNAME` is missing, or the entered username does not match `WAKATIME_OWNER_USERNAME` | Set both runtime variables in Cloudflare Settings → Variables and Secrets and enter your exact handle in Studio |
| `NEXT_PUBLIC_*` update has no effect | Public env vars are inlined at build time | Set them under **Build variables and secrets** and redeploy |
| `EPERM: operation not permitted, symlink` on Windows local preview | Windows symlink creation requires Developer Mode | Enable Windows Developer Mode for `pnpm run preview`, or deploy directly via Cloudflare Builds |
