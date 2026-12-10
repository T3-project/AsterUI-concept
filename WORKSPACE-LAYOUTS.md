# Aster — Workspace Layouts

Ngày thống nhất: 2026-12-11
Trạng thái: Đã chốt danh sách và mục đích của 8 layout; bố cục chi tiết sẽ được duyệt tiếp.

## Phạm vi

Aster đang ở giai đoạn Product Concept. Tài liệu này ghi nhận định hướng chức năng và UI/UX, không chốt công nghệ, kiến trúc hoặc cách triển khai. Không mô tả các layout dưới đây như những tính năng đã được hoàn thiện trong prototype hiện tại.

## 1. Các layout đã thống nhất

| Layout | Mục đích | Vai trò của AI | Trọng tâm không gian làm việc |
| --- | --- | --- | --- |
| Assistant | Hỏi đáp, tìm ý tưởng, brainstorming | Trợ lý đối thoại | Hội thoại và composer |
| Dev | Lập trình với AI Agent làm cơ phó | Cơ phó lập trình | Editor, Explorer, Review, Terminal và hội thoại |
| Orches | Điều phối nhiều agent làm việc song song | Đội ngũ agent thực hiện công việc | Agent, task, tiến độ và điều phối |
| Computer Use | Quan sát ứng dụng hoặc trang web để AI có ngữ cảnh làm việc tốt hơn; hỗ trợ tương tác | Người quan sát và hỗ trợ thao tác | Browser hoặc giao diện ứng dụng, hội thoại |
| Research | Nghiên cứu và tổng hợp tài liệu | Trợ lý nghiên cứu | Nguồn, tài liệu, browser, ghi chú và tổng hợp |
| Focus | Dành tối đa không gian cho việc trực tiếp can thiệp bằng công cụ | Hỗ trợ khi được gọi | Công cụ đang sử dụng |
| Canvas | Công việc trực quan, brainstorming và thiết kế ý tưởng, bao gồm non-coder | Đối tác sáng tạo | Canvas, sơ đồ, sticky notes và đối tượng trực quan |
| Office | Công việc văn phòng, bao gồm non-coder | Cơ phó văn phòng | Documents, Spreadsheets, Slides và PDF |

Danh sách công cụ ở cột cuối là định hướng bố cục, không phải danh sách tính năng đã duyệt chi tiết hoặc bắt buộc luôn hiển thị.

## 2. Nguyên tắc đề xuất để thống nhất khi bàn Application Shell

- Tám layout là các preset không gian làm việc trong cùng Aster Workspace, không phải tám ứng dụng riêng.
- Phân biệt Workspace Layout (cách bố trí giao diện), Session (công việc đang thực hiện) và Workbench (công cụ đang sử dụng).
- Chuyển layout không nên tạo session mới, đóng tài liệu hoặc làm mất công việc đang mở.
- Có thể gọi công cụ ngoài preset mặc định, tùy chỉnh panel, lưu bố cục riêng.
- Focus ưu tiên công cụ đang dùng; cách vào/thoát Focus sẽ được thống nhất khi bàn shell.
- AI có thể đề xuất layout, người dùng quyết định chuyển đổi.
- Các nguyên tắc trên là đề xuất thiết kế đang chờ duyệt chi tiết; chỉ danh sách và mục đích của 8 layout ở mục 1 được ghi nhận là đã chốt.

## 3. Bước tiếp theo — Application Shell

Thống nhất Title Bar, Sidebar/Activity Rail, Session Panel, Workbench, Terminal/Bottom Dock, Status Bar; vị trí bộ chuyển layout, các thành phần dùng chung và các thành phần thay đổi theo layout. Giữ ngôn ngữ thiết kế Modern UI/Floating Sidebar Islands hiện có làm nền để thảo luận.

Tham chiếu trạng thái prototype hiện tại: [CONCEPT.md](CONCEPT.md), [README.md](README.md).
