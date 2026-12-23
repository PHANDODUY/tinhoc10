"use strict";
/* Tranh của Bài 16, 17, 18: làm quen Python */
const { O, B, S, N, W, R, M, g, o, c, p, khong, net, chu, dong, man, lap, dt, tep, bong, khoa, chiakhoa, gio, phim, kinhlup, mui, sai, dung, canh, nhietke, nang, cau, qua, the, hop, tim, robot, xu, xeday, hoadon, congtac, bangrang, cuaso, ma, conran, chip, sach, sachmo, butchi, bua, can, cotdo, thenho, oDay, ongmay, cong, xehoi, cay, giot, ng, K, L, mot, hai, ba, nghi, noi, bia, canhto, loi, goc, cs, bang, bang2, inra, bien, phimE, may4, hoima } = require("./thu-vien.js");
const Y = "#ffd257", X = "#4caf6a", H = "#f2a7b8";
const cam_ = (r = 26) => c(0, 0, r, "#f59b3a") + p(`M0 ${-r}q4-12 14-14`, "none", 'stroke-width="4"') + p(`M2 ${-r}c10-10 22-6 24-4-6 8-16 10-24 4z`, X);
const man_ = r => c(0, 0, r, "#8a3fb0") + p(`M0 ${-r}v-9`) + p(`M${-r * .5} ${-r * .2}a${r * .6} ${r * .6} 0 0 1 ${r * .4} ${-r * .4}`, "none", net(W, 4));
const cocc = (f, muc = 1) => p("M-30-44h60l-8 92h-44z", W) + (muc ? p("M-27-16h54l-5.500 64h-43z", f, khong) : "") + p("M-30-44h60l-8 92h-44z", "none");
const hoacuc = (k = 1) => g(0, 0, p("M0 20v46M0 46c14-2 20-12 20-18-14 0-20 8-20 18z", X) + [...Array(9)].map((_, i) => `<ellipse cx="0" cy="-22" rx="8" ry="17" fill="${Y}" transform="rotate(${i * 40})"/>`).join("") + c(0, 0, 11, "#c98516"), k);

