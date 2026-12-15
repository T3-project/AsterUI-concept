# Aster

**Bản chuẩn của Aster nằm ở thư mục gốc của nhánh `main`.** Tạo nhánh phát triển từ `main` mới nhất. Mốc đối chiếu là tag [0.3.0](https://github.com/Pleiades-project/AsterUI-concept/tree/0.3.0) (`e6a31d4`).

Các bản thử nghiệm trước đây, kể cả bản ghi v0.3.3 và thư mục `prototypes/aster-0.3.0/`, nằm trong [lịch sử cũ](https://github.com/Pleiades-project/AsterUI-concept/tree/96ffd162b1840e5cd6f5d506d56b7bcdc2f405fa). Khi đối chiếu thiết kế, hãy dùng chúng làm tài liệu tham khảo.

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

## Thử điều phối AI

Xem [định hướng sản phẩm và các phương án cần kiểm chứng](docs/PRODUCT.md). Tài khoản, điểm, phản hồi và hạn mức đều là dữ liệu mô phỏng. Không nhập thông tin đăng nhập thật.

1. Mở **Tài nguyên AI** trên thanh trạng thái, trong menu chọn mô hình hoặc qua **Alt+K**. Chế độ mặc định vẫn dùng mô hình chọn tay.
2. Mở **Điều phối** để xem kết quả theo năng lực, ngân sách và thứ tự ưu tiên. Bật **Điều phối tự động** cho dự án hiện tại khi muốn thử gửi. Mô phỏng trong thẻ này không trừ token.
3. Gửi một câu hỏi ngắn. Trong **Tài nguyên**, bấm trạng thái kết nối của Gemini Flash rồi của Gemini 4 Hydrogen thuộc tài khoản Studio. Nếu việc đã xong, gửi thêm một câu. Mở **Phiên làm việc** để xem lần chuyển kết nối, dữ liệu đi kèm và quyết định có cho đổi tài khoản hoặc nhà cung cấp hay không. Bấm lại trạng thái để khôi phục kết nối.
4. Với việc đã hoàn thành, chọn một tác nhân khác, ghi chỉ dẫn và thêm bản chụp trong **Ngữ cảnh** trước khi bàn giao. Thử **Tiện ích** để cấp quyền chạy mẫu theo dự án và thêm kết quả. Xem **Mức dùng** để đối chiếu chi phí từng lần phân công.
5. Dùng **⋮** trên thanh tiêu đề để tập trung vào công cụ hoặc chat. Chế độ chia đôi giữ nguyên nội dung và bố cục của dự án.

## Thử giao diện agent

- Nhấn **Alt+K** để mở bảng lệnh, **Alt+S** để tìm trong lịch sử và **Alt+N** để mở hội thoại mới. Trong thanh tìm kiếm, dùng `>` cho lệnh, `@` cho file, `#` cho project, `:` cho agent, `!` cho Inbox và thông báo, `*` cho bookmark hoặc `?` để tra phím.
- Vào **Settings → Keyboard Shortcuts** để ghi tổ hợp mới, xem xung đột hoặc nhập và xuất cấu hình JSON. Aster mặc định dùng bộ phím Web. Chế độ Desktop dùng để thử bố cục phím cho ứng dụng tương lai. Trình duyệt và hệ điều hành có thể giữ lại một số tổ hợp.
- Trong ô nhập, gõ `@` để đính kèm ngữ cảnh hoặc `/` để chọn thao tác. Khi ô trống, **Shift+Tab** chuyển giữa Ask, Plan và Edit. Trong lúc agent chạy, gửi tiếp để xếp hàng hoặc dùng Steer để bổ sung chỉ dẫn.
- Thử Plan, duyệt kế hoạch và mở Changes. Chọn dòng để thêm nhận xét, dùng **Ctrl+Enter** để gửi cả nhóm. Accept áp dụng bản nháp cho file cục bộ. Nhấp tên yêu cầu để quay lại chat. Nhấp phải lên bản đồ chat để tìm checkpoint. Khôi phục chat sẽ mở một hội thoại riêng. Khôi phục file sẽ thay thế cả bộ file của project bằng ảnh chụp trước lần sửa đó.
- Mở **Agents → Inbox** hoặc nhấn **Alt+J** để tới việc chờ duyệt. Chọn **Run now** trong Automations để thử ngay. Lịch chỉ chạy khi trang đang mở, theo giờ trên máy.
- Dùng dấu **+** trên thanh tab để mở Overview, Artifacts, Context, Browser hoặc Terminal. Browser hỗ trợ chọn phần tử trên trang mẫu và khoanh vùng trên cả trang mẫu lẫn trang ngoài. Trang đích có thể chặn hiển thị trong iframe.

### Project và workspace

- Nhấp chuột phải vào logo Aster hoặc nhấn **Shift+F10** khi logo có tiêu điểm để chọn **Default**, **Icons Only** hoặc **Floating**. Với **Floating**, rê chuột lên dải icon hoặc dùng Tab để mở rộng sidebar phía trên chat. Cửa sổ hẹp dưới 680px vẫn dùng ngăn kéo.
- **Conversations** là project mặc định. Đường dẫn `~/Documents/Aster` minh họa vị trí dự kiến trên Linux. Bản web không tự truy cập thư mục này.
- Trong **Projects**, nhấn biểu tượng thư mục có dấu cộng. **Open Project…** nạp bản sao các file văn bản tối đa 1 MB mỗi file. **New Project** cho phép chọn thư mục cha và tạo thư mục con trên trình duyệt hỗ trợ. Để trống vị trí nếu chỉ muốn lưu trong trình duyệt.
- **New Conversation** dùng project đang chọn. Dấu **+** cạnh **Conversations** mở chat trong project mặc định. Mặc định các chat trong một project dùng chung bộ file, tab công cụ, tab file, Browser, Terminal, bố cục và Memory. Lịch sử, bản nháp prompt và ngữ cảnh đính kèm thuộc về từng chat.
- Sau tin nhắn đầu tiên, thanh cố định trên khung chat hiển thị project và tên hội thoại. Với một nhánh chat, bấm **Forked from** để quay về đúng lượt đã tách nhánh trong hội thoại cha.
- Tab công cụ nằm trên titlebar. Trong **Files**, hàng tab file nằm ngay trên đường dẫn cố định của trình soạn thảo. Đóng tab vẫn giữ file trong Explorer.
- Dấu **+** trên titlebar mở thêm công cụ. Khi workspace đang ẩn, menu này hiển thị cả những tab đã mở và đánh dấu chúng. Dấu **⋮** quản lý tab và bố cục. Mỗi project có lịch sử tab đã đóng riêng.
- **Ctrl+S** trong editor mở hộp thoại lưu file hoặc tải file xuống nếu trình duyệt không hỗ trợ chọn vị trí. Việc sửa, đổi tên và xóa trong Explorer chỉ tác động đến bản sao trong trình duyệt. Mở lại trang có thể cần chọn lại nơi lưu. Dung lượng project chịu giới hạn lưu trữ của trình duyệt.

### Kết nối chat với workspace

- Nút liên kết nằm trên thanh thông tin của chat hoặc cạnh tên project khi bắt đầu hội thoại mới. **Linked** mặc định lấy file, vùng chọn hoặc tab đang hiện nếu chưa gắn ngữ cảnh thủ công. Mỗi lượt tự lấy tối đa 6.000 ký tự. **Independent** chỉ dùng mục được gắn thủ công. **Follow Agent** còn tự chuyển tới nhiệm vụ cần duyệt hoặc dòng có đề xuất sửa.
- Kéo file, thư mục hoặc tab Browser và Terminal vào prompt. Rê chuột lên thẻ để xem trước, bấm tên để mở nguồn. Ghim thẻ để dùng tiếp qua nhiều lượt. **Live** cập nhật nội dung đến lúc gửi. **Snapshot** giữ nguyên nội dung đã chọn. Tin nhắn đã gửi luôn giữ bản chụp.
- Thử nhắn `scratch.ts:2-6`, bấm đường dẫn rồi chọn **Refactor**. Có thể thảo luận ngay trên vùng chọn. Trong chế độ Edit, agent mô phỏng chèn một dòng chú thích. Duyệt ngay trong editor hoặc trong Changes. Vạch cạnh số dòng dẫn về lượt chat liên quan. Nếu file đã thay đổi, cần yêu cầu bản sửa mới.
- Kéo khối code từ câu trả lời sang editor hoặc dùng nút mở để tạo file trong workspace. Các khối khác có thể mở riêng trong Artifacts.
- Trong Browser, **Select region** lưu tọa độ vùng và nhận xét. Với chữ trên trang mẫu, nhập nội dung thay thế và dùng **Before** hoặc **After** để xem thử. Terminal có thể gửi lỗi về chat. **Insert** chèn lệnh vào ô nhập. **Run** yêu cầu xác nhận và chỉ chạy trong trình mô phỏng cục bộ.
- **Fork → Chat only** dùng chung workspace hiện tại. **Chat + Workspace** tạo bản sao file và tab riêng, có thể lấy file từ checkpoint trước lần chỉnh sửa. Memory vẫn thuộc project. Vào **Compare → Workspaces**, chọn các file muốn nhận từ nhánh khác rồi xác nhận. Thao tác này thêm, thay thế hoặc xóa từng file đã chọn trong bản sao trình duyệt.

### Đọc và viết code

- Trong **Files**, bốn nút ở đáy đảo bên phải chuyển giữa Explorer, Search, Source Control và Reviews. **Source Control** nhóm các thay đổi theo trạng thái và hỗ trợ commit mô phỏng. **Reviews** cho phép bình luận theo dòng, duyệt hoặc từ chối đề xuất. Mở **Changes** khi cần xem toàn bộ diff.
- Bấm biểu tượng quyển sách trên hàng tab để chuyển **Edit** và **Read** riêng cho từng file. Markdown hiển thị theo định dạng tài liệu. Cỡ chữ, xuống dòng, số dòng, minimap và các tùy chọn hiển thị dùng chung với **Settings → Editor**.
- Nút sao chép trên thanh đường dẫn lấy đường dẫn tương đối từ gốc project. Bấm chuột phải vào tab để sao chép cả nội dung, tìm file trong Explorer hoặc đóng một nhóm tab.
- Kéo tab để sắp xếp. Kéo file từ Explorer vào hàng tab để chọn vị trí mở, hoặc vào prompt để đính kèm. Trong Explorer, giữ **Ctrl** hoặc **Alt** khi thả vào thư mục để tạo bản sao.
- Thả vào giữa editor để mở file. Thả sát mép phải để mở bản chỉ đọc cạnh editor. Khi khung hẹp dưới 520px, thả sát mép dưới. Kéo đường chia để đổi kích thước, nhấp đúp để chia đều. File từ máy được nhập thành bản sao, tên trùng sẽ được đổi tự động.
- Trong editor, dùng **Ctrl+G** hoặc bấm số dòng ở status bar để nhảy đến dòng và cột. **Alt+Z** bật tắt xuống dòng. Kéo vùng văn bản đã chọn để di chuyển trong file.

### Phạm vi demo

Mô hình, agent, plugin, terminal và thao tác commit trong giao diện đều là mô phỏng. Agent tạo nội dung mẫu và đề xuất thêm dòng chú thích vào file. Thao tác review, chỉnh file, sửa tài liệu và lưu lịch sử diễn ra cục bộ trong trình duyệt. File đính kèm từ nút cộng trong prompt chỉ lưu tên. Trình duyệt tích hợp vẫn tải URL bên ngoài khi được yêu cầu.

Dùng `npm test` trên Node.js 26 để kiểm tra hội thoại, cây file, quyền chỉnh sửa, hàng đợi và cấu hình phím tắt. Dùng `npm run lint` để kiểm tra mã nguồn.
