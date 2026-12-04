# PROGRESS — Waka-TRACE

Cập nhật: 2026-12-04 · **Tái thiết kế kiến trúc độc lập cho 8 Theme (`github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`), tinh chỉnh 14 Background Pattern & Đồng bộ toàn bộ tài liệu / SVG mẫu**, chưa commit/push.

## Đang làm

(empty)

## Đã xong

- **Pha 0–3:** Hoàn thiện spec kiến trúc, data layer (`src/lib/waka/*`), 10 themes (`editorial`, `bento`, `terminal`, `glass`, `wave`, `compact`, `neon`, `badge`, `mesh`, `blueprint`), style axes, icon gốc (`public/brand/icon.svg` + `src/app/icon.svg`), `width` `300–900px`, tự động đổi tương phản WCAG cho nền/gradient sáng/tối, `ColorControl`, `GradientControl`, route `/api/[username]`, `/api/[username]/stats`, `/live/[username]`, và Card Studio tại `/`.
- **Active IDE & Language SVG (`thesvg@4.0.20`):**
  - `<IdeMark />` (`src/card/parts/ide-icons.tsx`) hiển thị logo inline `thesvg` cho **31 IDE/editor** (`dark`/`light` variant, `generic`, fallback `<TraceMark />`).
  - `lang_icon=dot|svg` (`src/card/parts/lang-icons.tsx`) hiển thị logo `thesvg` cho **57 ngôn ngữ** hoặc tự fallback về chấm màu Linguist mặc định.
- **Nâng cấp Pattern, Theme & Tùy biến lấy cảm hứng từ `patterncraft.fun`:**
  - Mở rộng `PATTERNS` lên **14 kiểu**: `none`, `dots`, `grid`, `grid_glow` (lưới + quầng sáng tỏa), `blueprint` (lưới kỹ thuật 2 cấp), `crosshatch`, `diagonal`, `hex`, `circuit`, `waves`, `aurora`, `spotlight` (chiếu rọi từ đỉnh), `horizon` (chân trời từ đáy), `mesh` (lưới màu 4 góc). Các pattern hình học có mặt nạ radial fade (`<mask>`) mờ dần ra viền.
  - Thêm **3 tham số tinh chỉnh pattern** (`pattern_color`, `pattern_opacity` `5–100`, `pattern_scale` `50–200`, tổng **34 query params**) + viền `border=dashed` (6 kiểu viền).
  - Thêm **2 theme mới** (`src/card/themes/mesh.tsx` và `src/card/themes/blueprint.tsx`, tổng **10 themes**) và để `editorial`/`glass`/`neon` tự nhường glow mặc định khi người dùng chọn pattern ánh sáng.
  - Xây dựng **<PatternControl />** (`src/components/studio/PatternControl.tsx`) hiển thị lưới 14 thẻ thumbnail preview trực tiếp kèm slider Intensity (`5–100%`), Scale (`50–200%`), bảng chọn màu `pattern_color` và nút Reset.
- **Pha 4 & Pha 5 — Tài liệu & Kiểm thử hoàn chỉnh:**
  - Cập nhật [README.md](../README.md), [wiki/Home.md](../wiki/Home.md), [docs/PROJECT.md](PROJECT.md), [tests/styles.test.tsx](../tests/styles.test.tsx), [tests/registry.test.ts](../tests/registry.test.ts), [tests/options.test.ts](../tests/options.test.ts), [tests/themes.test.tsx](../tests/themes.test.tsx), [tests/examples.test.ts](../tests/examples.test.ts), sinh **56 SVG mẫu** vào `public/examples/`.
- **CI/CD & Quy chuẩn Repo Sản phẩm (`.github/`):**
  - Thêm [ci.yml](../.github/workflows/ci.yml) với 3 job song song (`quality`: kiểm tra `.env` / lộ `waka_` API key, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `python3 scripts/check-doc-links.py`; `build`: `pnpm build` Vercel + `pnpm exec opennextjs-cloudflare build` Cloudflare Workers; `audit`: `pnpm audit --prod --audit-level=high`).
  - Thêm [dependabot.yml](../.github/dependabot.yml), [PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md), [bug_report.yml](../.github/ISSUE_TEMPLATE/bug_report.yml), [theme_request.yml](../.github/ISSUE_TEMPLATE/theme_request.yml), và gắn badge CI/MIT lên [README.md](../README.md).
