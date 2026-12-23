# Slide Tin học 10

Trang soạn slide Tin học 10 cho giáo viên: 34 bài theo sách Kết nối tri thức với cuộc sống và 6 bài trí tuệ nhân tạo. Bài nào cũng có kiểm tra bài cũ, khởi động, hình thành kiến thức, luyện tập và vận dụng. Bấm vào chữ để sửa, trình chiếu, tải PowerPoint sửa tiếp được.

**Mở trang:** https://phandoduy.github.io/tinhoc10/

Bài người dùng sửa chỉ lưu trong trình duyệt của họ, không gửi đi đâu.

## Trong kho này có gì

| Chỗ | Nội dung |
| --- | --- |
| Ngoài cùng | Trang web. GitHub Pages đọc thẳng `index.html` và các tệp đi kèm. |
| `nguon/noi-dung/` | Nội dung 40 bài, viết bằng chữ thường, mỗi chủ đề một tệp. |
| `hinh/` | 1933 hình minh hoạ. Tên tệp là tên dùng trong nội dung. Tranh trong bài có tên bắt đầu bằng `ve-`. |
| `nguon/ve/` | Mã nguồn của các tranh `ve-`, mỗi nhóm bài một tệp. |
| `nguon/build.py` | Đọc nội dung, chạy thật các đoạn mã Python để lấy kết quả, rồi ghi ra `data.js`. |

## Sửa nội dung có sẵn cho mọi người

1. Sửa tệp trong `nguon/noi-dung/`.
2. Chạy lệnh dưới đây. Lệnh cần Python 3.10 trở lên, không cần cài thêm gì.

```bash
python3 nguon/build.py
```

3. Đưa thay đổi lên nhánh `main`, vài phút sau trang tự cập nhật.

Muốn có cả trang trong một tệp, bấm đúp là mở được, thì cài thêm Pillow và numpy rồi chạy `python3 nguon/build.py mot-tep`. Tệp nằm ở `ban-mot-tep/index.html`, riêng phần chạy Python vẫn cần mạng.

### Cách viết một bài

Mỗi dòng một ý, kí hiệu đầu dòng cho biết đó là gì.

```
# số|tên bài|hình|tranh bìa|câu hỏi mở đầu
G [hình] một mục tiêu
=== Tên phần|số phút|dòng phụ            mở một phần: Kiểm tra bài cũ, Khởi động, Hình thành kiến thức, Luyện tập, Vận dụng
== Tiêu đề slide {hình lớn}              hình lớn có thể bỏ
> dòng dẫn dưới tiêu đề
* [hình] Tên ý :: giải thích             thẻ
+ [hình] Tên bước :: giải thích          các bước nối bằng mũi tên, tối đa 6
< [hình] Tên bên :: ý một ;; ý hai       cột so sánh
- [hình] một ý                           danh sách
| ô | ô                                  bảng, dòng đầu là tên cột
! câu hỏi hoặc câu chốt
= đáp án, lúc chiếu bấm mới hiện
N [hình] ghi chú trên slide              hình có thể bỏ, khi đó dùng bóng đèn
% lời dặn cho giáo viên (phần Notes)
: 5                                      đồng hồ 5 phút
@ bin                                    hình minh hoạ bấm được
~ lap | sáu ô chữ                        lưu đồ vòng lặp; ~ re là lưu đồ rẽ nhánh
? câu hỏi, rồi bốn dòng "a ...", dòng đầu là đáp án đúng, rồi "E giải thích"
?? câu dẫn, rồi các dòng "d ..." (đúng) hoặc "s ..." (sai), rồi "E giải thích"
R [hình] một điều cần nhớ
```

Mã Python đặt giữa hai dòng ` ``` `, dữ liệu nhập viết ở dòng bắt đầu bằng `<<`. Khối ` ```fix ` gồm mã có lỗi, một dòng `---`, rồi mã đã sửa. Chữ đậm viết `**như thế này**`.

Hình là tên một tệp trong `hinh/`, ví dụ `ve-o-loa`, hoặc `=if` để hiện chữ "if". Phương án `a`, câu `d` và `s` cũng đặt được hình ở đầu dòng. Mỗi slide chỉ nên có vài từ và một tranh cho mỗi ý, còn lời giảng đầy đủ thì viết ở dòng `%`.

## Giấy phép của phần dùng lại

- Pyodide 0.27.7 và thư viện chuẩn của Python: xem `py/README.md`.
- Phông chữ Lexend, Be Vietnam Pro, JetBrains Mono: giấy phép OFL, tải từ Google Fonts.
- Tranh trong bài vẽ riêng cho trang này, người trong tranh lấy từ Open Peeps của Pablo Stanley, CC0.
- Hình 3D trong ô chọn hình: Fluent Emoji, giấy phép MIT, © Microsoft Corporation. Nhân vật: Open Peeps của Pablo Stanley, CC0. Một số hình và các nút: bộ Lucide, giấy phép ISC. Danh sách và nguyên văn giấy phép: xem `hinh/README.md`.
