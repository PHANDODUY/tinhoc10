"use strict";
/* Hình minh hoạ của Bài 9. Tên hình: [rộng, cao, nội dung]. Thẻ nhỏ 320 × 240, tranh lớn 640 × 520. */
const { O, B, S, N, W, R, M, g, o, c, p, khong, net, chu, dong, nguoi, man, lap, dt, may, chuyen, song, cot, usb, odia, dia, phim, tep, bong, khoa, chiakhoa, khien, canh, gio, mat, xich, moc, kinhlup, chuot, sai, dung, cam, mui, trang, nha, cau, qua, phongthu, virut, sau, ngua, ganhten } = require("./thu-vien.js");
const K = t => [320, 240, t], L = t => [640, 520, t];
const NAM = ["Hoodie", "ShortFive"], NU = ["ButtonShirt", "MediumBangs"], CO = ["PolkadotJacket", "Bun"], ME = ["ShirtCoat", "MediumOne"];
const mach = (...a) => p(a.join(""), "none", net(M, 6)); // dây mạng
const chuoi = (x, y, n = 4, k = 15) => [...Array(n)].map((_, i) => c(x + i * k, y, 5, O, khong)).join(""); // mật khẩu che
const o_link = (x, y, w = 150) => o(x - w / 2, y - 13, w, 26, 13, W) + p(`M${x - w / 2 + 16} ${y}h${w - 60}`, "none", net(R, 6));