- **Nâng cấp tài liệu Wiki (`wiki/Home.md`):**
  - Viết lại toàn bộ [wiki/Home.md](../wiki/Home.md) theo chuẩn single-page đầy đủ tương đồng `Discord-PULSE` và `Spotify-SPARK` (15 mục lục có neo `[↑ Back to contents](#contents)`, ảnh preview trực quan 18 theme Sáng/Tối + Notice states + 6 `chart_style` + `lang_icon=svg` + 14 PatternCraft `pattern` + 6 `border` + 5 `font`, danh sách 31 IDE & 57 ngôn ngữ `thesvg`, hướng dẫn `Public API vs. server-only owner API key`, header cache Camo/Redis chính xác, Troubleshooting & Development).
- **Tái thiết kế kiến trúc 5 theme (`bento`, `glass`, `neon`, `mesh`, `blueprint`) — 2026-12-03:**
  - Tách biệt rõ bố cục giữa các theme thay vì dùng chung một form: `bento` (asymmetric hero `1.55fr 1fr` + sub-tiles + split footer pills), `glass` (split-pane frosted sidebar 3 số liệu bên cạnh Languages + icon well kính nổi), `neon` (HUD telemetry console với top beam gradient, corner reticles, eyebrow LIVE TELEMETRY & vertical accent readout), `mesh` (hero `32px` Total Coded đặt trực tiếp trên 4-corner mesh wash + 1 sheet nổi gộp Languages/Projects), `blueprint` (title-block kỹ thuật 2 tầng `DWG WT-01`, bảng số liệu liền mạch 1px `01 TOTAL / 02 DAILY AVG / 03 PEAK DAY`, khung `[FIG. 01]` & stamp `REV 1.0`).
  - Cập nhật `THEME_BLURBS` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), bảng gallery trong [README.md](../README.md) & [wiki/Home.md](../wiki/Home.md), bổ sung regression test trong [themes.test.tsx](../tests/themes.test.tsx) và sinh lại 56 SVG mẫu.
- **Rà soát & chuẩn hóa options cho toàn bộ 10 theme — 2026-12-03:**
  - [badge.tsx](../src/card/themes/badge.tsx): gắn `<StyleLayers />` (hỗ trợ `border=gradient` / `border=glow`), bật `accent` trong dark mode kèm tương phản chữ tự động, chỉnh `IdeMark` `size={15}`.
  - [compact.tsx](../src/card/themes/compact.tsx): tôn trọng `hide_total` khi `hide_langs=true`.
  - [glass.tsx](../src/card/themes/glass.tsx) & [neon.tsx](../src/card/themes/neon.tsx): tắt glow/orb mặc định khi `bg=transparent`.
  - [bento.tsx](../src/card/themes/bento.tsx) & [wave.tsx](../src/card/themes/wave.tsx): áp dụng `accent` cho range pill của Bento, dùng `effectiveMode` trong fallback Wave, đồng bộ giới hạn tiêu đề `60` ký tự cho tất cả theme có header title.
  - [CardStudio.tsx](../src/components/studio/CardStudio.tsx): ẩn ô `Card title` khi chọn `badge` và giữ nguyên cấu hình `chart_style` / `pattern` / `hide_*` khi chuyển qua lại giữa các theme.
- **Chuẩn hóa môi trường AI Studio / Node.js 22 & Xác minh tương tác trình duyệt — 2026-12-03:**
  - Cập nhật [package.json](../package.json) (`engines.node: ">=22.0.0"`, script `dev`/`start` bind `-p 3000 -H 0.0.0.0`) và [next.config.ts](../next.config.ts) (`output: "standalone"`, `allowedDevOrigins` cho phép tải `/_next/static/chunks/*.js` từ cross-site preview iframe `*.run.app` mà không bị Next.js 16 chặn `403 Forbidden`), đồng thời cài đặt đầy đủ `node_modules`.
  - Cập nhật `<img src>` chế độ `SVG URL` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx) dùng đường dẫn tương đối `/api/...` để ảnh preview SVG trong Studio luôn tải trực tiếp từ origin hiện hành của server, giữ nguyên URL tuyệt đối cho các đoạn mã nhúng (`Markdown`, `HTML`, `Picture`, `Live iframe`, `SVG URL`, `JSON`).
  - Xác minh trực quan và tương tác trên trình duyệt thực tế (`http://localhost:3000`): chọn theme, đổi pattern/chart/màu, bật/tắt `Live API` / `Sample Data`, chuyển qua lại `Card` / `SVG URL` và các tab embed đều hoạt động mượt với 0 lỗi console.
