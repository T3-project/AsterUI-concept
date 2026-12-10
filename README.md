# v0.3.3 — Editor Explorer hotfix

- Files nằm trong Editor, Changes nằm trong Review. Nút đóng/mở ở cuối thanh công cụ tương ứng; Browser, Agents và Artifacts không còn Explorer. Kéo cạnh trái của Explorer để thay đổi chiều rộng trong công cụ hiện tại. Ctrl/Cmd+Shift+E vẫn mở Editor cùng Files.

# v0.3.3 — Session Tabs & Tab Hierarchy

- Session tabs theo project: chỉ các phiên đang mở/ghim, có menu mở lại phiên, đóng tab không xóa session, ghim từ menu hoặc sidebar. Phiên giữ bản nháp prompt và layout panel khi chuyển tab trong lần chạy.
- Active tabs của session, workbench và editor có nền/viền tương phản, accent, trạng thái hover/close; giữ cả Connected/Pill. Header chat thu gọn còn project, branch, trạng thái, agent và thao tác.

## v0.3.2 — Floating Sidebar Islands

- Bỏ project picker bên ngoài đảo Projects. Project đang focus có nền tint, accent line và chữ đậm; click tên để focus, click mũi tên để bung/gập session độc lập. Sidebar gồm bốn đảo: điều hướng, Projects/Sessions, trạng thái agent và tài khoản.
- Explorer và Git Changes nằm ở panel riêng bên phải. Sidebar bên trái giữ danh sách project/session. Kéo cạnh trái của Explorer để đổi chiều rộng; nút Toggle Explorer hoặc Ctrl/Cmd+Shift+E để truy cập.
- Settings → Appearance: Glass/Solid, Surface opacity (45–95%, mặc định 72%), Default/Compact và Connected/Pill tabs.
- Hiệu ứng glass mô phỏng bằng CSS trên nền cửa sổ của app; không phải native OS transparency.
- Mở `preview.html` offline hoặc `npm run dev`.

---

# Aster — Agentic desktop workspace

**Design prototype v0.3.3 — Modern UI** · React · Desktop-first · Offline

Aster là tên tạm cho concept phần mềm cá nhân kết hợp Agentic IDE, AI-native IDE, Desktop AI Agent Client và Multi-Agent Orchestrator. Thiết kế tham khảo các ảnh Antigravity, OpenCode, Codex mà người dùng cung cấp, kết hợp design system Modern UI 2026 của VS Code: bề mặt trung tính, khoảng cách 6 px giữa các panel chính, connected tabs, layout density và typography nhất quán.

## 1. Xem ngay, không cần cài đặt

1. Giải nén file ZIP.
2. Mở **`preview.html`** bằng Chrome, Edge hoặc Firefox (khuyến nghị màn hình từ 1280 × 720; tốt nhất 1440 × 900 trở lên). Đây là HTML tự chứa, gồm React, CSS và dữ liệu mẫu, không cần internet.
3. Hoặc mở `index.html` trong thư mục đã giải nén. Không được tách `index.html` khỏi thư mục `src` và `vendor`.

Nếu trình duyệt hạn chế `file://`, có thể dùng Node.js:

```bash
npm run dev
```

Mở `http://localhost:5173`. Không cần `npm install` để chạy preview. Nếu cổng bị dùng, đặt biến môi trường `PORT` trước khi chạy. Hoặc dùng Python: `python -m http.server 5173` từ thư mục dự án.

## 2. Trải nghiệm các màn hình

Mặc định mở Home tối giản. Chọn phiên Implement checkout validation của NexGear để xem hội thoại và review code; bật terminal bằng nút Toggle terminal ở title bar. Tất cả nội dung chỉ là **dữ liệu minh họa**, không phải dữ liệu thật từ các dự án của người dùng.

| Màn hình / vùng | Tương tác thử nghiệm |
| --- | --- |
| Home / New session | Tạo phiên, chọn dự án, chọn model và mode, thử prompt gợi ý, xem phiên đang chạy |
| Projects & Sessions | Mở/thu gọn dự án, tìm phiên, chuyển phiên, đổi tên, tạm dừng, xóa phiên mô phỏng, thêm project mẫu |
| Chat / Orchestrator | Gửi prompt, gắn file/browser context, chọn Build/Plan/Ask/Multi-agent/Computer use, chọn policy, xem plan và tool activity, duyệt thay đổi |
| Editor | Cây thư mục, tab file, syntax highlight C#/JSON/TSX/Rust đơn giản, chế độ edit bằng textarea, sửa code trong RAM |
| Review | Danh sách file thay đổi, diff xanh/đỏ, unified/split, filter đã/chưa review, đánh dấu từng file, approve all |
| Browser | Address bar, back/forward/reload, local checkout mô phỏng, tăng giảm số lượng, mobile viewport, attach browser context. Link ngoài chỉ mở trình duyệt thật nếu nhấn nút Open external. |
| Terminal | Log build/test mẫu, terminal tab, tạo shell mẫu, nhập `help`, `ls`, `pwd`, `git status`, `dotnet build`, `dotnet test`, `clear`. Không có thực thi shell thật. |
| Artifacts | Implementation plan, walkthrough, test report; copy và export Markdown mẫu |
| Session agents | Orchestrator và worker, phân vai trò, xem model/progress, pause/run, thêm agent, xem activity |
| Agent manager | Tổng quan agent theo nhiều project, filter, agent activity, chuyển đến session |
| Task queue | Filter trạng thái, tạo task, pause/resume/approve, xem chi tiết và mở phiên liên quan |
| Automations | Workflow lịch mẫu, thêm/bật/tắt và Run now đưa công việc vào hàng đợi mô phỏng |
| Plugins & tools | Bật/tắt quyền truy cập công cụ giả lập, thêm connector placeholder |
| Settings | Appearance, default model, execution mode, permissions, shortcuts, reset preference |
| Command palette | Ctrl/Cmd+K, tìm và mở lệnh; Ctrl/Cmd+P tìm file |

