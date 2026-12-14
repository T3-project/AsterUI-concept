# Aster

Prototype web React và Vite. Giao diện dùng toàn bộ vùng hiển thị của trình duyệt. Dữ liệu mẫu và tùy chọn lưu trên trình duyệt.

## Chạy tại máy

```sh
npm ci
npm run dev
```

Mở [Aster](http://localhost:5173/). Khi chiều rộng dưới 680 px, chat, sidebar và công cụ dùng chung vùng hiển thị. Nhấn logo để mở sidebar và biểu tượng bên phải để mở công cụ. Khi vùng công cụ hẹp hơn 420 px, Explorer thu gọn theo mặc định.

## Đóng gói

- `npm run build` tạo thư mục `dist`. Dùng `npm run preview` để kiểm tra bản build.
- `npm run standalone` tạo `release/Aster.html` với mã, phông chữ, biểu tượng và worker của trình soạn thảo được nhúng trong một tệp. Mở bằng trình duyệt hiện đại. Trình duyệt có thể giới hạn lưu dữ liệu khi mở tệp trực tiếp.

## Thử nhánh giao diện agent

- Nhấn **Alt+K** để mở bảng lệnh, **Alt+S** để tìm trong lịch sử và **Alt+N** để mở phiên mới. Trong thanh tìm kiếm, dùng `>` cho lệnh, `@` cho file, `#` cho project, `:` cho agent, `!` cho Inbox và thông báo, `*` cho bookmark hoặc `?` để tra phím.
- Vào **Settings → Keyboard Shortcuts** để ghi tổ hợp mới, xem xung đột hoặc nhập và xuất cấu hình JSON. Aster mặc định dùng bộ phím Web. Chế độ Desktop dùng để thử bố cục phím cho ứng dụng tương lai. Trình duyệt và hệ điều hành có thể giữ lại một số tổ hợp.
- Trong ô nhập, gõ `@` để đính kèm ngữ cảnh hoặc `/` để chọn thao tác. Khi ô trống, **Shift+Tab** chuyển giữa Ask, Plan và Edit. Trong lúc agent chạy, gửi tiếp để xếp hàng hoặc dùng Steer để bổ sung chỉ dẫn.
- Thử Plan, duyệt kế hoạch và mở Changes. Chọn dòng để thêm nhận xét, dùng **Ctrl+Enter** để gửi cả nhóm. Accept áp dụng bản nháp cho file cục bộ. Nhấp tên yêu cầu để quay lại chat. Nhấp phải lên bản đồ chat để tìm checkpoint. Khôi phục chat sẽ mở một phiên riêng. Khôi phục file sẽ thay thế cả bộ file của project bằng ảnh chụp trước lần sửa đó.
- Mở **Agents → Inbox** hoặc nhấn **Alt+J** để tới việc chờ duyệt. Chọn **Run now** trong Automations để thử ngay. Lịch chỉ chạy khi trang đang mở, theo giờ trên máy.
- Dùng dấu **+** trên thanh tab để mở Overview, Artifacts, Context, Browser hoặc Terminal. Browser hỗ trợ chọn phần tử trên trang mẫu. Với URL ngoài, nhận xét gắn vào trang. Trang đích có thể chặn hiển thị trong iframe.

### Phạm vi demo

Mô hình, agent, plugin, terminal và thao tác commit trong giao diện đều là mô phỏng. Agent tạo nội dung mẫu và đề xuất thêm dòng chú thích vào file. Thao tác review, chỉnh file, sửa tài liệu và lưu lịch sử diễn ra cục bộ trong trình duyệt. File đính kèm từ nút cộng trong prompt chỉ lưu tên. Trình duyệt tích hợp vẫn tải URL bên ngoài khi được yêu cầu.

Dùng `npm test` trên Node.js 26 để kiểm tra phiên chat, cây file, quyền chỉnh sửa, hàng đợi và cấu hình phím tắt. Dùng `npm run lint` để kiểm tra mã nguồn.
