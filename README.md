# Chương 01 · Tổng quan hệ thống phân tán

**Khoa Công nghệ Thông tin 2**<br>
Học viện Công nghệ Bưu chính Viễn thông - Thành phố Hồ Chí Minh<br>
**Học phần** INT1405 Hệ thống Phân tán<br>
**Sinh viên** Nguyễn Ngọc Duy · **Mã SV** N23DCCN015<br>
**Email trường** n23dccn015@student.ptithcm.edu.vn

## Lab 01 · Che giấu độ trễ bằng kiểm tra biểu mẫu ở client

Xây dựng biểu mẫu đăng ký, đo thời gian chờ khi gửi dữ liệu sai tới server rồi chuyển bước kiểm tra định dạng sang JavaScript trong trình duyệt. So sánh hai chế độ với cùng đầu vào, giải thích chênh lệch độ trễ và liên hệ với các giả định của Peter Deutsch. Máy chủ phải tự kiểm tra lại dữ liệu nhận được.

[Mã nguồn](Lab/code/) · [Số liệu đo](Lab/ket_qua_chay.txt) · [Bài tập và lời giải](B%C3%A0i%20T%E1%BA%ADp.pdf)

## Cài đặt và chạy

1. Cài Node.js 18 trở lên và kiểm tra bằng `node --version`. Chương trình dùng các mô-đun có sẵn của Node.js.
2. Chạy `.\Lab\run.bat` trong PowerShell tại thư mục `lect01-htpt`. Mở <http://127.0.0.1:3000> nếu trình duyệt chưa tự mở.

### Giải thích lệnh chạy

`run.bat` kiểm tra Node.js, đặt `PORT=3000` và `SIMULATED_LATENCY_MS=800`, rồi chạy `node code\server.js --open`. Tham số `--open` yêu cầu mở trình duyệt khi chạy trong cửa sổ lệnh tương tác. Bạn cần gửi biểu mẫu để bắt đầu đo.

### Thay đổi độ trễ

Dừng máy chủ bằng Ctrl+C rồi chạy hai lệnh dưới đây trong PowerShell tại thư mục chương. Dòng đầu đặt độ trễ mô phỏng là 40 ms. Dòng sau khởi động máy chủ với giá trị này. Mở lại <http://127.0.0.1:3000> và lặp lại phép đo. Máy chủ giới hạn độ trễ trong khoảng 0–5000 ms.

```powershell
$env:SIMULATED_LATENCY_MS = '40'
node .\Lab\code\server.js
```

## Tình huống demo

1. **Server-only, dữ liệu sai.** Chọn **Chỉ kiểm tra tại server** và bấm **Điền dữ liệu SAI**. Mỗi lần bấm **Gửi đăng ký**, hãy chờ phản hồi rồi kiểm tra HTTP 400 trong thẻ Network (F12).
2. **Client-first, cùng dữ liệu sai.** Chọn **Kiểm tra client trước**, giữ nguyên dữ liệu và gửi lại. Trình duyệt báo lỗi ngay. Cột **HTTP?** ghi “Không” và Network không có thêm `POST /api/register`.
3. **Client-first, dữ liệu đúng.** Bấm **Điền dữ liệu ĐÚNG** rồi gửi. Trình duyệt gửi POST, máy chủ kiểm tra lại và trả HTTP 201.

Lặp lại mỗi trường hợp 5 lần. Dùng các số liệu trong bảng lịch sử để tính thời gian trung bình và đếm số POST. Nhấn Ctrl+C trong cửa sổ máy chủ để dừng.

## Kết quả chạy

| Chế độ | Dữ liệu | POST trên 5 lượt | Thời gian trung bình | Kết quả |
| --- | --- | ---: | ---: | --- |
| Server-only | Sai | 5 | 809,22 ms | HTTP 400 |
| Client-first | Sai | 0 | 0,10 ms | Chặn tại trình duyệt |
| Client-first | Đúng | 5 | 808,32 ms | HTTP 201 |

Chrome đo thời gian từ lúc gửi đến khi có kết quả cục bộ hoặc đọc xong phản hồi JSON. Máy chủ trên localhost thêm 800 ms để mô phỏng độ trễ. Với dữ liệu sai, kiểm tra tại client giảm trung bình 809,12 ms mỗi lượt. Kết quả minh họa hai giả định sai về mạng trong hệ phân tán, gồm độ trễ bằng 0 và chi phí truyền dữ liệu bằng 0.

```text
Server-only   → Biểu mẫu → POST /api/register → Server kiểm tra → HTTP 400 hoặc 201
Client-first  → Biểu mẫu → Kiểm tra tại máy   → Sai     → Hiện lỗi ngay
                                              → Hợp lệ  → POST → Server kiểm tra lại
```

Trình duyệt kiểm tra họ tên, email, tuổi và mật khẩu. Server kiểm tra lại cả bốn trường, từ chối JSON sai bằng HTTP 400 và yêu cầu lớn hơn 16 KiB bằng HTTP 413. Dữ liệu thử nằm trong hai nút điền mẫu. [Số liệu của lượt chạy trong ảnh](Lab/ket_qua_chay.txt) và [lần đo trước trong bài giải](Lab/ket_qua_do.txt) dùng cùng quy trình.

## Ảnh chụp màn hình

![Kiểm tra dữ liệu sai tại client và server](screenshots/client-first.png)

![Lịch sử 15 lượt gửi dữ liệu](screenshots/demo.png)
