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
