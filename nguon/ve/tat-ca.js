"use strict";
/* Mọi tranh: gộp các tệp bai-*.js, thêm tranh một vật ("o-…") cho từng món trong thư viện và tranh sách "doc-…" cho mục đọc trước bài sau */
const fs = require("fs"), V = require("./thu-vien.js"), { mot, K, g, sachmo, chu, dong, M, B } = V, T = {};
for (const n of "nhietke giot cay cayto maymua nang odu den congtac xu hop thung xeday hoadon mavach dongho robot tim nhamay mayhoinuoc xehoi xebuyt camera camanninh micro loa songam butchi co cup sach sachmo mutn can bua banquyen sao cotdo bangrang cuaso lap2 re ongmay tau conran bocanh chip thenho bando meo cho taygame lich anh phimanh nhac chumau vali man lap may usb odia dia phim khoa chiakhoa khien canh gio mat xich cau qua phongthu virut nha cot quat mayin".split(" ")) T["o-" + n] = mot(V[n](), { khien: 1.35, robot: 1.35, cot: 1.3, nhamay: 1.4, cuaso: 1.25, songam: 1.1, sachmo: 1.4, lap: 1.05, may: 1.8, man: 1.4, phim: 1.3, nha: .9, den: 1.35, tau: 1.2, sao: 1.7 }[n] || 1.6, "", { khien: -14, robot: 6, cot: 10, nhamay: 6, hop: -8, chiakhoa: 0, may: 8, lap: -8, den: 12 }[n] || 0);
for (let n = 2; n < 35; n++) T["doc-" + n] = K(g(160, 122, sachmo(dong(-56, -20, [42, 42, 28], M, 17, 6), chu(36, 18, n, 42, B)), 1.45));
for (let n = 1; n < 7; n++) T["doc-ai" + n] = K(g(160, 122, sachmo(dong(-56, -20, [42, 42, 28], M, 17, 6), chu(36, 14, "AI " + n, 27, B)), 1.45));
for (const f of fs.readdirSync(__dirname)) if (/^bai-.*\.js$/.test(f)) for (const [k, v] of Object.entries(require("./" + f))) { if (T[k]) throw Error("Trùng tên tranh " + k); T[k] = v; }
const chu_bai = fs.readdirSync(__dirname + "/../noi-dung").map(f => fs.readFileSync(__dirname + "/../noi-dung/" + f, "utf8")).join(""); // "ve-tên-to": tranh thẻ nhỏ dùng làm tranh lớn cạnh chữ
for (const [, k] of chu_bai.matchAll(/ve-([\w-]+)-to\b/g)) { if (!T[k]) throw Error("Chưa vẽ " + k); T[k + "-to"] = [640, 480, `<g transform="scale(2)">${T[k][2]}</g>`]; }
if (process.argv[1] === __filename) console.log(JSON.stringify(Object.keys(T)));
module.exports = T;
