# PROGRESS — Waka-TRACE

Cập nhật: 2026-12-03 · **Hoàn thiện 18 Themes (thêm GitHub & 7 theme VS Code Workbench), tinh chỉnh 14 Background Pattern sắc nét & Đồng bộ toàn bộ tài liệu Markdown / Wiki**, chưa commit/push.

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
  - Thêm **8 theme mới** quen thuộc với lập trình viên (tổng cộng **18 themes**):
    - [github.tsx](../src/card/themes/github.tsx) (`theme=github`): Giao diện GitHub Primer Repository Card với header `user / wakatime-stats`, huy hiệu `Public`, dải 5 ô vuông đóng góp (`contribution heatmap`), bảng đếm Primer 1px và màu chuẩn GitHub Dark (`#0d1117`/`#161b22`/`#58a6ff`) & Light (`#ffffff`/`#f6f8fa`/`#0969da`).
    - [vscode-themes.tsx](../src/card/themes/vscode-themes.tsx): Bộ khung VS Code Workbench (`.wt-vscode-workbench`) với thanh tab editor có viền active phía trên, thanh breadcrumb (`user › Theme › file.ts`), ô KPI kiểu token cú pháp (`const totalTime`, `let dailyAverage`, `export peakDay`), đếm `[N modules]` và thanh trạng thái đáy (`main*`) cho 7 bảng màu chuẩn: `tokyo_night` (Tokyo Night & Day), `dracula` (Dracula & Alucard), `catppuccin` (Catppuccin Mocha & Latte), `nord` (Nord Polar Night & Snow Storm), `gruvbox` (Gruvbox Dark & Light), `monokai` (Monokai Pro), và `one_dark` (One Dark Pro & One Light).
  - Bổ sung bộ preset màu nền, màu nhấn (`accent`), màu pattern và gradient tương ứng trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), [PatternControl.tsx](../src/components/studio/PatternControl.tsx), [GradientControl.tsx](../src/components/studio/GradientControl.tsx), căn chỉnh `.previewStage > *` (`max-width: 100%; height: auto`) trong [CardStudio.module.css](../src/components/studio/CardStudio.module.css), cập nhật test và sinh lại **72 SVG mẫu** trong `public/examples/`.
- **Cập nhật đồng bộ toàn bộ tài liệu Markdown & Wiki — 2026-12-03:**
  - Cập nhật [README.md](../README.md), [wiki/Home.md](../wiki/Home.md), [docs/PROJECT.md](PROJECT.md), [docs/THEME-CONTRACT.md](THEME-CONTRACT.md), [docs/superpowers/specs/2026-12-01-waka-trace-design.md](superpowers/specs/2026-12-01-waka-trace-design.md) và [AGENTS.md](../AGENTS.md) để phản ánh đầy đủ 18 themes (kèm bảng ảnh preview Dark/Light cho `github`, `tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`), 14 PatternCraft patterns đã tinh chỉnh, quy tắc nền khung con bán trong suốt khi bật pattern, và bộ 72 SVG mẫu offline.

- **Rà soát & Khắc phục toàn diện Tùy chọn (Width, Font, Accent, Sample Data, Theme Switching) trên toàn bộ 18 Themes & 34 Options — 2026-12-03:**
  - **Sửa lỗi khóa chiều rộng thẻ (`width`) trong Card Studio**: Loại bỏ `max-width: 100%; height: auto` trên `.previewStage > *` trong [CardStudio.module.css](../src/components/studio/CardStudio.module.css) và `<img />` SVG preview trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx) (vốn ép mọi thẻ >410px bị thu hẹp theo cột preview và cắt mất viền phải), đồng thời mở rộng cột preview lên `minmax(520px, 1.05fr)`.
  - **Đồng bộ `width` (`300–900px`) & Nhập số mượt mà**: Chuẩn hóa `THEME_WIDTHS` trong [theme-registry.ts](../src/card/theme-registry.ts) và hàm `measure()` của cả 17 theme thẻ đầy đủ cho phép chỉnh tự do từ `300px` đến `900px` (thêm nút chọn nhanh `480px` bên cạnh `360px`/`460px`/`640px`/`840px`), và bổ sung `widthDraft` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx) để gõ số trực tiếp vào ô `Width in pixels` không bị clamp ngay ở chữ số đầu tiên.
  - **Bảo toàn toàn bộ tùy chọn khi đổi theme (`withOption`)**: Tách `serializeOptionEntries()` trong [embed.ts](../src/lib/embed.ts) để `withOption()` luôn giữ nguyên mọi tùy chọn người dùng đã chỉnh ngay cả khi đang đứng ở theme có tập tham số hẹp (`badge`, `compact`), chỉ lọc theo `supportedParams` khi xuất URL nhúng công khai (`serializeOptions`).
  - **Cách ly CSS Font (`.wt-font-*`) & Hỗ trợ đổi Font trên mọi theme**: Gắn inline `fontFamily: styled.fontStack` và class `.wt-font-${options.font}` trong [styles/index.ts](../src/card/styles/index.ts) để `<HeroCard />` trên banner không ghi đè font của `<PreviewCard />`, đồng thời cho phép `neon`, `blueprint` và 7 theme VS Code (`tokyo_night`, `dracula`, `catppuccin`, `nord`, `gruvbox`, `monokai`, `one_dark`) đổi sang `serif`, `rounded`, `condensed` trên toàn bộ token.
  - **Hiển thị rõ `accent`, `title`, `hide_*` và dữ liệu `Sample Data` động**:
    - Bổ sung `buildDemoCardData()` trong [demo-data.ts](../src/lib/demo-data.ts) để chế độ `Sample Data` phản hồi tức thì khi đổi `range` (`Last 7 Days`, `Last 30 Days`, `All Time`, ...), `hide_other` (cập nhật cả `Total Time` `29 hrs 27 mins` ↔ `28 hrs 27 mins` và `Daily Avg`), `max_langs`, `max_projects`, `source` và `display_name`.
    - Cập nhật `editorial`, `bento`, `terminal`, `glass`, `wave`, `mesh` để màu `accent` tùy chỉnh hiển thị rõ trên huy hiệu `range` pill và quầng sáng nền ở cả 2 chế độ Dark/Light; cập nhật `compact` hiển thị cả `title · displayName` và tự co chiều cao (`100px` → `72px` → `54px`) khi ẩn `Header` hoặc `Languages`.

## Trạng thái xác minh hiện tại

- `npm run examples`: exit 0, sinh **72 SVG offline** vào `public/examples/`.
- `npm run lint`: exit 0 (0 lỗi, 0 cảnh báo).
- `npm run typecheck`: exit 0 (0 lỗi).
- `npx vitest run`: **15/15 files, 113/113 tests pass**.
- `python3 scripts/check-doc-links.py`: **Checked 134 local paths/anchors; 0/10 remote pages; 0 deployment placeholders; 0 errors**.
- `npm run build`: exit 0 (`/` Dynamic, `/_not-found` Static, `/api/[username]` Dynamic, `/api/[username]/stats` Dynamic, `/icon.svg` Static, `/live/[username]` Dynamic).

## Bước tiếp theo

Chờ người dùng kiểm tra giao diện thực tế trên trình duyệt và chỉ định khi nào cần `git commit` / `git push` / deploy.