- **Tinh chỉnh toàn bộ 14 Background Pattern & Bổ sung 8 Theme GitHub / VS Code (Tổng 18 Themes) — 2026-12-03:**
  - Nâng cấp độ sắc nét hình học của toàn bộ **14 Background pattern** trong [layers.tsx](../src/card/styles/layers.tsx), [styles/index.ts](../src/card/styles/index.ts) và thumbnail preview trong [PatternControl.tsx](../src/components/studio/PatternControl.tsx): `dots` (ma trận chấm so le kép), `grid` & `grid_glow` (lưới căn tâm `0.5px` + nút giao điểm), `blueprint` (lưới CAD 2 tầng + tâm ngắm crosshair), `crosshatch` (lưới nét đứt phụ + crosshair), `diagonal` (sọc chéo chính + sọc đứt phụ), `hex` (tổ ong lục giác liền mạch `28x48` có tâm node), `circuit` (mạch PCB vát góc 45° + lỗ via rỗng), `waves` (dải sóng bậc 3 kép), cùng các lớp ánh sáng đa tâm (`aurora`, `spotlight`, `horizon`, `mesh`) và tự động nhuộm màu accent cho các pattern kỹ thuật (`grid_glow`, `blueprint`, `crosshatch`, `hex`, `circuit`, `waves`).
  - Chuyển nền các khung con (`surfaceSoft`) sang bán trong suốt (`rgba(...)`) khi bật `pattern !== "none"` trên các theme nhiều lớp (`bento`, `neon`, `github` và 7 theme VS Code) để họa tiết nền hiển thị xuyên suốt toàn bộ thẻ.
  - Thêm **8 theme mới** quen thuộc với lập trình viên (tổng cộng **18 themes**): `github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`.
  - Bổ sung bộ preset màu nền, màu nhấn (`accent`), màu pattern và gradient tương ứng trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), [PatternControl.tsx](../src/components/studio/PatternControl.tsx), [GradientControl.tsx](../src/components/studio/GradientControl.tsx), cập nhật test và sinh lại **72 SVG mẫu** trong `public/examples/`.
- **Cập nhật đồng bộ toàn bộ tài liệu Markdown & Wiki — 2026-12-03:**
  - Cập nhật [README.md](../README.md), [wiki/Home.md](../wiki/Home.md), [docs/PROJECT.md](PROJECT.md), [docs/THEME-CONTRACT.md](THEME-CONTRACT.md), [docs/superpowers/specs/2026-12-01-waka-trace-design.md](superpowers/specs/2026-12-01-waka-trace-design.md) và [AGENTS.md](../AGENTS.md) để phản ánh đầy đủ 18 themes, 14 PatternCraft patterns đã tinh chỉnh, quy tắc nền khung con bán trong suốt khi bật pattern, và bộ 72 SVG mẫu offline.
- **Rà soát & Khắc phục toàn diện Tùy chọn (Width, Font, Accent, Sample Data, Theme Switching) trên toàn bộ 18 Themes & 34 Options — 2026-12-03:**
  - **Sửa lỗi khóa chiều rộng thẻ (`width`) trong Card Studio**: Loại bỏ `max-width: 100%; height: auto` trên `.previewStage > *` trong [CardStudio.module.css](../src/components/studio/CardStudio.module.css) và `<img />` SVG preview trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), mở rộng cột preview lên `minmax(520px, 1.05fr)`.
  - **Đồng bộ `width` (`300–900px`) & Nhập số mượt mà**: Chuẩn hóa `THEME_WIDTHS` trong [theme-registry.ts](../src/card/theme-registry.ts) và hàm `measure()` của cả 17 theme thẻ đầy đủ cho phép chỉnh tự do từ `300px` đến `900px` (thêm nút chọn nhanh `480px`), và bổ sung `widthDraft` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx).
  - **Bảo toàn toàn bộ tùy chọn khi đổi theme (`withOption`)**: Tách `serializeOptionEntries()` trong [embed.ts](../src/lib/embed.ts) để `withOption()` luôn giữ nguyên mọi tùy chọn người dùng đã chỉnh.
  - **Cách ly CSS Font (`.wt-font-*`) & Hỗ trợ đổi Font trên mọi theme**: Gắn inline `fontFamily: styled.fontStack` và class `.wt-font-${options.font}` trong [styles/index.ts](../src/card/styles/index.ts).
  - **Hiển thị rõ `accent`, `title`, `hide_*` và dữ liệu `Sample Data` động**: Bổ sung `buildDemoCardData()` trong [demo-data.ts](../src/lib/demo-data.ts).
