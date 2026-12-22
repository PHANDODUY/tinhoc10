# Slide Tin học 10

Trang soạn slide Tin học 10 cho giáo viên: 34 bài theo sách Kết nối tri thức với cuộc sống và 6 bài trí tuệ nhân tạo. Bấm vào chữ để sửa, trình chiếu có hiệu ứng, tải PowerPoint sửa tiếp được.

**Mở trang:** https://phandoduy.github.io/tinhoc10/

Bài người dùng sửa chỉ lưu trong trình duyệt của họ, không gửi đi đâu.

## Trong kho này có gì

| Chỗ | Nội dung |
| --- | --- |
| Ngoài cùng | Trang web. GitHub Pages đọc thẳng `index.html` và các tệp đi kèm. |
| `nguon/noi-dung/` | Nội dung 40 bài, viết bằng chữ thường, mỗi chủ đề một tệp. |
| `nguon/hinh.txt`, `nguon/icons.py` | Hình của từng bài và các hình vẽ bằng ô vuông. |
| `nguon/build.py` | Đọc nội dung, chạy thật các đoạn mã Python để lấy kết quả, rồi ghi ra `data.js`. |

## Sửa nội dung có sẵn cho mọi người

1. Sửa tệp trong `nguon/noi-dung/`.
2. Chạy lệnh dưới đây. Lệnh cần Python 3.10 trở lên, không cần cài thêm gì. Nó cũng dựng luôn bản một tệp ở `ban-mot-tep/index.html`, bấm đúp là mở được.

```bash
python3 nguon/build.py
```

3. Đưa thay đổi lên nhánh `main`, vài phút sau trang tự cập nhật.

## Giấy phép của phần dùng lại

- Pyodide 0.27.7 và thư viện chuẩn của Python: xem `py/README.md`.
- Phông chữ Lexend, Be Vietnam Pro, JetBrains Mono: giấy phép OFL, tải từ Google Fonts.
