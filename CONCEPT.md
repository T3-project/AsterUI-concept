# Aster — Functional & UX concept

## Định hướng

Agent-first, không phải code-first. Conversation/session là đơn vị điều phối, project là scope làm việc, agent là worker, task là đơn vị thực thi, artifact/diff là output có thể review. Workbench bổ sung IDE và công cụ desktop mà không rời session. Người dùng quyết định scope, model và approval gate; agent đề xuất hoặc thực hiện trong phạm vi được cấp quyền.

## Information architecture

- **Application shell**: menu, command palette, activity rail, sidebar, workbench, terminal dock, status bar. Ẩn/hiện và resize các panel; trạng thái đồng thời luôn thấy ở sidebar/status bar.
- **Workspace home**: chọn project và môi trường, tạo session, tiếp tục công việc, gợi ý use case.
- **Project navigation**: nhiều project, phiên theo project, tìm kiếm, nhánh Git; file explorer, source control. Concept production cần project settings, worktree, workspace trust, remote target.
- **Session**: chat history, attachment/context, agent mode/model, permission, trạng thái chạy. Trạng thái đề xuất: idle → queued → running → waiting for approval → completed / failed / cancelled / paused. Có thể chuyển phiên trong khi job đang chạy.
- **Workbench**: Editor, Review, Browser, Session agents, Artifacts, Terminal. Mỗi tab liên quan đến session/project đang chọn. Tương lai nên hỗ trợ pin tab, split/drag tab, file history, keyboard navigation, debug, browser devtools.
- **Global control plane**: Agent Manager, Task Queue, Automations, Plugins, Settings, Notifications. Người dùng quan sát nhiều session/project mà không cần vào từng chat.

## Interaction model

### A. Phát triển phần mềm

1. Người dùng tạo session với project/branch, mô tả goal, chọn mode và approval policy.
2. Orchestrator phân tích scope, tạo plan, chia các task có dependencies cho Architect, Builder, Verifier, Reviewer.
3. Worker chạy độc lập; session hiển thị log/timeline rút gọn, Agent Manager hiển thị activity toàn cục.
4. Worker tạo thay đổi file và artifact. Review hiển thị diff, cho phép xem từng file và duyệt hoặc yêu cầu sửa lại.
5. Agent chạy test/build trong terminal scope; output và report liên kết với task.
6. Sau approval, production mới có thể apply/commit/push theo permission tương ứng. Prototype chỉ thay đổi state UI.

### B. Trợ lý đa năng / computer-use

1. Chọn mode Ask hoặc Computer use; attach nội dung file, browser, app/screenshot làm context.
2. Agent đề xuất hành động, báo rõ ứng dụng/website/file được tác động và điều kiện cần xác nhận.
3. Workbench Browser / Editor / Terminal hiển thị tác động, hỗ trợ can thiệp người dùng. Concept production cần screen inspector và device control panel độc lập, consent, pause/stop ngay lập tức, nhật ký hành động.

### C. Điều phối nhiều dự án

1. Agent manager hiển thị trạng thái worker ở mọi project; Task Queue lọc và xử lý approval.
2. Session chạy song song trong môi trường cô lập; thông báo khi chờ quyết định hoặc kết thúc.
3. Automations định nghĩa lịch và workflow; khi trigger sẽ tạo task/session riêng có log và trạng thái.

## Nguyên tắc UX cần chốt trước khi chọn Tauri/GPUI

- Đơn giản khi hỏi nhanh, đầy đủ công cụ khi làm việc kỹ thuật sâu; home và chat-only không buộc mở tất cả panel.
- Trạng thái chạy, chờ review và kết thúc phải nhìn thấy ngay; không phụ thuộc màu đơn lẻ.
- Approval gate là phần thiết yếu, không giấu trong log: review thay đổi, giải thích phạm vi, cho phép pause/stop.
- Phân biệt rõ project scope, session scope và global scope; tránh nhầm file/terminal/agent giữa các project.
- Workbench điều chỉnh kích thước và tối đa hóa; về production ưu tiên trải nghiệm keyboard-first.
- Local-first design là hướng thiết kế, chưa có implementation lưu trữ thật.

## Chức năng nên có ở bản production sau khi duyệt layout

| Nhóm | Năng lực mở rộng |
| --- | --- |
| Core IDE | File editing thật, LSP, search, Git staging, worktrees, debugger, terminal PTY |
| Agent runtime | Model/provider profiles, orchestration graph, dependency scheduler, retries, cancellation, context budgeting, streaming tools |
| Security | Workspace trust, command policy, approval scopes, sandbox, secrets, audit logs, stop all |
| Desktop & browser | WebView nhiều tab, browser automation, app/window inspector, computer-use controls |
| Multi-project | Workspace isolation, remote environment, per-session state, restore, checkpoints |
| Collaboration & workflow | GitHub issues/PRs, task assignment, artifact history, scheduled/conditional automations |
| Personal assistant | Context sources, file search, local knowledge, document workflows, tool/plugin permission management |

Các mục này là đề xuất chức năng; không tuyên bố đã được thực hiện trong bản React. Không chốt kiến trúc backend/native ở giai đoạn này.