- **Tái thiết kế kiến trúc độc lập cho 8 Theme (`github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`) — 2026-12-04:**
  - Thay thế bố cục dùng chung của 8 theme từ `github` trở đi bằng **8 kiến trúc không gian và hàm `measure()` hoàn toàn riêng biệt**:
    - `github` ([github.tsx](../src/card/themes/github.tsx), `.wt-github-contrib-grid`): Khung GitHub Repository + ma trận đóng góp nhiều hàng (`4x8` / `4x15` ô contribution calendar) đặt cạnh các ô KPI Primer 1px, dải ô màu diff trong header Languages và huy hiệu `Verified` ở footer.
    - `tokyo_night` ([vscode-themes.tsx](../src/card/themes/vscode-themes.tsx), `.wt-tokyo-activitybar`): Thanh VS Code Activity Bar dọc bên trái (`30px`) + Split Explorer Tree (`▾ EXPLORER` chứa các node `▸ const totalTime`, `▸ let dailyAvg`, `▸ export peakDay`) đặt song song với khung `editor.languages.ts` bên phải.
    - `dracula` (`.wt-dracula-gutter`): Khung Neovim Lua Buffer với tabline `NVIM`, lề đánh số dòng `01..04` chứa các phép gán `vim.g.total_time`, `vim.g.daily_avg`, `vim.g.peak_day` kèm chú thích ảo `-- comment`, khung nổi `╭─ Telescope Languages ❯` và thanh trạng thái `NORMAL` LuaLine.
    - `catppuccin` (`.wt-catppuccin-traffic`): Cửa sổ macOS bo tròn với 3 chấm đèn giao thông (`#f38ba8`, `#f9e2af`, `#a6e3a1`) và viên thuốc địa chỉ ở giữa, lưới Bento bất đối xứng (`1.35fr 1fr`) với thẻ Hero `✿ Total Coding Time` bên trái + các viên nang xếp chồng bên phải, và thanh dock capsule ở đáy.
    - `nord` (`.wt-nord-ledger`): Phong cách tối giản Bắc Âu (Arctic Swiss Horizon) với header chữ thoáng không đóng hộp, thanh phổ băng giá `Frost Spectrum` phân đoạn toàn chiều ngang và sổ cái 3 cột kẻ chỉ mảnh (`01 / TOTAL DURATION`, `02 / DAILY PACE`, `03 / PEAK OUTPUT`).
    - `gruvbox` (`.wt-gruvbox-tui-frame`): Giao diện Retro TUI Multiplexer (`btop` / `lazygit`) với tiêu đề khung ký tự hộp (`┌─[ Coding Activity ]`, `├─[ 01: TELEMETRY GAUGES ]`, `├─[ 02: LANGUAGE ALLOCATION ]`), thanh đo mức VU 10 đốt (`■■■■■■■■□□`) và dải phím chức năng `F1` ở đáy.
    - `monokai` (`.wt-monokai-minimap`): Giao diện Sublime Text với tab active có nút đóng `×`, dải thuộc tính JSON (`"total_time"`, `"daily_avg"`, `"peak_day"`) và cột **Sublime Minimap** dọc bên phải (`36px`) có khung trượt viewport cùng 18 dòng mã thu nhỏ đa sắc.
    - `one_dark` (`.wt-onedark-split`): Thanh công cụ Atom / JetBrains Fleet (`⌘ user`, `▶ wakatime`) + bố cục chia đôi đảo chiều (`1fr 152px`) đặt khung `Workspace · Languages` ở bên trái và cột `INSPECTOR` dọc (`✓ OK`) chứa các thẻ số liệu có chấm trạng thái ở bên phải.
  - Cập nhật `THEME_BLURBS` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), bổ sung kiểm thử cấu trúc DOM độc lập cho cả 18 theme trong [themes.test.tsx](../tests/themes.test.tsx), và sinh lại toàn bộ **72 SVG mẫu** trong `public/examples/`.