module.exports = {
  /* ---- bìa và năm phần, dùng lại cho mọi bài ---- */
  "bia-an-toan": L(g(452, 190, khien(), 2.5) + g(110, 120, khoa(), 1.25) + g(120, 300, bong(118, 76, "t", W, dong(-40, -14, [80, 56]))) + g(560, 398, virut(30)) + g(560, 398, cam(56)) + g(250, 78, phongthu(), .8, -8) + nguoi(280, 524, 390, ["Computer", "MediumBangs", "Smile", B])),
  "p-bai-cu": L(g(172, 178, bong(210, 150, "p", W, chu(0, 38, "?", 110, B))) + g(520, 150, tep(150, 190, dong(-50, -50, [70, 100, 60, 90], M, 30) + g(34, 58, dung(26))), 1, 6) + nguoi(350, 524, 350, ["PointingUp", "ShortFive", "SmileTeeth", S])),
  "p-khoi-dong": L(g(500, 150, bong(200, 140, "t", W, p("M8-48-26 8H4L-6 50 32-10H4z", B))) + g(110, 150, c(0, 0, 62, W) + chu(0, 26, "?", 74, B)) + nguoi(290, 524, 370, ["Paper", "LongHair", "Awe", S])),
  "p-kien-thuc": L(o(250, 52, 340, 236, 14, W) + o(292, 170, 34, 74, 5, S) + o(338, 130, 34, 114, 5, B) + o(384, 96, 34, 148, 5, S) + dong(452, 112, [104, 78, 104, 60], M, 36, 9) + p("M330 288 306 340M510 288 534 340") + nguoi(170, 524, 400, ["PolkadotJacket", "Bun", "Smile", W, S, "Glasses"])),
  "p-luyen-tap": L(o(330, 60, 250, 330, 16, W) + [0, 1, 2, 3].map(i => g(376, 112 + i * 74, i === 3 ? o(-22, -22, 44, 44, 8, W) : dung(24)) + p(`M420 ${112 + i * 74}h${[120, 90, 110, 80][i]}`, "none", net(M, 9))).join("") + nguoi(190, 524, 380, ["Computer", "ShortTwo", "Smile", B])),
  "p-van-dung": L(g(320, 110, c(0, 0, 66, S) + p("M-24 6a30 30 0 1 1 48 0c-8 10-10 14-10 24h-28c0-10-2-14-10-24zM-12 44h24", W) + p("M-9 6l9 9 9-9M0 15v14", "none", net(B, 5))) + nguoi(170, 524, 350, ["Explaining", "MediumTwo", "Explaining", S]) + nguoi(470, 524, 350, ["Tee", "ShortFive", "Smile", B], 1)),

  /* ---- kiểm tra bài cũ ---- */
  "lan": K(g(160, 134, nha(230, 176)) + mach("M160 128V178M160 128 92 178M160 128 228 178") + g(160, 118, chuyen(76)) + [92, 160, 228].map(x => g(x, 176, man(54, 38), 1)).join("")),
  "internet": K(mach("M160 120 48 52M160 120 272 52M160 120 48 188M160 120 272 188") + g(160, 120, cau(66)) + [[48, 48], [272, 48], [48, 184], [272, 184]].map(([x, y]) => g(x, y, man(58, 40), 1)).join("")),
  "di-dong": K(g(108, 146, cot(), 1.25) + g(238, 128, dt(76, 140, o(-26, -42, 52, 60, 6, S) + p("M-26 34h52", "none", net(M, 6))))),
  "roi": K(g(84, 100, man(104, 72)) + g(236, 100, man(104, 72)) + p("M84 160v36h44M236 160v36h-44") + p("M128 188v16M192 188v16M140 196h6M180 196h-6", "none", net(R, 6))),
  "may-luu": K(g(160, 74, may(130), 1.25) + g(160, 170, lap(130, 80)) + p("M160 172V88M140 108l20-22 20 22", "none", net(B, 9))),
  "usb": K(g(100, 118, usb(), 1.35) + g(224, 122, tep(82, 104)) + g(160, 122, mui(36))),
  "o-cung": K(g(160, 120, odia(), 1.7)),
  "dia": K(g(160, 120, dia(), 1.7)),
  "router": L(mach("M320 170v84M320 330v42M320 380 124 452M320 380v70M320 380l196 72") + g(320, 108, may(120, S), 2) + chu(320, 122, "Internet", 34) + o(236, 226, 168, 104, 18, B) + chu(320, 304, "?", 74, W) + g(320, 372, o(-66, -22, 132, 44, 9, W) + chu(0, 9, "Switch", 25)) + [124, 320, 516].map(x => g(x, 456, man(110, 72))).join("")),

  /* ---- khởi động ---- */
  "tin-nhan": L(g(446, 262, dt(280, 480, o(-140, -190, 280, 58, 0, S) + c(-104, -161, 19, W) + chu(-104, -152, "?", 25) + chu(12, -153, "Số lạ", 25) + g(-6, -10, bong(236, 214, "t", W, `<g font-weight="700">` + chu(0, -62, "Tài khoản của bạn", 23) + chu(0, -30, "sắp bị khoá!", 23, R) + chu(0, 8, "Bấm ngay trong 5 phút", 18) + `</g>` + o(-100, 32, 200, 46, 10, R) + chu(0, 62, "m0-khoa-the.xx", 22, W))) + g(70, 86, chuot(), 1.5), W)) + nguoi(158, 524, 340, ["Hoodie", "ShortFive", "Concerned", S])),
  "so-la": K(g(160, 146, dt(132, 250, o(-66, -80, 132, 126, 0, S) + c(0, -40, 26, W) + chu(0, -26, "?", 40) + p("M-34 28c4-30 64-30 68 0") + c(-26, 80, 17, R) + c(26, 80, 17, B)))),
  "gap": K(g(130, 128, p("M0-72v-14M-14-88h28M54-54l9-9") + gio(66, "M0-40V0l26 14")) + g(248, 88, c(0, 0, 44, R) + chu(0, 7, "5", 46, W) + chu(0, 28, "phút", 17, W))),
  "link-la": K(g(118, 128, moc(), 1.15) + o_link(196, 138, 160) + g(262, 70, canh(), 1)),
  "nhan-ra": K(g(150, 108, kinhlup(74, g(0, 2, canh(), 1.05)), 1)),
  "phan-biet": K(g(58, 118, virut(26)) + g(156, 124, sau(.7)) + g(258, 112, ngua(), .54) + ["Virus", "Worm", "Trojan"].map((t, i) => chu([58, 152, 256][i], 206, t, 20)).join("")),
  "quet": K(g(160, 104, lap(196, 130, g(0, 0, khien(), .85) + p("M-84 34h30M54 34h30M-84-34h30M54-34h30", "none", net(S, 8))))),

  /* ---- nguy cơ trên mạng ---- */
  "tin-gia": K(g(160, 122, tep(170, 196, chu(-14, -52, "TIN NÓNG", 24) + o(-62, -34, 66, 56, 5, S) + dong(18, -28, [44, 44, 30], M, 22) + dong(-62, 46, [124, 90], M, 22)), 1, -4) + g(178, 136, o(-84, -26, 168, 52, 8, W, net(R, 7)) + chu(0, 13, "TIN GIẢ", 36, R), 1, -12)),
  "lua-dao": K(nguoi(112, 244, 196, ["Turtleneck", "HatHip", "Cheeky", O, S, "Sunglasses"]) + g(238, 112, moc(), 1) + g(256, 134, o(-42, -26, 84, 52, 6, S) + c(0, 0, 14, W) + chu(0, 7, "₫", 20, B), 1, 8)),
  "lo-tt": K(g(130, 116, o(-86, -60, 172, 120, 12, W) + o(-68, -38, 52, 62, 6, S) + c(-42, -16, 11, O, khong) + p("M-62 22c4-22 36-22 40 0z", O, khong) + dong(2, -28, [66, 50, 66], M, 24, 7)) + g(248, 152, khoa(1, R), 1.05)),
  "bat-nat": K(nguoi(160, 244, 158, ["Hoodie", "MediumOne", "Tired", B]) + g(62, 62, bong(92, 52, "p", W, chu(0, 11, "#@!", 28, R))) + g(256, 56, bong(92, 52, "t", W, chu(0, 11, "%&!", 28, R))) + g(50, 160, bong(74, 44, "p", W, chu(0, 9, "ha ha", 20, R))) + g(272, 156, bong(70, 44, "t", W, chu(0, 9, "xấu", 20, R)))),
  "nghien": K(o(0, 0, 320, 240, 0, B, khong) + g(262, 58, trang()) + c(210, 38, 3, W, khong) + c(290, 120, 3, W, khong) + c(40, 40, 3, W, khong) + c(222, 92, 3, W, khong) + g(62, 82, gio(36, "M0-20V0l-13 8")) + nguoi(160, 244, 188, ["Paper", "BunTwo", "Tired", S])),

  /* ---- bảo vệ thông tin ---- */
  "giay-mk": K(g(140, 98, man(190, 122)) + g(216, 118, o(-54, -40, 108, 80, 3, "#ffe08a") + chu(0, -10, "Mật khẩu", 18) + chu(0, 20, "123456", 22), 1, 6) + g(276, 60, sai(28))),
  "gian-diep": K(g(160, 104, lap(196, 130, g(0, 0, mat(120)))) + g(258, 70, sai(28))),
  "wifi": K(nguoi(96, 244, 190, ["Coffee", "ShortFour", "Calm", S]) + g(238, 120, song(23, B), 1.1) + g(238, 180, canh(), .85)),
  "dang-xuat": K(g(160, 100, man(214, 138, o(-72, -44, 58, 88, 4, S) + c(-26, 2, 4, O, khong) + p("M4 0H74M50-22 74 0 50 22", "none", net(B, 10))))),

  /* ---- bắt nạt trên mạng ---- */
  "moi-luc": K(o(0, 0, 320, 240, 0, B, khong) + g(70, 70, trang()) + c(120, 40, 3, W, khong) + c(40, 130, 3, W, khong) + g(174, 134, dt(104, 186, o(-36, -52, 72, 28, 7, S) + o(-36, -14, 72, 28, 7, S) + o(-36, 24, 72, 28, 7, S))) + g(230, 58, c(0, 0, 26, R) + chu(0, 9, "99", 25, W))),
  "giau-mat": K(g(150, 112, ganhten(88)) + g(262, 62, c(0, 0, 32, W) + chu(0, 15, "?", 42))),
  "dong-nguoi": K([[56, 92, "ShortTwo", 0], [264, 92, "Bangs", 1], [160, 84, "BunTwo", 0]].map(([x, y, t, l]) => nguoi(x, y + 160, 200, ["Tee", t, "SmileLOL", W], l)).join("") + nguoi(108, 246, 150, ["Hoodie", "MediumStraight", "BigSmile", S]) + nguoi(214, 246, 150, ["Hoodie", "Pomp", "SmileLOL", B], 1)),
  "kho-noi": K(nguoi(118, 244, 190, ["SweaterDots", "MediumThree", "Solemn", S]) + g(236, 74, bong(112, 66, "t", W, chuoi(-26, 0, 3, 26)))),
  "khong-dap": K(g(150, 104, bong(180, 116, "t", W, dong(-60, -26, [120, 84, 104], M, 28, 9))) + g(234, 152, sai(36))),
  "chup": K(g(160, 122, dt(118, 210, g(0, -26, bong(84, 48, "t", W, chu(0, 10, "#@!", 25, R))) + o(-42, 24, 84, 32, 7, S))) + p("M62 74V38h36M222 38h36v36M258 168v36h-36M98 204H62v-36", "none", net(B, 9))),
  "ke": K(nguoi(98, 244, 190, ["Explaining", "MediumBangs", "Concerned", S]) + nguoi(232, 244, 200, ["ShirtCoat", "Bun", "Smile", B, S, "Glasses"], 1)),
  "cong-an": K(g(112, 118, khien("sao"), 1.35) + g(236, 124, dt(94, 172, chu(0, -4, "113", 36, R) + c(0, 46, 18, B) + p("M-7 40c0 8 6 14 14 14", "none", net(W, 5))))),

  /* ---- phần mềm độc hại ---- */
  "doc-hai": L(g(320, 256, lap(410, 268, dong(-170, -90, [90, 60, 90, 70, 90], S, 38, 12) + g(56, 4, virut(66)))) + g(100, 142, virut(30), 1, -10) + g(556, 372, virut(32), 1, 14) + g(534, 118, canh(), 1.7)),
  "virus": L(g(136, 250, tep(176, 222, dong(-58, -40, [116, 116, 78], M, 34, 9))) + g(196, 340, virut(42)) + g(322, 250, mui(92, B)) + chu(322, 212, "Mở tệp", 28) + p("M388 250 436 116M388 250H432M388 250 436 388", "none", net(R, 6) + ' stroke-dasharray="1 14"') + [104, 254, 404].map(y => g(496, y, tep(100, 122, dong(-32, -20, [64, 64, 40], M, 22, 7))) + g(538, y + 44, virut(25))).join("")),
  "worm": L(mach("M320 96 124 262M320 96 516 262M124 262 220 430M516 262 420 430M124 262H516M220 430H420") + [[320, 88], [118, 250], [522, 250], [214, 424], [426, 424]].map(([x, y]) => g(x, y, man(142, 92))).join("") + g(320, 86, sau(.8)) + g(220, 178, sau(.62), 1, -40) + g(420, 178, sau(.62), 1, 40) + g(118, 250, sau(.7)) + g(522, 250, sau(.7)) + g(320, 262, sau(.62)) + g(320, 428, sau(.62))),
  "trojan": L(g(452, 322, ngua(), 1.72) + nguoi(142, 524, 340, ["Whatever", "MediumTwo", "Awe", S]) + g(180, 82, bong(270, 78, "t", W, chu(0, 11, "Game miễn phí!", 32)))),
  "virus-n": K(g(140, 116, tep(122, 154, dong(-40, -28, [80, 80, 54], M, 26, 8))) + g(200, 168, virut(36))),
  "worm-n": K(mach("M76 176 160 68 244 176z") + [[160, 64], [70, 172], [250, 172]].map(([x, y]) => g(x, y, man(92, 60))).join("") + g(160, 64, sau(.55)) + g(112, 118, sau(.42), 1, -50) + g(208, 118, sau(.42), 1, 50) + g(160, 182, sau(.45))),
  "trojan-n": K(g(156, 128, ngua(), 1.02)),
  "spyware": K(g(128, 104, lap(170, 114, g(0, 0, mat(104)))) + g(266, 122, tep(56, 72, dong(-16, -8, [32, 32, 20], M, 14, 5))) + g(266, 58, mui(50, R), 1, 0)),
  "keylogger": K(g(160, 150, phim(250, [3, 8, 12]), 1.1) + g(160, 62, bong(170, 56, "", W, chu(0, 13, "m k 1 2", 34, R)))),
  "backdoor": K(g(160, 100, man(220, 142)) + p("M124 150V56h72v94", O, "") + p("M124 56l-34 14v94l34-14z", S) + c(100, 112, 4, O, khong) + g(162, 108, ganhten(26))),
  "rootkit": K(g(160, 122, man(210, 128, g(0, 12, virut(34)))) + p("M112 30l10 44h76l10-44-26 20-22-30-22 30z", "#ffd257")),

  /* ---- phòng chống ---- */
  "quet-usb": K(g(118, 116, usb(), 1.4) + g(208, 116, kinhlup(48, g(0, 0, virut(20))))),
  "khong-bam": K(g(154, 104, o(-120, -34, 240, 68, 34, W) + p("M-50 0H88", "none", net(R, 9)) + g(-82, 0, xich(R), .5)) + g(214, 120, chuot(), 1.5) + g(262, 62, sai(30))),
  "giu-mk": K(g(160, 88, khoa(), 1.45) + o(66, 172, 188, 42, 10, W) + chuoi(96, 193, 6, 26)),
  "cap-nhat": K(g(160, 122, khien(), 1.05) + p("M82 166A92 92 0 0 1 100 50M238 74A92 92 0 0 1 220 190", "none", net(B, 9)) + p("M78 58l24-10 6 25M242 182l-24 10-6-25", "none", net(B, 9))),
  "hai-khoa": K(g(100, 86, chiakhoa(), 1.7) + g(220, 160, chiakhoa(S), 1.7)),

  /* ---- luyện tập, thực hành ---- */
  "otp": L(nguoi(172, 524, 330, ["Turtleneck", "HatHip", "Cheeky", O, S, "Sunglasses"]) + g(196, 92, bong(320, 92, "t", W, chu(0, -8, "Tôi là ngân hàng.", 28) + chu(0, 28, "Đọc mã cho tôi!", 28, R))) + g(492, 292, dt(216, 390, o(-108, -120, 216, 176, 0, S) + chu(0, -76, "Mã OTP", 28) + chu(0, -14, "482 915", 42, B) + g(0, 118, khoa(), .9)))),
  "win-1": K(o(28, 26, 264, 188, 12, W) + o(52, 48, 216, 40, 20, N) + g(76, 65, kinhlup(20), .45) + chu(178, 74, "Windows Security", 17.5) + g(160, 146, khien(), .72)),
  "win-2": K(o(28, 26, 264, 188, 12, W) + dong(56, 62, [150], M, 0, 9) + o(44, 86, 232, 56, 9, S) + g(72, 112, khien(), .34) + chu(178, 109, "Virus &amp; threat", 18) + chu(178, 131, "protection", 18) + dong(56, 170, [170, 110], M, 22, 9)),
  "win-3": K(o(28, 26, 264, 188, 12, W) + chu(110, 68, "Scan options", 20) + c(62, 102, 11, W) + c(62, 102, 5, B, khong) + chu(136, 109, "Quick scan", 20, B) + c(62, 142, 11, W) + dong(86, 142, [100], M, 0, 9) + c(62, 182, 11, W) + dong(86, 182, [130], M, 0, 9)),
  "win-4": K(o(28, 26, 264, 188, 12, W) + o(56, 52, 128, 44, 9, B) + chu(120, 81, "Scan now", 21, W) + g(160, 146, p("M0 0", "none") + o(-104, -10, 208, 20, 10, N) + o(-104, -10, 130, 20, 10, B)) + chu(160, 194, "Đang quét…", 20) + g(232, 74, kinhlup(18), 1)),

  /* ---- vận dụng ---- */
  "nhom-chat": L(o(70, 34, 500, 330, 22, W) + o(70, 34, 500, 62, 22, S) + chu(320, 75, "Nhóm lớp 10A", 28) + o(104, 122, 170, 150, 12, S) + nguoi(189, 272, 132, ["Tee", "MediumOne", "Awe", W]) + p("M176 158l-10-26 24 14M196 146l22-16-4 28", R, net(R, 4)) + [[430, 134, "ha ha ha"], [452, 196, "Chia sẻ đi!"], [420, 258, "xấu quá"]].map(([x, y, t], i) => g(x, y, bong([170, 190, 160][i], 46, "p", W, chu(0, 9, t, 25, R)))).join("") + nguoi(320, 526, 226, ["Hoodie", "MediumOne", "Tired", B])),
  "khong-chia-se": K(p("M122 120 188 84M122 120l66 36") + c(120, 120, 20, S) + c(192, 82, 17, W) + c(192, 158, 17, W) + g(156, 120, cam(86))),
  "hoi-tham": K(nguoi(98, 244, 184, ["Hoodie", "MediumOne", "Tired", B]) + nguoi(232, 244, 194, ["Explaining", "BunTwo", "Smile", S], 1) + g(166, 46, p("M0 26C-46-6-22-36 0-14 22-36 46-6 0 26z", R))),
  "goi-111": K(g(160, 122, dt(124, 220, chu(0, -14, "111", 52, B) + c(0, 58, 24, B) + p("M-9 50c0 11 8 19 19 19", "none", net(W, 6)))) + p("M62 86a50 50 0 0 0 0 72M40 68a80 80 0 0 0 0 108M258 86a50 50 0 0 1 0 72M280 68a80 80 0 0 1 0 108", "none", net(B, 6))),
  "tim-worm": K(g(150, 106, kinhlup(72, g(2, 4, sau(.92))))),
  "dos": K([42, 96, 150, 204].map((y, i) => g(56, y - 10, man(56, 36)) + p(`M94 ${y - 10}L198 ${[104, 112, 122, 132][i]}`, "none", net(R, 5) + ' stroke-dasharray="1 12"')).join("") + g(246, 118, o(-40, -74, 80, 148, 9, W) + [-44, 0, 44].map(y => o(-28, y - 14, 56, 28, 5, S) + c(16, y, 4, R, khong)).join("")) + g(284, 48, canh(), .7)),
  "bai-10": K(g(136, 124, p("M0 58C-26 40-70 40-96 48V-44c26-8 70-8 96 10 26-18 70-18 96-10V48C70 40 26 40 0 58z", W) + p("M0-34V58") + dong(-76, -16, [54, 54, 36], M, 22, 7) + chu(48, 14, "10", 48, B)) + g(250, 74, kinhlup(32, g(0, 0, cau(18)))))
};
