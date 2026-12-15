# Aster · Human intent. Machine capability. Shared creation.

## Định hướng đã thống nhất

Aster là môi trường làm việc đa năng cho con người và AI Agent. Người dùng vẫn có thể tự mở dự án, suy nghĩ, thiết kế và sửa sản phẩm khi tắt AI. Mục tiêu của prototype là thử luồng công việc và thống nhất ngôn ngữ thiết kế trước khi chọn kiến trúc desktop.

| Trụ cột | Câu hỏi để đánh giá một luồng |
| --- | --- |
| Human–Agent Symbiosis | Người dùng có thể góp ý, tự sửa, phản biện, bàn giao và tiếp quản ở đâu? Khi nào thật sự cần ngắt họ để xin quyết định? |
| Multi Provider · Multi Account · Multi Connection · Multi Model · Safe Quota | Người dùng có biết bên nhận, phạm vi được cấp quyền, phần hạn mức còn lại và chi phí trước khi giao việc? |
| Intelligent Orchestration · Orchestratable Session | Nếu đổi model hoặc mất kết nối giữa chừng, phần việc nào đã xong và phần nào cần tiếp tục? |
| Workspace Customizable | Một người có thể dành cả buổi cho công cụ chính mà không cần mở hội thoại? |
| Diverse Plugin Ecosystem | Công cụ phục vụ con người, Agent hoặc cả hai ra sao? Nó được phép làm gì trong dự án này? |
| Performance & Resource Efficiency | Tác vụ nào thực sự cần nạp giao diện, runtime hoặc ngữ cảnh? Số nào đo được, số nào là ước tính? |

Hướng dài hạn gồm Dev (IDE, LSP, Git, debug), Design (canvas, wireframe, hệ thống thiết kế), Office (tài liệu, bảng tính, trình chiếu), Lab (dữ liệu, notebook, nghiên cứu và mô phỏng), Management (công việc và lộ trình), Performance (benchmark, tracing và giám sát). Mỗi nhóm cần kiểm chứng một thao tác độc lập của người dùng và một cách chia sẻ kết quả có chọn lọc với Agent. Các nhóm này chưa phải danh sách tab phải có sẵn lúc khởi động.

## Đánh giá trước khi thử nghiệm

Mốc đọc mã là `main` tại `0c7bac7`. Dữ liệu được lưu trong trình duyệt. Đây là ghi nhận về mốc ban đầu.

| Phân hệ | Có thể tận dụng | Cần giải quyết |
| --- | --- | --- |
| Tài nguyên | `work.ts` có bốn tên model và các lựa chọn trên từng hội thoại. | Tên model chưa phân biệt được tài khoản, kết nối, hạn mức dùng chung hoặc quyền truy cập. |
| Điều phối | `useStudio.ts` chạy bộ hẹn giờ chung. `advance` trong `work.ts` nhận việc kế tiếp theo thứ tự trong hội thoại. | Việc giao song song và tự động hóa có đường chạy riêng. Đang chờ duyệt không đồng nghĩa với đã hoàn tất một phụ thuộc. |
| Phiên làm việc và Agent | `chat/sessions.ts` lưu hội thoại và cây fork. `AgentPanel.tsx` đã có hoạt động, tạm dừng và hộp thư duyệt. | Kiểu Session trong mã hiện là hội thoại. Fork có thể giữ nguyên ID công việc. Liên kết đến việc phải xác định cả hội thoại. |
| Con người và workspace | `App.tsx`, `WorkspaceTabs.tsx` và `workspaceLinks.ts` đã hỗ trợ thay đổi kích thước, mở rộng công cụ và bản sao workspace. `applyPatch` so sánh bản gốc trước khi ghi. | Cần giữ quyền sửa trực tiếp trong lúc Agent chạy. Thay bố cục không được tạo hội thoại mới hoặc làm mất tài liệu. |
| Plugin | `Plugins.tsx` có cài đặt, bật/tắt và đính kèm connector. | Cấu hình dùng chung toàn app. Quyền hiển thị chưa đủ để quyết định được nạp hoặc đính kèm trong dự án nào. |
| Ngữ cảnh và giám sát | `inspect`, ngữ cảnh ghim, Live/Snapshot, Memory và thanh trạng thái đã có sẵn. | Ước tính ký tự chia bốn chỉ mô tả ngữ cảnh. Cần phân biệt với token đã dùng, hạn mức, tiền, CPU hay RAM. |

