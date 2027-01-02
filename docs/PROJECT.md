# Waka-TRACE — Telemetry Render & Activity Coding Engine (Coding Activity Card & Card Studio)

- Repo: `github.com/LienThuan04/Waka-TRACE` (branch **`main`**), phát triển và duy trì bởi `LianHarman(LienThuan04)`. Giấy phép: `LICENSE` (MIT).
- Trạng thái hiện tại: **Đã hoàn thiện Pha 0–5 & mở rộng lên 18 Themes (8 kiến trúc độc lập cho GitHub & VS Code) + 14 PatternCraft Patterns** (UI Studio, 18 themes với bố cục & `measure()` độc lập, 14 background patterns sắc nét, 31 logo IDE hoạt động & 57 logo ngôn ngữ `thesvg`, tách biệt nghiêm ngặt dữ liệu `projects` theo từng mốc `Time range`, gating phạm vi API key chủ host, 72 SVG mẫu offline, 115 unit tests, tài liệu README / Wiki / Cloudflare Deploy Guide). Chưa commit/push khi chưa được người dùng yêu cầu.
- Stack (đồng bộ với `Discord-PULSE`): Next.js `16.4.6` (App Router, `src/`), React `19.3.1`, TypeScript `6.0.3` (strict), Zod `4.6.7`, CSS Modules + CSS variables (không Tailwind, không UI kit), Vitest `5.1.2`, ESLint `9.39.5` flat config, `pnpm@12.21.0`, Node `>=22.0.0` (`24.x`). Sẵn sàng dual deploy lên Vercel và Cloudflare Workers (`@opennextjs/cloudflare` + `wrangler`).

## Hệ sinh thái 3 card Live Presence

| Sản phẩm | Vai trò |
|---|---|
| `Spotify-SPARK` | Nhạc đang nghe trên Spotify |
| `Discord-PULSE` | Trạng thái hoạt động & cosmetics trên Discord |
| `Waka-TRACE` | Hoạt động lập trình (thời gian code, ngôn ngữ, IDE hoạt động, OS, dự án) từ WakaTime / Wakapi |

## Routes (`src/app/`)

| Route | Mục đích |
|---|---|
| `/` | **Card Studio** theo hệ thiết kế 3 canvas (`docs/DESIGN.md`): ô username & display name mặc định trống (không cần xóa trước khi nhập), tự ẩn `today` nếu không phải chủ host có `WAKATIME_API_KEY`, chọn 18 themes + 14 PatternCraft patterns (`PatternControl`) + `ColorControl` + `GradientControl`, preview React/SVG, copy Markdown/HTML/Picture/iframe/SVG/JSON. |
| `/api/[username]` | Render card **SVG** tự chứa 100% (`image/svg+xml; charset=utf-8`, luôn HTTP `200` kể cả khi profile private/compiling/empty/not_found). Logo header tự nhận diện IDE đang hoạt động qua `IdeMark` (`src/card/parts/ide-icons.tsx`, dùng icon inline tree-shaken từ gói `thesvg`), không fetch ảnh ngoài lúc render. |
| `/api/[username]/stats` | JSON stats đã chuẩn hóa (CORS `*`) dùng cho Studio, `/live/[username]` và các trang Portfolio ngoài. |
| `/live/[username]` | Render **Live card** cho website/iframe; gửi chiều cao qua `postMessage({ type: "wt:height", height })`. |
| `/icon.svg` | Icon Chrono Trace gốc (vòng đo chàm `#4F46E5` khuyết góc 270° cùng đường trace tăng dần và điểm nút xanh ngọc `#14B8A6`), trùng khớp byte-by-byte với `public/brand/icon.svg`. |

## Themes & Style Axes (34 query params)

- **18 themes** (đều hỗ trợ `mode=dark|light`, tự đổi tương phản WCAG khi chọn nền/gradient sáng/tối, nền khung con bán trong suốt khi bật `pattern !== "none"`, và `measure()` tất định): `editorial` (mặc định), `bento`, `terminal`, `glass`, `wave`, `compact`, `neon`, `badge`, `mesh`, `blueprint`, `github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`.
- **Style axes, PatternCraft patterns & Icon ngôn ngữ**: `chart_style` (`bar|stacked|blocks|pills|ring|dots`), `lang_icon` (`dot|svg` — mặc định chấm màu, chọn `svg` sẽ hiển thị logo `thesvg` nếu có hoặc tự fallback chấm màu), `pattern` (14 mẫu lấy cảm hứng từ `patterncraft.fun`: `none|dots|grid|grid_glow|blueprint|crosshatch|diagonal|hex|circuit|waves|aurora|spotlight|horizon|mesh`) kèm `pattern_color`, `pattern_opacity` (`5–100`), `pattern_scale` (`50–200`), `border` (`subtle|none|accent|gradient|glow|dashed`), `font` (`default|rounded|mono|serif|condensed`).
- **Tùy biến kích thước & màu sắc**: `width` (`300–900px`, mặc định `460px`; `bento`/`terminal`/`blueprint`/`github` và 7 theme VS Code mặc định `480px`), `bg` (hex / `transparent` / `gradient`), `gradient` (2–4 màu), `gradient_angle` (`0–360°`), `accent`, `radius`, `title`, `display_name`, và 11 cờ `hide_*`.

## Env (`.env.example`)

| Biến | Ghi chú |
|---|---|
| `WAKATIME_API_URL` | Mặc định `https://wakatime.com/api/v1`. |
| `WAKAPI_API_URL` | Mặc định `https://wakapi.dev` cho `source=wakapi`. |
| `WAKATIME_API_KEY` / `WAKATIME_OWNER_USERNAME` | Tùy chọn phía server cho `range=today` hoặc stats riêng tư của chủ host; Card Studio tự ẩn `today` khi người dùng nhập handle khác hoặc chưa cấu hình khóa trên server. |
| `NEXT_PUBLIC_SITE_URL` | Origin công khai sinh mã nhúng; trống thì lấy theo request. |
| `NEXT_PUBLIC_DEMO_USERNAME` / `NEXT_PUBLIC_DEMO_DISPLAY_NAME` | Username & tên hiển thị demo dùng khi ô nhập Studio đang để trống. |
| `FEEDBACK_URL` | Link cho ô **Coming soon** và góp ý ở footer (mặc định trỏ GitHub chủ repo). |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` / `WAKA_STORE` | Tùy chọn Upstash Redis lưu snapshot tốt gần nhất khi WakaTime đang compile (`202`) hoặc lỗi tạm. |

## Lệnh kiểm tra

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd dev
pnpm.cmd lint
pnpm.cmd typecheck
pnpm.cmd test --maxWorkers=1
pnpm.cmd examples
pnpm.cmd build
python scripts/check-doc-links.py
```
