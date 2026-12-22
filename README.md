# Slide Tin học 10

Trang soạn slide Tin học 10 cho giáo viên: 34 bài theo sách Kết nối tri thức với cuộc sống và 6 bài trí tuệ nhân tạo. Bấm vào chữ để sửa, trình chiếu, tải PowerPoint sửa tiếp được.

**Mở trang:** https://phandoduy.github.io/tinhoc10/

Bài người dùng sửa chỉ lưu trong trình duyệt của họ, không gửi đi đâu.

## Trong kho này có gì

| Chỗ | Nội dung |
| --- | --- |
| Ngoài cùng | Trang web. GitHub Pages đọc thẳng `index.html` và các tệp đi kèm. |
| `nguon/noi-dung/` | Nội dung 40 bài, viết bằng chữ thường, mỗi chủ đề một tệp. |
| `hinh/` | 289 hình minh hoạ, trong đó có 16 nhân vật. Tên tệp là tên dùng trong nội dung. |
| `nguon/build.py` | Đọc nội dung, chạy thật các đoạn mã Python để lấy kết quả, rồi ghi ra `data.js`. |

## Sửa nội dung có sẵn cho mọi người

1. Sửa tệp trong `nguon/noi-dung/`.
2. Chạy lệnh dưới đây. Lệnh cần Python 3.10 trở lên, không cần cài thêm gì. Nó cũng dựng luôn bản một tệp ở `ban-mot-tep/index.html`, bấm đúp là mở được.

```bash
python3 nguon/build.py
```

3. Đưa thay đổi lên nhánh `main`, vài phút sau trang tự cập nhật.

### Cách viết một bài

Mỗi dòng một ý, kí hiệu đầu dòng cho biết đó là gì.

```
# số|tên bài|hình|cảnh bìa|câu hỏi mở đầu
G một mục tiêu
== [Nhãn] Tiêu đề slide {hình lớn}       nhãn và hình lớn có thể bỏ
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
R một điều cần nhớ
```

Mã Python đặt giữa hai dòng ` ``` `, dữ liệu nhập viết ở dòng bắt đầu bằng `<<`. Khối ` ```fix ` gồm mã có lỗi, một dòng `---`, rồi mã đã sửa. Chữ đậm viết `**như thế này**`.

Hình là tên một tệp trong `hinh/`, ví dụ `laptop`, hoặc `=if` để hiện chữ "if". Cảnh bìa là một nhân vật với tối đa bốn hình quanh người, ví dụ `nv-doc+book+bulb+star+rocket`. Slide có câu hỏi hoặc mã Python mà không ghi hình thì trang tự chọn một nhân vật.

## Giấy phép của phần dùng lại

- Pyodide 0.27.7 và thư viện chuẩn của Python: xem `py/README.md`.
- Phông chữ Lexend, Be Vietnam Pro, JetBrains Mono: giấy phép OFL, tải từ Google Fonts.
- Hình 3D: Fluent Emoji, giấy phép MIT, © Microsoft Corporation. Nhân vật: Open Peeps của Pablo Stanley, CC0. Một số hình và các nút: bộ Lucide, giấy phép ISC. Danh sách và nguyên văn giấy phép: xem `hinh/README.md`.
