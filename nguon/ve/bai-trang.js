"use strict";
/* Tranh của trang chủ và tranh gợi ý cho bài giáo viên tự tạo */
const V = require("./thu-vien.js"), { O, B, S, W, M, g, o, p, net, L, ng, lap, cau, robot, sachmo, den } = V;
const the = (x, vat, s) => g(x, 0, o(-78, -66, 156, 132, 14, V.N) + g(0, 0, vat, s) + p("M-44 92h88", "none", net(M, 10)));
module.exports = {
  "trang-chu": [900, 620, o(236, 44, 624, 400, 18, W) // màn chiếu có một slide theo mẫu của trang
    + p("M276 88h70M450 88h54M530 88h54M610 88h54", "none", net(M, 9)) + p("M372 88h56M364 108h72", "none", net(B, 9)) + p("M276 156h250", "none", net(O, 18))
    + g(362, 268, the(0, lap(104, 68, p("M-22 0-8 12 22-14", "none", net(B, 7))), .9) + the(186, cau(44), 1) + the(372, robot(), .78))
    + p("M400 444 372 520M696 444 724 520") + ng("co", 156, 624, 440) + ng("mayNam", 540, 624, 210) + ng("gioNu", 760, 624, 210)],
  "bia-moi": L(g(456, 200, sachmo(), 2) + g(96, 110, den(), 1.1) + ng("co", 214, 524, 390)),
};