- **Rà soát & Khắc phục toàn diện 12 nút bật/tắt (`Animations`, `Header`, `Total time`, `Daily average`, `Best day`, `Languages`, `Projects`, `Editors`, `Operating system`, `Categories`, `Percentages`, `Include "Other"`) và `Time range` trên toàn bộ 18 Themes — 2026-12-04:**
  - **Tách biệt nghiêm ngặt dữ liệu `Projects` và số liệu theo đúng từng mốc `Time range` ([client.ts](../src/lib/waka/client.ts), [normalize.ts](../src/lib/waka/normalize.ts), [demo-data.ts](../src/lib/demo-data.ts), [CardStudio.tsx](../src/components/studio/CardStudio.tsx))**:
    - Mỗi mốc `Time range` chỉ hiển thị đúng dữ liệu `projects`, `best_day` và thống kê của chính mốc thời gian đó từ API gốc (tuyệt đối không gộp project của `today` sang `last_7_days`, `last_30_days` hay `all_time`).
    - Giải thích minh bạch ngay trong `CardStudio` khi người dùng chọn `WakaTime (Public API)`: WakaTime khóa `/users/{id}/stats/{range}` theo mốc range mặc định trong cài đặt hồ sơ công khai của người dùng và ẩn trường `projects` khỏi `/stats` công khai (chỉ endpoint plugin `/users/current/status_bar/today` với `WAKATIME_API_KEY` hoặc `Wakapi` mới trả về danh sách `projects`).
    - Cập nhật `buildDemoCardData()` trong [demo-data.ts](../src/lib/demo-data.ts) để mỗi mốc `Time range` (`today`, `last_7_days`, `last_30_days`, `last_6_months`, `last_year`, `all_time`) ở chế độ **Sample Data** có danh sách project riêng biệt, thứ tự/thời lượng project và số giờ thống kê tương ứng đúng với từng mốc thời gian, đồng thời đưa `"Other"` vào top 5 ngôn ngữ mẫu để nút **Include "Other"** thay đổi trực tiếp cả biểu đồ ngôn ngữ lẫn tổng thời gian ở mức mặc định `max_langs = 5`.
  - **Tinh chỉnh phản hồi của 12 nút bật/tắt & độ chính xác `measure()` qua 432 tổ hợp trên toàn bộ 18 Themes ([language-chart.tsx](../src/card/parts/language-chart.tsx), [styles/index.ts](../src/card/styles/index.ts), [bento.tsx](../src/card/themes/bento.tsx), [mesh.tsx](../src/card/themes/mesh.tsx), [blueprint.tsx](../src/card/themes/blueprint.tsx), [vscode-themes.tsx](../src/card/themes/vscode-themes.tsx))**:
    - Bổ sung hiệu ứng chuyển động (`wtGrow`, `wtPopIn`, `wtRingSpin`) kèm React key động theo trạng thái `animated` cho cả 6 kiểu biểu đồ (`bar`, `stacked`, `pills`, `ring`, `blocks`, `dots`) để bật/tắt **Animations** phát lại hiệu ứng ngay lập tức.
    - Sửa `BentoCard` ẩn hoàn toàn số liệu `Total Coded` khi tắt **Total time**, sửa `MeshCard` ẩn tiêu đề thẻ khi tắt **Header**, sửa `CatppuccinCard` ẩn phần trăm ngôn ngữ top khi tắt **Percentages**, và bổ sung tên người dùng vào thanh tabline của `DraculaCard`.
    - Đồng bộ chiều rộng truyền vào `<ProjectsGrid />` và `measureProjectsGrid()` trong `MeshCard` (`width - 10`) và `TokyoNightCard` (`size.width`), đồng thời đặt `display: "block"` cho lưới SVG nền và `SCHEMATIC_PAD_Y = 28` trong `BlueprintCard`, triệt tiêu hoàn toàn hiện tượng lệch chiều cao ở ngưỡng `width = 360px` khi bật đồng thời `Projects` + `Categories` (kiểm chứng tự động 432 tổ hợp `18 themes × 4 widths × 6 chart_style` trên trình duyệt thực tế với **0 lỗi tràn khung**).
    - Đồng bộ toàn bộ tài liệu ([README.md](../README.md), [wiki/Home.md](../wiki/Home.md), [docs/PROJECT.md](PROJECT.md), [docs/THEME-CONTRACT.md](THEME-CONTRACT.md), [docs/superpowers/specs/2026-12-01-waka-trace-design.md](superpowers/specs/2026-12-01-waka-trace-design.md)) và sinh lại **72 SVG mẫu** trong `public/examples/`.

## Trạng thái xác minh hiện tại

- `npm run examples`: exit 0, sinh **72 SVG offline** vào `public/examples/`.
- `npm run lint`: exit 0 (0 lỗi, 0 cảnh báo).
- `npm run typecheck`: exit 0 (0 lỗi).
- `npx vitest run`: **15/15 files, 115/115 tests pass**.
- `python3 scripts/check-doc-links.py`: **Checked 134 local paths/anchors; 0/10 remote pages; 0 deployment placeholders; 0 errors**.
- `npm run build`: exit 0 (`/` Dynamic, `/_not-found` Static, `/api/[username]` Dynamic, `/api/[username]/stats` Dynamic, `/icon.svg` Static, `/live/[username]` Dynamic).

## Bước tiếp theo

Chờ người dùng kiểm tra giao diện thực tế trên trình duyệt và chỉ định khi nào cần `git commit` / `git push` / deploy.


