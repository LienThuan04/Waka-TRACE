# PROGRESS — Waka-TRACE

Cập nhật: 2026-12-01 · **Nâng cấp 14 Pattern kiểu `patterncraft.fun`, 2 Theme mới (`mesh`, `blueprint`) & Bộ tùy chỉnh nền chuyên sâu**, chưa commit/push.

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
  - Viết lại toàn bộ [wiki/Home.md](../wiki/Home.md) theo chuẩn single-page đầy đủ tương đồng `Discord-PULSE` và `Spotify-SPARK` (15 mục lục có neo `[↑ Back to contents](#contents)`, ảnh preview trực quan 10 theme Sáng/Tối + Notice states + 6 `chart_style` + `lang_icon=svg` + 14 PatternCraft `pattern` + 6 `border` + 5 `font`, danh sách 31 IDE & 57 ngôn ngữ `thesvg`, hướng dẫn `Public API vs. server-only owner API key`, header cache Camo/Redis chính xác, Troubleshooting & Development), đồng thời đồng bộ sang bản clone scratch của `Waka-TRACE.wiki`.
- **Tái thiết kế kiến trúc 5 theme (`bento`, `glass`, `neon`, `mesh`, `blueprint`) — 2026-12-03:**
  - Tách biệt rõ bố cục giữa các theme thay vì dùng chung một form: `bento` (asymmetric hero `1.55fr 1fr` + sub-tiles + split footer pills), `glass` (split-pane frosted sidebar 3 số liệu bên cạnh Languages + icon well kính nổi), `neon` (HUD telemetry console với top beam gradient, corner reticles, eyebrow LIVE TELEMETRY & vertical accent readout), `mesh` (hero `32px` Total Coded đặt trực tiếp trên 4-corner mesh wash + 1 sheet nổi gộp Languages/Projects), `blueprint` (title-block kỹ thuật 2 tầng `DWG WT-01`, bảng số liệu liền mạch 1px `01 TOTAL / 02 DAILY AVG / 03 PEAK DAY`, khung `[FIG. 01]` & stamp `REV 1.0`).
  - Cập nhật `THEME_BLURBS` trong [CardStudio.tsx](../src/components/studio/CardStudio.tsx), bảng gallery trong [README.md](../README.md) & [wiki/Home.md](../wiki/Home.md), bổ sung regression test trong [themes.test.tsx](../tests/themes.test.tsx) và sinh lại 56 SVG mẫu.
- **Rà soát & chuẩn hóa options cho toàn bộ 10 theme — 2026-12-03:**
  - [badge.tsx](../src/card/themes/badge.tsx): gắn `<StyleLayers />` (hỗ trợ `border=gradient` / `border=glow`), bật `accent` trong dark mode kèm tương phản chữ tự động, chỉnh `IdeMark` `size={15}`.
  - [compact.tsx](../src/card/themes/compact.tsx): tôn trọng `hide_total` khi `hide_langs=true`.
  - [glass.tsx](../src/card/themes/glass.tsx) & [neon.tsx](../src/card/themes/neon.tsx): tắt glow/orb mặc định khi `bg=transparent`.
  - [bento.tsx](../src/card/themes/bento.tsx) & [wave.tsx](../src/card/themes/wave.tsx): áp dụng `accent` cho range pill của Bento, dùng `effectiveMode` trong fallback Wave, đồng bộ giới hạn tiêu đề `60` ký tự cho tất cả theme có header title.
  - [CardStudio.tsx](../src/components/studio/CardStudio.tsx): ẩn ô `Card title` khi chọn `badge` và giữ nguyên cấu hình `chart_style` / `pattern` / `hide_*` khi chuyển qua lại giữa các theme.

## Trạng thái xác minh hiện tại

- `pnpm.cmd --dir d:\Coding\profileLienThuan04\Waka-TRACE examples`: exit 0, sinh **56 SVG offline** vào `public/examples/`.
- `pnpm.cmd --dir d:\Coding\profileLienThuan04\Waka-TRACE lint`: exit 0 (0 lỗi, 0 cảnh báo).
- `pnpm.cmd --dir d:\Coding\profileLienThuan04\Waka-TRACE typecheck`: exit 0 (0 lỗi).
- `pnpm.cmd --dir d:\Coding\profileLienThuan04\Waka-TRACE test --maxWorkers=1`: **15/15 files, 88/88 tests pass**.
- `python d:\Coding\profileLienThuan04\Waka-TRACE\scripts\check-doc-links.py`: **Checked 110 local paths/anchors; 0/10 remote pages; 0 deployment placeholders; 0 errors**.
- `pnpm.cmd --dir d:\Coding\profileLienThuan04\Waka-TRACE build`: exit 0 (`/` Dynamic, `/_not-found` Static, `/api/[username]` Dynamic, `/api/[username]/stats` Dynamic, `/icon.svg` Static, `/live/[username]` Dynamic).

## Bước tiếp theo

Chờ người dùng kiểm tra giao diện thực tế trên trình duyệt và chỉ định khi nào cần `git commit` / `git push` / deploy.