## Những phương án còn mở

| Quyết định | Phương án thử và lý do | Phương án khác và ảnh hưởng |
| --- | --- | --- |
| Nơi quản lý AI | Một điểm vào dùng chung, chi tiết chỉ mở khi cần để giữ chỗ cho editor. | Đưa vào Cài đặt giúp giảm điểm vào nhưng người dùng khó thấy nguyên nhân một việc bị chặn. |
| Conversation và Session | Thử theo dõi một chuỗi công việc qua các lần bàn giao, giữ hội thoại chứa trao đổi. | Cho phép Session độc lập gom nhiều hội thoại đòi hỏi quyết định mới về vòng đời, quyền, fork và điều hướng. |
| Hàng đợi | Xếp ưu tiên cho việc chờ, giữ thứ tự tin nhắn và không ngắt việc đang chạy. | Ngắt việc để ưu tiên tác vụ khẩn cần chốt cách lưu tiến độ và quay lại việc dang dở. |
| Phạm vi dữ liệu | Xem trước nguồn và nơi nhận trước khi chuyển ra khỏi phạm vi đã cho phép. | Danh sách nơi nhận tin cậy theo dự án giảm số lần hỏi nhưng cần cơ chế thu hồi và nhật ký. |
| Workspace | Thử bố cục có thể đảo ngược bằng các công cụ đang có. | Một shell mới hoặc preset theo nghề cần kiểm tra lại điều hướng, phím tắt và màn hình nhỏ. |
| Plugin | Tách cài đặt trên máy, cho phép theo dự án, nạp khi dùng và quyền từng thao tác. | Cho mỗi workspace phân nhánh bộ quyền riêng đòi hỏi quy tắc kế thừa và thu hồi rõ ràng. |

## Tình huống dùng để duyệt thiết kế

1. Mở dự án, làm việc trực tiếp trên tệp rồi mở hội thoại. Đổi bố cục và quay lại. Tệp, bản nháp và vị trí làm việc phải còn.
2. Giao một việc cần suy luận và một việc nhẹ. Giải thích được tài nguyên đã chọn, lý do bỏ qua từng phương án và việc nào sẽ chạy kế tiếp.
3. Làm cạn hạn mức giữa quá trình. Kiểm tra hạn mức dùng chung, mất kết nối, ngân sách thấp, thiếu dữ liệu hạn mức và trường hợp không còn lựa chọn. Không gửi ngữ cảnh ra ngoài quyền cho phép.
4. Người dùng sửa tệp trong lúc Agent làm việc. Bàn giao sang Agent khác kèm quyết định và một phần ngữ cảnh. So sánh với tệp hiện tại trước khi áp dụng. Giữ Ask, Plan, Edit, Queue, Steer và quyền từ chối.
5. Đổi dự án hoặc fork. Kiểm tra lại nguồn ghim, quyền plugin, ngữ cảnh loại trừ, Memory và chi phí. Không tính lại công việc đã thực hiện chỉ vì sao chép lịch sử.
6. Thử Independent, Linked, Follow Agent, checkpoint, diff, nhận xét trực tiếp, Command Palette và phím tắt. Chuyển từ tiếng Việt sang tiếng Anh và thử với sidebar hẹp.

Các tình huống trên là tiêu chí để thảo luận. Không suy ra quyền truy cập dịch vụ, mức phí, cam kết hiệu năng, công nghệ desktop hay kiến trúc backend từ dữ liệu mẫu.

## Phạm vi thử trên prototype

Hai lựa chọn đã được duyệt là **bật điều phối khi muốn, mặc định gửi như cũ** và **tự chuyển trong phạm vi đã cho phép, hỏi trước khi đổi tài khoản hoặc nhà cung cấp**. Thử nghiệm dùng dữ liệu cục bộ, không thiết lập kết nối với dịch vụ AI. Tên, giá và hạn mức là ví dụ.

