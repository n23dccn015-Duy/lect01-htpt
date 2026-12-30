# Chương 01 · Tổng quan hệ thống phân tán

**Khoa Công nghệ Thông tin 2**<br>
Học viện Công nghệ Bưu chính Viễn thông - Phân viện Thành phố Hồ Chí Minh<br>
**Học phần** INT1405 Hệ thống Phân tán<br>
**Sinh viên** Nguyễn Ngọc Duy · **Mã SV** N23DCCN015<br>
**Email trường** n23dccn015@student.ptithcm.edu.vn

## Lab 01 · Che giấu độ trễ bằng kiểm tra biểu mẫu ở client

Xây dựng biểu mẫu đăng ký, đo thời gian chờ khi gửi dữ liệu sai tới server rồi chuyển bước kiểm tra định dạng sang JavaScript trong trình duyệt. So sánh hai chế độ với cùng đầu vào, giải thích chênh lệch độ trễ và liên hệ với các giả định của Peter Deutsch. Máy chủ phải tự kiểm tra lại dữ liệu nhận được.

[Mã nguồn](Lab/code/) · [Số liệu đo](Lab/ket_qua_chay.txt) · [Bài tập và lời giải](B%C3%A0i%20T%E1%BA%ADp.docx)

<details>
<summary>Đề bài gốc và tiêu chí chấm · Nhóm 1, dòng 5 trong bảng giao bài</summary>

**Client-Server Form-Validation Split Layout**<br>
Architecture / Web (JS + HTTP)

Design a client-server split architecture offloading input validation to the client to hide WAN latency.

Architecture diagram, latency-hiding rationale, client/server interface split.

- Architecture & Latency-Hiding Rationale (40%): Clear justification of client-side validation to minimize synchronous RTTs.
- Client-Server Split & Interface Design (35%): Well-defined boundary between client validation and server authoritative checks.
- Edge-Case & Security Considerations (25%): Addresses server-side re-validation to prevent client tampering.

</details>

Nội dung thực hành theo tài liệu Lecture 01, trang 21 của tệp PDF.

## Cài đặt và chạy

1. Cài Node.js 18 trở lên và kiểm tra bằng `node --version`. Chương trình dùng các mô-đun có sẵn của Node.js.
2. Chạy `.\Lab\run.bat` trong PowerShell tại thư mục `lect01-htpt`. Mở <http://127.0.0.1:3000> nếu trình duyệt chưa tự mở.
3. Chọn **Chỉ kiểm tra tại server**, bấm **Điền dữ liệu SAI** rồi bấm **Gửi đăng ký** 5 lần, đợi từng lượt hoàn tất. Chuyển sang **Kiểm tra client trước** và lặp lại với cùng dữ liệu. Cuối cùng, bấm **Điền dữ liệu ĐÚNG** và gửi 5 lần.
4. Xem lịch sử và kiểm tra `POST /api/register` trong thẻ Network của công cụ dành cho nhà phát triển (F12). Nhấn Ctrl+C ở cửa sổ máy chủ để dừng.

Để thử độ trễ khác, dừng máy chủ rồi chạy các lệnh sau tại `lect01-htpt`. Máy chủ giới hạn độ trễ trong khoảng 0–5000 ms.

```powershell
$env:SIMULATED_LATENCY_MS = '40'
node .\Lab\code\server.js
```

## Kết quả chạy

| Chế độ | Dữ liệu | POST trên 5 lượt | Thời gian trung bình | Kết quả |
| --- | --- | ---: | ---: | --- |
| Server-only | Sai | 5 | 809,22 ms | HTTP 400 |
| Client-first | Sai | 0 | 0,10 ms | Chặn tại trình duyệt |
| Client-first | Đúng | 5 | 808,32 ms | HTTP 201 |

Chrome đo thời gian từ lúc gửi đến khi hiển thị kết quả cục bộ hoặc đọc xong phản hồi JSON. Máy chủ trên localhost thêm 800 ms để mô phỏng độ trễ. Với dữ liệu sai, kiểm tra tại client giảm trung bình 809,12 ms mỗi lượt. Kết quả minh họa hai giả định sai về mạng trong hệ phân tán, gồm độ trễ bằng 0 và chi phí truyền dữ liệu bằng 0.

```text
Server-only   → Biểu mẫu → POST /api/register → Server kiểm tra → HTTP 400 hoặc 201
Client-first  → Biểu mẫu → Kiểm tra tại máy   → Sai     → Hiện lỗi ngay
                                              → Hợp lệ  → POST → Server kiểm tra lại
```

Trình duyệt kiểm tra họ tên, email, tuổi và mật khẩu. Server kiểm tra lại cả bốn trường, từ chối JSON sai bằng HTTP 400 và yêu cầu lớn hơn 16 KiB bằng HTTP 413. Dữ liệu thử nằm trong hai nút điền mẫu. [Số liệu của lượt chạy trong ảnh](Lab/ket_qua_chay.txt) và [lần đo trước trong bài giải](Lab/ket_qua_do.txt) dùng cùng quy trình.

## Ảnh chụp màn hình

![Kiểm tra dữ liệu sai tại client và server](screenshots/client-first.png)

![Lịch sử 15 lượt gửi dữ liệu](screenshots/demo.png)