Có light/dark theme, Default/Compact density và Connected/Pill tabs. Chỉnh trong Customize layout ở title bar hoặc Settings → Appearance. Kéo ranh giới giữa sidebar/chat/workbench và mép trên terminal để đổi kích thước; nút trên title bar cho phép ẩn/hiện vùng. Nút maximize trên workbench để tập trung editor, browser hoặc agent inspector.

## 3. Luồng demo đề xuất để duyệt UX

1. Chọn phiên Implement checkout validation trong sidebar. Xem Implementation plan, sau đó nhấn Review hoặc một file được đề xuất.
2. Chuyển Review từ unified sang split, mark reviewed từng file, rồi Approve all.
3. Chọn Editor, mở file khác, vào chế độ edit, thay đổi nội dung và Finish editing.
4. Chọn Browser, thử địa chỉ local, mock checkout, thay đổi viewport và Attach context.
5. Nhập `dotnet test` vào Terminal, chuyển qua Output, Problems và Tasks.
6. Vào Agent manager từ sidebar; tạo agent, pause/resume và xem activity. Mở Task queue để tạo tác vụ mới.
7. Nhấn New session, nhập yêu cầu, gửi và xem phản hồi mô phỏng. Dùng model/mode/permission menu.
8. Đổi theme từ title bar, thử command palette và kéo đổi kích thước panel.

## 4. Cấu trúc mã nguồn

```text
aster-desktop/
  preview.html       # Bản HTML standalone đã build
  index.html         # Entry HTML đọc assets rời
  package.json       # npm run dev / npm run build
  server.mjs         # Local preview server, không dependency
  build.cjs          # Transpile JSX + đóng gói HTML
  src/
    app.jsx          # React UI, component và state mô phỏng (nguồn chính)
    app.js           # JS đã transpile, không sửa trực tiếp nếu có thể
    data.js          # Mock project/session/agent/task/file/plugin/automation data
    styles.css       # Design tokens, layout, light/dark, responsive rules
  vendor/            # React / ReactDOM UMD được đóng gói để chạy offline
  screenshots/       # Ảnh chụp bản preview
  CONCEPT.md         # Kiến trúc chức năng ở mức UX, không chốt công nghệ native
  README.md
```

Sửa `styles.css` hoặc `data.js` rồi reload `index.html` để xem thay đổi. Nếu sửa JSX, chạy `npm install` (cần internet lần đầu để lấy TypeScript) rồi `npm run build`. React runtime đóng gói là React 16.0/ReactDOM 16.0.1 do môi trường tạo bản offline; lớp component tương thích với runtime này. Đây không phải đề xuất sử dụng React phiên bản cũ cho bản production. Không có SDK AI, Tauri, GPUI, Monaco, xterm.js hoặc backend trong prototype.

## 5. Giới hạn và quyết định thiết kế

- Đây là concept UI tương tác, không phải Agentic IDE chạy thật. Mọi model, plugin, lịch tự động, task, quyền hệ thống, diff, test và tool call chỉ mô phỏng. Không thực thi lệnh, không đọc ghi filesystem thực, không lấy token hay gọi API AI. Browser trong workbench là trang giả lập, không phải WebView điều khiển website thật.
- Dữ liệu session, file edit, agent/task và automation chỉ sống trong state của trang. Reload trả về dữ liệu mẫu; một số preference (theme/model/mode/policy/sidebar) lưu bằng localStorage nếu trình duyệt cho phép.
- Code editor, diff, terminal, browser, settings và workflow automation thể hiện concept UX, chưa có đầy đủ tính năng IDE thực như language server, debugging, breakpoint, git staging, worktree isolation, multi-pane editor, remote workspace, agent memory, secret manager hoặc MCP runtime.
- Tên Aster, accent xanh, UI tiếng Anh, dữ liệu NexGear/EStudy/Pleiades và màn hình mở mặc định là quyết định tạm để đánh giá thiết kế. Có thể thay đổi sau khi duyệt.
- Kiểm thử trong Chromium headless bằng nội dung HTML inline (môi trường render chặn điều hướng trực tiếp file:// và localhost). Luồng editor, browser, agent, task, terminal, home, dark theme, review và command palette đã chạy không lỗi JavaScript. Chưa kiểm thử trên hệ điều hành/trình duyệt thực của người dùng.

Các runtime React và ReactDOM được phân phối theo giấy phép MIT, xem `vendor/LICENSE.txt`.