| Thành phần | Quy ước đang thử | Tác động |
| --- | --- | --- |
| Tài nguyên | Một dòng ứng với một mô hình trên một kết nối của một tài khoản. Hạn mức gộp khi cùng nhà cung cấp, tài khoản và tên nhóm. | Thay đổi kết nối hoặc hạn mức có thể tác động tới nhiều dự án. Số dư chưa biết được coi là chưa đủ điều kiện. |
| Điều phối | Công tắc và quy tắc theo dự án. Tài khoản gốc hiển thị cạnh công tắc. Nếu cho phép dự phòng, ưu tiên đúng phạm vi trước, sau đó xét năng lực, giá hoặc thứ tự do người dùng chọn. | Việc mới giữ bản quy tắc lúc giao. Khi ngừng do hết lựa chọn có thể áp dụng quy tắc mới một cách rõ ràng, vẫn giữ phạm vi đã duyệt. Tắt công tắc không hủy việc cũ. |
| Phiên làm việc | Dùng hội thoại hiện tại làm nơi theo dõi các việc và những lượt bàn giao. Mỗi lần bàn giao tạo việc mới, liên kết tới việc gốc. | Giữ được lịch sử, checkpoint và đối chiếu bản sửa. Duyệt chuyển tài khoản chỉ có giá trị cho việc đó. Bàn giao dùng lại phạm vi gốc của dự án. |
| Ngữ cảnh | Lượt gửi từ chat chứa yêu cầu, tên tệp đính kèm, các nguồn đang gắn hoặc tự liên kết và bản chụp đã chọn. Bàn giao chỉ lấy chỉ dẫn mới và các bản chụp được thêm rõ ràng. | Có thể chọn một đoạn từ lịch sử, tệp, Memory hoặc kết quả plugin, sửa hoặc rút gọn trước khi chuyển. Bản chụp thuộc hội thoại, dùng một lần, tối đa 5 mục và 2.400 ký tự mỗi mục. Không tự đưa toàn bộ hội thoại hoặc checkpoint vào gói dữ liệu. |
| Hàng đợi | Trong một hội thoại, việc đang chạy hoặc tạm dừng giữ chỗ. Ưu tiên cao chạy trước, cùng mức theo thứ tự gửi. Giao song song trong Tác nhân và lịch tự động vẫn đi theo luồng riêng. | Có thể chỉnh thứ tự xử lý mà không đảo lịch sử. Bản sao lịch sử trong nhánh mới không chạy lại tác vụ điều phối. |
| Mức dùng | Mỗi lần phân công ghi nhận tổng token ước tính theo độ dài dữ liệu tại thời điểm đó cộng 160 token dự phòng. Lần thử lại tính thêm và chịu ngân sách ban đầu. | Thống kê dựa vào lịch sử còn lưu, bỏ trùng khi fork. Không phải hóa đơn. Ngữ cảnh hiện tại trên thanh trạng thái có thể khác dữ liệu đã gửi. Số luồng và bộ nhớ JS nếu có là thông tin trình duyệt. |
| Workspace và plugin | Cho phép chuyển giữa tập trung vào chat, công cụ và chia đôi. Hoãn khởi tạo editor và bản xem trước tới lần hiển thị đầu. Thử bốn năng lực plugin tách khỏi các connector cũ. | Mỗi tiện ích mẫu cài cho trình duyệt, bật và cấp quyền riêng trong dự án. Mã chạy mẫu chỉ nạp sau khi được phép. Có thể thêm kết quả vào ngữ cảnh bằng tay. |

### Việc cần đánh giá sau khi dùng thử

- **Nơi quản lý.** Cửa sổ chung có đủ nhanh để duyệt các việc bị chặn khi đang xem tệp hay cần thêm một bảng thu gọn trong workspace?
- **Ranh giới phiên.** Có trường hợp nào cần ghép nhiều hội thoại hoặc nhiều workspace vào cùng một tiến trình, chia sẻ những phần nào và ai được quyền xem?
- **Hạn mức và bàn giao.** Nên dành trước bao nhiêu cho đầu ra, khi nào cần một ngưỡng dự phòng, có cần mô phỏng tiếp tục từ một bước trung gian thay vì chạy lại tác vụ?
- **Khả năng mở rộng.** Có nên gộp trình quản lý tiện ích dự án với danh sách connector cũ, và plugin nào đủ hữu ích để thử đầu tiên trong workspace?

Các vấn đề này vẫn để ngỏ. Prototype chưa mô phỏng đồng bộ số dư giữa nhiều cửa sổ, phục hồi sự cố ghi dữ liệu, hay cách ly mã plugin thật.