module.exports = {
  /* ---- Bài 16 ---- */
  "16-bia": bia("mayNam", conran(), 2.5, chu(0, 18, "0 1", 54, B), cong(">>>"), chip(), bangrang(34)),
  "16-may": bang2("1011 0000", "0000 0010", 44, B, B), "16-hop": cs(["MOV AL, 2", "ADD AL, 3"], 32), "16-py": cs(["print(2 + 3)"], 30),
  "16-dich": K(g(74, 120, tep(92, 118, ma(["print"], -36, 8, 22)), 1) + g(160, 120, mui(48, B)) + g(248, 120, chip("01"), 1.05)),
  "16-doc": mot(sachmo(ma(["if"], -52, 14, 34), ma(["x"], 24, 14, 34)), 1.7), "16-free": K(g(130, 120, qua(), 1.45) + g(252, 74, chu(0, 14, "0 đ", 40, R))), "16-khapnoi": K(g(98, 96, lap(130, 84)) + g(236, 84, dt(56, 104)) + g(236, 184, robot(), .58) + g(98, 196, conran(), .5)),
  "16-aibieu": K(g(94, 120, robot(), 1.15) + g(226, 124, cotdo(), 1.25)), "16-guido": L(ng("thay", 200, 524, 400) + g(470, 180, conran(), 2.3) + chu(470, 400, "1991", 90, B)),
  "16-tructiep": cs([">>> 2 + 3", "5", ">>> |"], 28), "16-soanthao": K(g(150, 116, tep(170, 196, ma(["a = 2", "b = 3", "print(a+b)"], -68, -30, 23))) + g(258, 176, phimE("F5", 72, B))),
  "16-tai": K(g(160, 100, cuaso(230, 150, chu(0, 14, "python.org", 32, B))) + p("M160 150v56M136 184l24 24 24-24", "none", net(R, 10))), "16-caidat": K(g(160, 120, cuaso(250, 160, o(-104, -2, 34, 34, 6, W) + p("M-97 14l9 10 17-20", "none", net(B, 7)) + chu(26, 24, "Add to PATH", 26)))),
  "16-idle": cs([">>> |"], 44), "16-luu": K(g(114, 120, tep(118, 150, chu(0, 20, ".py", 42, B))) + g(246, 120, p("M-34-34h54l14 14v54h-68z", B) + o(-18, -34, 32, 22, 2, W) + o(-22, 4, 44, 30, 3, W))), "16-f5": K(g(120, 120, phimE("F5", 90, B), 1.6) + g(250, 120, p("M-26-34 34 0-26 34z", X), 1.1)),
  "16-phim": K(g(160, 120, phimE("?", 90, B), 1.9)),
  "16-chao": inra("Xin chào!", 38), "16-nhay": bang('"Tin học"', 50, "#9a3f1c"), "16-so": bang2("3 + 4", "7", 50), "16-phay": bang2('"Tổng", 7', "Tổng 7", 42),
  "16-kieu1": bang2("5 / 2", "2.5", 50), "16-kieu2": bang2("7 // 2", "3", 50), "16-kieu3": bang2('"Lớp 10"', "là chữ", 42),
  "16-thieunhay": cs(['print("Chào)'], 30, 280, 130, R), "16-hoa": cs(["Print(10)"], 38, 270, 130, R), "16-chuthich": cs(["# in lời chào", "print(10)"], 27, 270, 150),
  "16-nhom": K(ng("mayNam", 90, 244, 176) + ng("mayNu", 232, 244, 176, 0, 1)), "16-34": L(o(60, 120, 520, 150, 20, W) + `<text x="320" y="212" font-size="54" text-anchor="middle" fill="${O}" stroke="none" font-weight="700" font-family="JetBrains Mono">print("3 + 4")</text>` + chu(320, 400, "= ?", 96, B)),
  "16-gt1": cs(["print(...)"], 40), "16-duong": K(p("M20 206 130 90h60l110 116z", M) + p("M160 200v-26M160 160v-18M160 130v-12", "none", net(W, 8)) + g(160, 160, xehoi(), .95) + g(74, 66, o(-46, -26, 92, 52, 8, B) + chu(0, 9, "264 km", 23, W)) + g(256, 64, gio(34))),
  "16-v1": K(g(108, 120, lap(150, 100, g(0, 0, conran(), .75))) + g(262, 118, dung(34))), "16-v2": inra("Tên em?", 38), "16-bangchu": K(g(160, 120, o(-130, -80, 260, 160, 14, W) + ma(["print()"], -100, 18, 48, B))),
  "16-echo": bang("echo", 60, R), "16-phaydau": bang2("print(1, 2, 3)", "1 2 3", 36), "16-ngonngu": K([["Python", 160, 66], ["Java", 86, 130], ["C++", 236, 130], ["JavaScript", 160, 196]].map(([t, x, y], i) => g(x, y, o(-t.length * 9 - 14, -24, t.length * 18 + 28, 48, 24, i ? W : B) + chu(0, 9, t, 25, i ? O : W))).join("")),

  /* ---- Bài 17 ---- */
  "17-bia": bia("nhun", hop("8", "diem"), 2.2, chu(0, 20, "x", 60, B), cong("+ 1"), the("%"), chu(0, 20, "=", 70, M)),
  "17-hop": L(ng("nu2", 160, 524, 350) + g(440, 270, hop("", "diem"), 2.4) + g(440, 100, the("8", 74, 70, Y), 1.1) + p("M440 150v40M424 176l16 16 16-16", "none", net(R, 8))),
  "17-hoiten": L(g(320, 220, hop("8", "?"), 3)),
  "17-hop8": bien("8", "diem"), "17-9": K(g(80, 120, hop("8", "diem"), 1.05) + g(164, 116, mui(44, B)) + g(248, 120, hop("9", "diem", Y), 1.05)),
  "17-phai": bang("x = 5 + 3", 48), "17-gan": K(g(160, 120, the("8", 80, 76, Y), 1) + p("M112 120H60M76 104 60 120l16 16", "none", net(B, 8)) + chu(34, 132, "x", 42) + chu(252, 132, "5 + 3", 32, M)),
  "17-chu": bien("Mai", "ten"), "17-tinh": bang2("dai * rong", "dt", 40), "17-cung": K(g(90, 112, hop("1", "x"), 1.15) + g(230, 112, hop("1", "y"), 1.15)), "17-haigt": K(g(90, 112, hop("2", "a"), 1.15) + g(230, 112, hop("5", "b", Y), 1.15)),
  "17-tot": K(g(140, 120, o(-116, -36, 232, 72, 12, W) + chu(0, 13, "diem_toan", 37)) + g(268, 66, dung(30))), "17-so10": K(g(140, 120, o(-116, -36, 232, 72, 12, W) + chu(0, 16, "10lop", 46)) + g(268, 66, sai(30))),
  "17-cach": K(g(140, 120, o(-116, -36, 232, 72, 12, W) + chu(0, 14, "diem toan", 40)) + g(268, 66, sai(30))), "17-for": K(g(140, 120, o(-116, -36, 232, 72, 12, W) + chu(0, 16, "for", 48)) + g(268, 66, sai(30))),
  "17-lop10": K(g(140, 120, o(-116, -36, 232, 72, 12, W) + chu(0, 16, "lop10", 46)) + g(268, 66, dung(30))), "17-hoathuong": K(g(90, 112, hop("8", "Diem"), 1.15) + chu(160, 124, "≠", 44, R) + g(230, 112, hop("5", "diem", Y), 1.15)),
  "17-nhan": bang2("7 * 2", "14", 50), "17-chia": bang2("7 / 2", "3.5", 50), "17-nguyen": bang2("7 // 2", "3", 50), "17-du": bang2("7 % 2", "1", 50), "17-mu": bang2("7 ** 2", "49", 50),
  "17-ngoac": bang("( )", 76, B), "17-luythua": bang("**", 80, B), "17-nhanchia": bang("*  /  //  %", 42, B), "17-congtru": bang("+  −", 72, B),
  "17-2a": bang2("2a + 3b", "2*a + 3*b", 42), "17-b2": bang2("b² − 4ac", "b*b − 4*a*c", 40), "17-tb": bang2("(a + b) : 2", "(a + b) / 2", 42),
  "17-coc": K(g(70, 128, cocc(H), .95) + g(250, 128, cocc("#8fc7f5"), .95) + p("M112 92c30-26 66-26 96 0M208 92l-4-20M208 92l-20-2M208 168c-30 26-66 26-96 0M112 168l4 20M112 168l20 2", "none", net(B, 7))),
  "17-noi": bang2('"Chào " + "Mai"', "Chào Mai", 33), "17-lap": bang2('"Ha" * 3', "HaHaHa", 44), "17-tron": K(g(160, 120, c(0, 0, 84, S) + p("M0 0H84", "none", net(R, 7)) + c(0, 0, 7, O, khong) + chu(42, -14, "R", 34, R))),
  "17-nhandoi": L(g(180, 230, hop("5", "x"), 2) + g(330, 220, mui(74, B)) + g(490, 230, hop("?", "x", Y), 2) + chu(335, 306, "× 2", 50, B)), "17-17chia5": L([0, 1, 2].map(r => [0, 1, 2, 3, 4].map(i => c(110 + i * 72, 110 + r * 78, 26, B)).join("")).join("") + [0, 1].map(i => c(110 + i * 72, 366, 26, Y)).join("") + chu(530, 206, "17 : 5", 50) + chu(480, 380, "dư ?", 60, R)),
  "17-dhgiay": K(g(108, 120, gio(74, "M0-46V0l30 22")) + chu(244, 108, "8130", 48, B) + chu(244, 148, "giây", 30)), "17-vuon": K(o(22, 60, 276, 150, 10, "#d9b48a") + [0, 1, 2, 3, 4].map(i => g(58 + i * 51, 122, hoacuc(1.05))).join("") + chu(160, 44, "18 m", 28)),
  "17-bmi": K(ng("nam", 92, 244, 190) + g(232, 112, o(-58, -58, 116, 116, 14, W) + gio(36, "M0 0l16-22"))), "17-105": bang2('"10" + "5"', "105", 46), "17-x1": bang2("x = 3", "x = x + 1", 44),

  /* ---- Bài 18 ---- */
  "18-bia": bia("choi", man(130, 88, ma(["Tuổi?", "15|"], -46, -8, 26, B)), 1.8, phimE("Enter", 90), tep(50, 64), dung(26), sai(26)),
  "18-hoi": L(ng("dtNu", 170, 524, 370) + loi(430, 130, ["Tên em là gì?"], 38) + g(440, 320, o(-140, -44, 280, 88, 14, W) + chu(-60, 14, "Nam", 42, B) + p("M4-22v44", "none", net(O, 5)))),
  "18-vao": K(g(110, 100, phim(170)) + p("M200 100h60M242 82l20 18-20 18", "none", net(B, 9)) + chu(160, 200, "input()", 38, B)), "18-ra": K(p("M30 96h60M72 78l20 18-20 18", "none", net(B, 9)) + g(200, 88, man(150, 96, dong(-50, -16, [100, 70], M, 28, 8))) + chu(160, 214, "print()", 38, B)),
  "18-hoi15": L(g(320, 210, man(440, 280, ma(["Tuổi: 15|"], -160, 24, 60, B))) + chu(320, 470, "15 là gì?", 54)),
  "18-ten": K(g(160, 112, man(240, 150, ma(["Tên em: Nam", "Chào Nam"], -106, -14, 28)))), "18-chu": bang('"15"', 72, "#9a3f1c"),
  "18-int": bang2("15", "int", 56), "18-float": bang2("8.5", "float", 56), "18-str": bang2('"15"', "str", 56), "18-bool": bang2("True", "bool", 56),
  "18-doiint": may4("int", '"15"', "15"), "18-doifloat": may4("float", '"8.5"', "8.5"), "18-doistr": may4("str", "15", '"15"'), "18-type": may4("type", "10", "int"),
  "18-loi85": bang2('int("8.5")', "ValueError", 42, O, R), "18-126": bang2("int(12.6)", "12", 48), "18-123": bang2('int("123")', "123", 48), "18-46": bang2("str(12 + 34)", '"46"', 40), "18-1245": bang2('int("12+45")', "ValueError", 40, O, R),
  "18-namsinh": K(ng("nam2", 90, 244, 180) + loi(222, 66, ["2011"], 34, "t", B) + chu(230, 176, "? tuổi", 40)), "18-b1": K(g(160, 100, phim(200)) + chu(160, 204, '"15"', 42, "#9a3f1c")), "18-b2": bang2('"15"', "15", 56, "#9a3f1c", B), "18-b3": bang("2026 − 15", 46), "18-b4": inra("2011", 58),
  "18-sep": bang2("1 - 2 - 3", 'sep=" - "', 42), "18-end": bang2("Tin học lớp 10", 'end=" "', 36), "18-round": bang2("7.6666", "7.67", 50), "18-tb": K(g(94, 116, tep(120, 156, chu(0, 6, "8.5", 44, B) + chu(-16, -36, "Toán", 24))) + g(226, 116, tep(120, 156, chu(0, 6, "7", 44, B) + chu(-22, -36, "Văn", 24)))),
  "18-man": K([[70, 170], [118, 170], [166, 170], [94, 128], [142, 128], [118, 88]].map(([x, y]) => g(x, y, man_(22))).join("") + chu(246, 116, "123", 44, B) + chu(246, 152, "quả", 28)), "18-53": L(o(60, 120, 520, 150, 20, W) + `<text x="320" y="214" font-size="60" text-anchor="middle" fill="${O}" stroke="none" font-weight="700" font-family="JetBrains Mono">"5" + "3"</text>` + chu(320, 400, "= ?", 96, B)),
  "18-nhapn": L(g(320, 200, man(440, 270, ma(["n = 7|"], -120, 24, 76, B))) + chu(320, 470, "lệnh nào?", 52)),
  "18-x5": bang2("x = input()", "x là chữ", 38), "18-7": bang2('float("7")', "7.0", 46), "18-99": bang2("int(9.9)", "9", 48), "18-50": bang2("5 < 0", "False", 48), "18-cn": K(o(30, 70, 200, 110, 6, S) + chu(130, 56, "dài", 28, B) + chu(272, 134, "rộng", 28, B)),
  "18-ban": K([80, 226].map(x => o(x - 58, 116, 116, 16, 5, B) + p(`M${x - 46} 132v64M${x + 46} 132v64`, "none", 'stroke-width="7"')).join("") + [48, 110, 226].map(x => c(x, 78, 22, W) + p(`M${x - 22} 112a22 14 0 0 1 44 0`, S)).join("")), "18-v1": K(ng("dtNam", 90, 244, 180) + g(236, 100, o(-60, -50, 120, 100, 14, W) + chu(0, 12, "kg, m", 32, B))),
};
