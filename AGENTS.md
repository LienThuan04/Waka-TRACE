# AGENTS.md — Waka-TRACE

Waka-TRACE (Telemetry Render & Activity Coding Engine) của `LianHarman(LienThuan04)`. Ứng dụng Next.js sinh card coding activity (SVG snapshot cho GitHub README, live iframe và JSON API cho website/Portfolio) từ dữ liệu WakaTime và Wakapi, với giao diện Card Studio theo `docs/DESIGN.md`.
Repo dự kiến: `https://github.com/LienThuan04/Waka-TRACE`. Branch: `main`.

## Bắt đầu phiên

1. Đọc `docs/PROGRESS.md` để nắm mốc hiện tại và đối chiếu với `git status` / `git log`.
2. Đọc `docs/PROJECT.md`, `docs/DESIGN.md`, `docs/THEME-CONTRACT.md` và spec `docs/superpowers/specs/2026-12-01-waka-trace-design.md` trước khi sửa code hoặc cấu hình.
3. Cập nhật `docs/PROGRESS.md` ngay sau mỗi mốc, kể cả lỗi và việc chưa xong.

## Tài liệu thiết kế & kỹ thuật

| Tài liệu | Đọc khi |
|---|---|
| `docs/DESIGN.md` | Thiết kế hoặc sửa UI Card Studio, bảng màu Indigo/White/Deep Teal, typography Inter Variable, spacing và các component. |
| `docs/superpowers/specs/2026-12-01-waka-trace-design.md` | Kiểm tra kiến trúc, nguồn dữ liệu WakaTime/Wakapi, danh sách 18 theme, 14 PatternCraft patterns, 34 query params và lộ trình 5 pha. |
| `docs/THEME-CONTRACT.md` | Thêm/sửa theme card, style axis hoặc hàm `measure()`. |
| `docs/PROJECT.md` | Tra cứu routes, luồng dữ liệu, biến môi trường và lệnh chạy dự án. |

## Quy tắc

- Giao tiếp với người dùng bằng tiếng Việt. Toàn bộ nội dung dự án (code, comment, tài liệu người dùng, `DESIGN.md`, `THEME-CONTRACT.md`, handoff, release notes, commit message) viết bằng tiếng Anh (trừ `AGENTS.md`, `docs/PROJECT.md`, `docs/PROGRESS.md` viết bằng tiếng Việt giống `Discord-PULSE`).
- Với câu hỏi file/symbol/quan hệ (sau khi có graphify-out), chạy `python -m graphify query "<câu hỏi>"` (hoặc `path` / `explain`) trước khi grep/mở code, rồi mở đúng `source_file:source_location`.
- Chạy git trong repo này (`git -C <đường dẫn repo> ...` khi đứng ngoài repo).
- Commit và push chỉ khi người dùng yêu cầu rõ ràng; commit không thêm `Co-authored-by`. Không sửa nội dung trong các repo anh em (`../LienThuan04/`, `../spotify-github-profile/`, `../Discord-Github-Profile/`).
- Tên tác giả hiển thị trong `README.md`, `LICENSE`, `package.json`, footer và metadata dùng đúng `LianHarman(LienThuan04)`.
- Không sao chép bất kỳ đoạn code nào từ `github-readme-stats`, `waka-readme` hay repo bên thứ ba; chỉ tham khảo hợp đồng API công khai của WakaTime/Wakapi và bảng màu GitHub Linguist rồi tự viết code mới.
- Trên Windows, luôn dùng `pnpm.cmd` (và `npm.cmd` nếu cần) vì PowerShell chặn `.ps1`.
