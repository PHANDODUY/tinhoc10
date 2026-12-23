"use strict";
/* Các mảnh để ghép hình minh hoạ của kiểu đơn giản: nét mực, xanh đậm, xanh nhạt, trắng, và một màu đỏ chỉ dùng cho điều nguy hiểm.
   Mỗi mảnh vẽ quanh gốc toạ độ (0, 0); đặt vào tranh bằng g(x, y, mảnh, cỡ, góc xoay). Người lấy từ bộ Open Peeps (CC0). */
const React = require("react"), { renderToStaticMarkup } = require("react-dom/server"), { Effigy } = require("@opeepsfun/open-peeps/cjs/Effigy.js");
const O = "#1d2433", B = "#1b4f9c", S = "#cfdff7", N = "#eaf1fc", W = "#fff", R = "#e0533d", M = "#8fa3c4", NET = 5;

const g = (x, y, c, s = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ""}${s === 1 ? "" : ` scale(${s})`}"${s === 1 ? "" : ` stroke-width="${+(NET / Math.abs(s)).toFixed(2)}"`}>${c}</g>`;
const o = (x, y, w, h, r = 8, f = W, k = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${k}/>`;
const c = (x, y, r, f = W, k = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${k}/>`;
const p = (d, f = "none", k = "") => `<path d="${d}" fill="${f}" ${k}/>`;
const khong = 'stroke="none"', net = (m, w) => `stroke="${m}"${w ? ` stroke-width="${w}"` : ""}`;
const chu = (x, y, t, sz = 20, f = O, k = "") => `<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" stroke="none" text-anchor="middle" font-weight="700" ${k}>${String(t).replace(/</g, "&lt;")}</text>`;
const dong = (x, y, ds, m = M, cao = 16, w = 6) => p(ds.map((d, i) => `M${x} ${y + i * cao}h${d}`).join(""), "none", net(m, w)); // các dòng chữ giả

/* người: thân, tóc, mặt */
function nguoi(x, y, cao, [than, toc, mat, ao = B, phu = S, kinh], lat) {
  const v = { outlineColor: O, skinColor: "#ffdcc2", topColor: ao, hairColor: O, jacketColor: ao, coatColor: W, shirtColor: ao, cupColor: W, computerColor: W, paperColor: W, beanieColor: phu, capColor: phu, hijabColor: phu, clipColor: phu, pantsColor: O, shoesColor: W, pocketColor: S }, m = t => ({ type: t, options: v });
  let s = renderToStaticMarkup(React.createElement(Effigy, { body: m(than), head: m(toc), face: m(mat), ...(kinh ? { accessory: m(kinh) } : {}) }));
  if (than === "Computer") s = s.replace(/<\/svg>$/, `<ellipse cx="1004" cy="1040" rx="66" ry="60" fill="#fff" stroke="none"/></svg>`); // bỏ hình trên nắp máy
  const w = cao * 940.27 / 1130.59; s = s.replace(/<svg[^>]*>/, `<svg x="${-w / 2}" y="${-cao}" width="${w}" height="${cao}" viewBox="184.2 210.8 940.3 1130.6" stroke="none" overflow="visible">`);
  return `<g transform="translate(${x} ${y})${lat ? " scale(-1 1)" : ""}">${s}</g>`; // (x, y) là giữa mép dưới
}

/* thiết bị */
const man = (w = 130, h = 84, trong = "", f = W) => p(`M0 ${h / 2}v18M${-w * .24} ${h / 2 + 20}h${w * .48}`) + o(-w / 2, -h / 2, w, h, 9, f) + trong;
const lap = (w = 180, h = 116, trong = "", f = W) => o(-w / 2, -h / 2, w, h, 10, f) + trong + p(`M${-w / 2 - 22} ${h / 2 + 5}h${w + 44}l-9 13a9 9 0 0 1-7 4H${-w / 2 - 6}a9 9 0 0 1-7-4z`, S);
const dt = (w = 96, h = 176, trong = "", f = W) => o(-w / 2, -h / 2, w, h, 16, f) + trong + p(`M-9 ${-h / 2 + 11}h18`);
const may = (w = 120, f = S) => { const k = w / 120; return p(`M${-38 * k} ${30 * k}a${23 * k} ${23 * k} 0 0 1 ${-3 * k} ${-46 * k}a${30 * k} ${30 * k} 0 0 1 ${54 * k} ${-14 * k}a${27 * k} ${27 * k} 0 0 1 ${44 * k} ${15 * k}a${23 * k} ${23 * k} 0 0 1 ${-3 * k} ${45 * k}z`, f); };
const chuyen = (w = 92) => o(-w / 2, -14, w, 28, 6, B) + [-27, -9, 9, 27].map(x => c(x, 0, 3.5, W, khong)).join("");
const song = (r = 14, m = O) => p([1, 2, 3].map(i => `M${-r * i * .8} ${-r * i * .75}a${r * i * 1.1} ${r * i * 1.1} 0 0 1 ${r * i * 1.6} 0`).join(""), "none", net(m, 7)) + c(0, 2, 6, m, khong);
const cot = () => p("M0-46-24 58M0-46 24 58M-13 12H13M-19 38H19M-13 12 19 38M13 12-19 38") + c(0, -50, 7, B) + p("M-20-64a24 24 0 0 0 0 28M20-64a24 24 0 0 1 0 28M-34-76a42 42 0 0 0 0 52M34-76a42 42 0 0 1 0 52", "none", net(B));
const usb = () => o(-20, -28, 40, 68, 9, B) + o(-14, -56, 28, 28, 3, W) + p("M-5-47v8M5-47v8") + c(0, 22, 4, W, khong);
const odia = () => o(-54, -38, 108, 76, 10, S) + c(-12, 0, 27, W) + c(-12, 0, 6, O, khong) + p("M42-22v14M8 14l22 14");
const dia = () => c(0, 0, 50, S) + p("M0-50a50 50 0 0 1 43 25L14-8", W, "") + c(0, 0, 50) .replace('fill="#fff"', 'fill="none"') + c(0, 0, 15, W) + c(0, 0, 4, O, khong);
const phim = (w = 170, sang = []) => { let s = o(-w / 2, -40, w, 80, 10, W); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) s += r === 2 && i > 1 && i < 5 ? "" : o(-w / 2 + 12 + i * (w - 20) / 7, -30 + r * 22, (w - 20) / 7 - 6, 15, 4, sang.includes(r * 7 + i) ? R : S, khong); return s + o(-w / 2 + 12 + 2 * (w - 20) / 7, 14, 3 * (w - 20) / 7 - 6, 15, 4, S, khong); };

/* giấy tờ, dấu hiệu */
const tep = (w = 70, h = 90, trong = dong(-w / 2 + 14, -h / 2 + 34, [w - 28, w - 28, w - 40]), f = W) => p(`M${-w / 2} ${-h / 2 + 8}a8 8 0 0 1 8-8H${w / 2 - 22}l22 22V${h / 2 - 8}a8 8 0 0 1-8 8H${-w / 2 + 8}a8 8 0 0 1-8-8z`, f) + p(`M${w / 2 - 22} ${-h / 2}v22h22`, S) + trong;
const bong = (w, h, duoi = "t", f = W, trong = "") => { const x = w / 2, y = h / 2, r = Math.min(16, h / 3); // bóng thoại, đuôi ở bên trái (t), bên phải (p) hoặc không có
  return p(`M${-x + r} ${-y}H${x - r}a${r} ${r} 0 0 1 ${r} ${r}V${y - r}a${r} ${r} 0 0 1 ${-r} ${r}${duoi === "t" ? `H${-x + 52}l-28 22v-22` : duoi === "p" ? `H${x - 24}v22l-28-22` : ""}H${-x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${-y + r}a${r} ${r} 0 0 1 ${r} ${-r}z`, f) + trong; };
const khoa = (mo, f = B) => p(mo ? "M-19-6v-18a19 19 0 0 1 36-9" : "M-19-6v-16a19 19 0 0 1 38 0v16", "none", 'stroke-width="7"') + o(-31, -8, 62, 50, 9, f) + c(0, 12, 6, W, khong) + p("M0 14v13", "none", net(W, 6));
const chiakhoa = (f = B) => c(-22, 0, 18, f) + c(-22, 0, 6, W) + p("M-4 0H40M26 0v13M38 0v11", "none", 'stroke-width="7"');
const khien = (trong = "tich", f = B) => p("M0-52c17 13 35 19 55 21v36c0 36-23 60-55 73-32-13-55-37-55-73v-36c20-2 38-8 55-21z", f) + (trong === "tich" ? p("M-25 10-7 29 27-9", "none", net(W, 11)) : trong === "sao" ? p("M0-22l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z", W, khong) : trong);
const canh = (f = R) => p("M-7-34a8 8 0 0 1 14 0l36 62a8 8 0 0 1-7 12h-72a8 8 0 0 1-7-12z", f) + p("M0-12v20M0 23v.5", "none", net(W, 8));
const gio = (r = 40, kim = "M0-22V0l15 11") => c(0, 0, r, W) + p(kim, "none", 'stroke-width="6"') + [0, 90, 180, 270].map(a => `<path d="M0 ${-r + 7}v4" transform="rotate(${a})"/>`).join("");
const mat = (w = 74, f = W) => p(`M${-w / 2} 0Q0 ${-w * .62} ${w / 2} 0Q0 ${w * .62} ${-w / 2} 0z`, f) + c(0, 0, w * .17, B) + c(0, 0, w * .06, O, khong);
const xich = (m = B) => p("M-8 8-26 26a15 15 0 0 1-22-22l18-18a15 15 0 0 1 22 0M8-8 26-26a15 15 0 0 1 22 22L30 14a15 15 0 0 1-22 0M-13 13 13-13", "none", net(m, 8));
const moc = () => p("M0-78v82a26 26 0 0 0 52 0v-14l-13 13", "none", 'stroke-width="7"') + c(0, -84, 7, W);
const kinhlup = (r = 34, trong = "", f = W) => p(`M${r * .74} ${r * .74}l28 28`, "none", 'stroke-width="12"') + c(0, 0, r, f) + trong;
const chuot = (s = 1) => p("M0 0v44l11-10 8 18 11-5-8-17h15z", W);
const sai = (r = 24) => c(0, 0, r, R) + p(`M${-r * .36} ${-r * .36} ${r * .36} ${r * .36}M${r * .36} ${-r * .36} ${-r * .36} ${r * .36}`, "none", net(W, 7));
const dung = (r = 24) => c(0, 0, r, B) + p(`M${-r * .42} ${r * .04} ${-r * .1} ${r * .36} ${r * .44} ${-r * .3}`, "none", net(W, 7));
const cam = (r = 60) => c(0, 0, r, "none", net(R, 11)) + p(`M${-r * .7} ${-r * .7} ${r * .7} ${r * .7}`, "none", net(R, 11));
const mui = (dai = 50, m = O) => p(`M${-dai / 2} 0H${dai / 2}M${dai / 2 - 13}-13 ${dai / 2} 0 ${dai / 2 - 13} 13`, "none", net(m, 6));
const trang = () => p("M12-34a36 36 0 1 0 24 50 30 30 0 0 1-24-50z", S);
const nha = (w = 200, h = 150, trong = "") => p(`M${-w / 2} ${-h / 2 + 46}V${h / 2}H${w / 2}V${-h / 2 + 46}`, W) + p(`M${-w / 2 - 20} ${-h / 2 + 50} 0 ${-h / 2 - 14} ${w / 2 + 20} ${-h / 2 + 50}z`, B) + trong;
const cau = (r = 52) => c(0, 0, r, S) + p(`M${-r} 0H${r}M0 ${-r}V${r}M0 ${-r}a${r * .5} ${r} 0 0 0 0 ${2 * r}M0 ${-r}a${r * .5} ${r} 0 0 1 0 ${2 * r}M${-r * .86} ${-r * .5}H${r * .86}M${-r * .86} ${r * .5}H${r * .86}`);
const qua = (trong = "") => o(-46, -14, 92, 66, 8, S) + o(-8, -14, 16, 66, 0, B) + o(-54, -34, 108, 24, 7, S) + o(-8, -34, 16, 24, 0, B) + p("M0-36c-10-24-42-28-42-10 0 11 24 12 42 10zm0 0c10-24 42-28 42-10 0 11-24 12-42 10z", B) + trong;
const phongthu = () => o(-46, -32, 92, 64, 8, W) + p("M-44-26 0 8 44-26");

/* phần mềm độc hại, luôn màu đỏ */
const mattuc = (r, y = 0) => c(-r * .34, y, r * .15, W, khong) + c(r * .34, y, r * .15, W, khong) + p(`M${-r * .6} ${y - r * .42}l${r * .4} ${r * .2}M${r * .6} ${y - r * .42}l${-r * .4} ${r * .2}M${-r * .3} ${y + r * .5}q${r * .3} ${-r * .3} ${r * .6} 0`, "none", net(W, Math.max(3.5, r * .13)));
const virut = (r = 30) => [...Array(8)].map((_, i) => `<g transform="rotate(${i * 45 + 22})"><path d="M0 ${-r}v${-r * .34}"/><circle cx="0" cy="${-r * 1.4}" r="${r * .13}" fill="${O}" stroke="none"/></g>`).join("") + c(0, 0, r, R) + mattuc(r, -r * .05);
const sau = (k = 1) => `<g>${[[-58, 6, 14], [-38, -6, 16], [-14, 5, 18], [14, -4, 22]].map(([x, y, r]) => c(x * k, y * k, r * k, R)).join("")}<path d="M${8 * k} ${-24 * k}l${-6 * k} ${-14 * k}M${22 * k} ${-24 * k}l${8 * k} ${-13 * k}"/>${`<g transform="translate(${16 * k} ${-5 * k})">${mattuc(20 * k)}</g>`}</g>`;
const ngua = (cua = 1) => c(-52, 82, 15, W) + c(52, 82, 15, W) + c(-52, 82, 3, O, khong) + c(52, 82, 3, O, khong) + p("M-82 74H82", "none", 'stroke-width="9"') // ngựa gỗ thành Troy
  + p("M-50 70V10M50 70V10M-28 70V14M28 70V14", "none", 'stroke-width="13"') + p("M8-30 32-98", "none", net(O, 26)) + p("M8-30 32-98", "none", net(B, 16)) + p("M-70-22q0-14 14-14h72L40-92q4-10 16-8l38 12q9 3 6 12l-4 12q-3 8-12 6l-18-4-2 82q0 12-14 12H-52q-18 0-18-18z", S) + p("M-70-18q-18 6-16 44", "none", 'stroke-width="9"') + p("M52-100l4-17 11 14", S) + c(68, -84, 4, O, khong)
  + p("M-70-2H28M-70 14H28", "none", net(M, 3)) + (cua ? o(-36, -24, 44, 40, 5, O) + c(-23, -6, 7, R, khong) + c(-5, -6, 7, R, khong) + c(-22, -6, 2.6, W, khong) + c(-4, -6, 2.6, W, khong) : "");
const ganhten = (r = 34) => p(`M${-r} ${r * 1.5}c0 ${-r * .9} ${r * .4} ${-r * 1.1} ${r} ${-r * 1.1}s${r} ${r * .2} ${r} ${r * 1.1}z`, O) + p(`M${-r * .72} ${r * .1}C${-r * .9} ${-r * 1.3} ${r * .9} ${-r * 1.3} ${r * .72} ${r * .1}Q0 ${r * 1.1} ${-r * .72} ${r * .1}z`, O) + o(-r * .5, -r * .32, r, r * .34, r * .16, W, khong) + c(-r * .2, -r * .15, r * .09, R, khong) + c(r * .22, -r * .15, r * .09, R, khong);

/* đồ vật trong đời sống, mỗi thứ cao chừng 100 */
const nhietke = (muc = 40) => o(-13, -56, 26, 84, 13, W) + c(0, 36, 22, R) + p(`M0 30V${20 - muc}`, "none", net(R, 9)) + p("M20-40h12M20-24h8M20-8h12");
const giot = (f = B) => p("M0-44c20 28 32 42 32 58a32 32 0 0 1-64 0c0-16 12-30 32-58z", f) + p("M-16 18a16 16 0 0 0 12 14", "none", net(W, 5));
const cay = () => p("M-30 20h60l-7 34h-46z", B) + p("M0 20V-14") + p("M0-8C-4-34-30-42-44-38c0 22 20 34 44 30z", S) + p("M0-16C2-46 26-56 42-52c2 24-16 40-42 36z", S);
const cayto = () => p("M-7 54V0h14v54z", S) + c(0, -24, 36, B) + p("M-14-24 0-10l16-18M0-10V6", "none", net(W, 5));
const maymua = () => g(0, -14, may(100)) + p("M-26 26l-8 20M0 26l-8 20M26 26l-8 20", "none", net(B, 7));
const nang = (r = 24) => c(0, 0, r, "#ffd257") + p([...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `M${(Math.cos(a) * r * 1.5).toFixed(1)} ${(Math.sin(a) * r * 1.5).toFixed(1)}L${(Math.cos(a) * r * 2).toFixed(1)} ${(Math.sin(a) * r * 2).toFixed(1)}`; }).join(""));
const odu = () => p("M-56 4a56 56 0 0 1 112 0c-12-10-26-10-37 0-11-10-27-10-38 0-11-10-25-10-37 0z", B) + p("M0 0v42a12 12 0 0 1-24 0M0-52v-8");
const den = (sang = 1) => p("M-20 22c0-14-18-24-18-46a38 38 0 0 1 76 0c0 22-18 32-18 46z", sang ? "#ffd257" : W) + p("M-14 34h28M-9 46h18") + p("M-10-16l10 12 10-12M0-4v24", "none", net(sang ? O : M, 4)) + (sang ? p("M-56-26h-14M56-26h14M-42-62l-9-9M42-62l9-9M0-76v-12", "none", net(O, 5)) : "");
const congtac = (bat = 1, w = 84) => o(-w / 2, -w / 4, w, w / 2, w / 4, bat ? B : W) + c((bat ? 1 : -1) * w / 4, 0, w / 4 - 7, bat ? W : M, bat ? khong : khong);
const xu = (t = "₫", r = 30, f = "#ffd257") => c(0, 0, r, f) + chu(0, r * .36, t, r * (String(t).length > 1 ? .9 : 1.1));
const the = (t, w = 64, h = 60, f = W, m = O, sz = 34) => o(-w / 2, -h / 2, w, h, 9, f) + chu(0, sz * .36, t, sz, m); // ô có chữ
const hop = (t = "", ten = "", f = S) => o(-44, -26, 88, 62, 5, f) + p("M-44-26l-16-20h36l12 20M44-26l16-20H24L12-26", W) + (t !== "" ? chu(0, 16, t, 30) : "") + (ten ? o(-34, 44, 68, 28, 6, B) + chu(0, 65, ten, 20, W) : "");
const thung = (f = S) => o(-42, -36, 84, 72, 5, f) + p("M-42-12h84M-10-36v36h20v-36");
const xeday = (trong = "") => p("M-62-40h18l14 58h64l14-42h-86", "none") + trong + c(-22, 36, 9, W) + c(24, 36, 9, W);
const hoadon = () => p("M-32-50h64v98l-11-9-11 9-10-9-11 9-10-9-11 9z", W) + dong(-20, -32, [40, 28, 40], M, 16, 5) + p("M-20 22h40", "none", net(B, 7));
const mavach = (w = 88, h = 56) => o(-w / 2, -h / 2, w, h, 6, W) + p([8, 16, 26, 32, 42, 50, 56, 66, 74].map(x => `M${-w / 2 + x + 3} ${-h / 2 + 10}V${h / 2 - 10}`).join(""), "none", 'stroke-width="4"');
const dongho = (trong = p("M-20 0h9l6-13 9 24 6-11h10", "none", net(R, 5))) => o(-17, -62, 34, 30, 6, B) + o(-17, 32, 34, 30, 6, B) + o(-34, -38, 68, 76, 18, W) + trong;
const robot = (f = S) => p("M0-52v-14") + c(0, -70, 6, R) + o(-36, -52, 72, 50, 13, f) + c(-14, -28, 7, O, khong) + c(14, -28, 7, O, khong) + p("M-12-12h24") + o(-28, 4, 56, 48, 9, W) + p("M-28 16h-16v20M28 16h16v20M-13 52v12M13 52v12") + c(0, 26, 8, B);
const tim = (f = R) => p("M0 36C-60-4-34-44 0-16 34-44 60-4 0 36z", f);
const nhamay = () => p("M-56 46V-6l34-22v22l34-22v22h10l6-44h20l8 96z", S) + p("M-40 18h16M-8 18h16M24 18h16", "none", net(B, 9)) + p("M42-62c8-12 20-4 28-14", "none", net(M, 6));
const mayhoinuoc = () => o(-50, -16, 76, 42, 20, S) + o(-38, -46, 18, 32, 3, B) + p("M-29-54c8-10 18-4 26-12", "none", net(M, 6)) + c(30, 20, 28, W) + c(30, 20, 5, O, khong) + p("M30-8V48M2 20H58M-10 6h24") + p("M-60 50H66");
const xehoi = (f = B) => p("M-62 18V0q0-8 10-9l16-3 14-18q3-5 9-5h24q6 0 10 5l12 17 16 3q9 1 9 10v18z", f) + p("M-28-12l9-13h16v13zM6-12v-13h16l10 13z", W) + c(-32, 20, 12, W) + c(32, 20, 12, W);
const xebuyt = (f = B) => o(-62, -36, 124, 58, 10, f) + [-48, -18, 12].map(x => o(x, -26, 22, 20, 4, W)).join("") + o(40, -26, 14, 40, 4, W) + c(-34, 24, 11, W) + c(30, 24, 11, W);
const camera = () => p("M-46-30h26l8-12h24l8 12h26a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8h-92a8 8 0 0 1-8-8v-52a8 8 0 0 1 8-8z", W) + c(0, 4, 24, S) + c(0, 4, 11, B) + c(38, -16, 4, R, khong);
const camanninh = () => p("M-46-22 34-42l12 36-80 22z", W) + c(34, -22, 9, B) + p("M-20 12v24h-24M-44 22v28", "none") + c(-30, -6, 4, R, khong);
const micro = () => o(-17, -52, 34, 60, 17, B) + p("M-30-12v8a30 30 0 0 0 60 0v-8M0 26v20M-18 46h36") + p("M-8-34h16M-8-20h16", "none", net(W, 4));
const loa = (tat = 0) => p("M-44-14h20l26-24v76l-26-24h-20z", B) + (tat ? p("M18-14 44 12M44-14 18 12", "none", net(R, 7)) : p("M16-16a24 24 0 0 1 0 32M30-30a44 44 0 0 1 0 60"));
const songam = (w = 200, a = 34, n = 3, m = B) => { let d = `M${-w / 2} 0`; const b = w / n / 2; for (let i = 0; i < n * 2; i++) d += `q${b / 2} ${(i % 2 ? 2 : -2) * a} ${b} 0`; return p(d, "none", net(m, 6)); };
const butchi = (f = B) => g(0, 0, p("M-10-52h20v78L0 48l-10-22z", f) + p("M-10-38h20M-10 26h20", "none") + p("M-10 26 0 48l10-22z", W), 1, 0);
const co = (f = B) => p("M-24 56V-52") + p("M-24-50h54l-14 20 14 20h-54z", f);
const cup = () => p("M-28-46h56v26a28 28 0 0 1-56 0z", "#ffd257") + p("M-28-38h-16c0 22 8 28 20 28M28-38h16c0 22-8 28-20 28M0 8v22M-22 46h44M-14 30h28v16h-28z");
const sach = (f = B, t = "") => p("M-42-44a10 10 0 0 1 10-10h74v84h-74a10 10 0 0 0-10 10z", f) + p("M-42 40a10 10 0 0 0 10 10h74V30h-74a10 10 0 0 0-10 10z", W) + (t ? chu(4, 0, t, 28, f === B ? W : O) : p("M-18-30h42M-18-14h26", "none", net(f === B ? W : O, 5)));
const sachmo = (tr = dong(-54, -20, [40, 40, 28], M, 16, 5), ph = dong(14, -20, [40, 40, 28], M, 16, 5)) => p("M0 40C-20 26-50 26-70 32v-70c20-6 50-6 70 8 20-14 50-14 70-8v70c-20-6-50-6-70 8z", W) + p("M0-30v70") + tr + ph;
const mutn = () => p("M-62-10 0-38l62 28L0 18z", B) + p("M-34 4v26c16 16 52 16 68 0V4M62-10v34") + c(62, 30, 5, R);
const can = (l = 0) => p(`M0-50v98M-28 50h56M-50 ${-34 + l}L50 ${-34 - l}`) + p(`M-68 ${2 + l}a18 14 0 0 0 36 0zM32 ${2 - l}a18 14 0 0 0 36 0z`, S) + p(`M-50 ${-34 + l} -68 ${2 + l}M-50 ${-34 + l} -32 ${2 + l}M50 ${-34 - l} 32 ${2 - l}M50 ${-34 - l} 68 ${2 - l}`, "none", 'stroke-width="3.500"') + c(0, -52, 6, B);
const bua = () => g(0, -10, o(-34, -20, 68, 40, 6, B) + o(-42, -26, 14, 52, 4, S) + o(28, -26, 14, 52, 4, S) + p("M0 20v56", "none", 'stroke-width="11"'), 1, 40) + p("M-52 56H20", "none", 'stroke-width="9"');
const banquyen = (r = 44, f = W) => c(0, 0, r, f) + p(`M${r * .36} ${-r * .3}a${r * .47} ${r * .47} 0 1 0 0 ${r * .6}`, "none", net(f === W ? B : W, r * .17));
const sao = (r = 44, f = "#ffd257") => p("M" + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .44 : r; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join("L") + "z", f);
const cotdo = (a = [30, 54, 78], f = [S, B, S]) => p("M-56 44H56") + a.map((h, i) => o(-46 + i * 34, 44 - h, 24, h, 3, f[i % f.length])).join("");
const bangrang = (r = 40, f = B, l = 8) => p([...Array(l)].map((_, i) => { const a = i * 2 * Math.PI / l, w = Math.PI / l * .52, q = (t, k) => `${(Math.cos(t) * r * k).toFixed(1)} ${(Math.sin(t) * r * k).toFixed(1)}`; return `${i ? "L" : "M"}${q(a - w * 1.3, .8)}L${q(a - w, 1.08)}L${q(a + w, 1.08)}L${q(a + w * 1.3, .8)}`; }).join("") + "z", f) + c(0, 0, r * .34, W);
const cuaso = (w = 170, h = 116, trong = "", f = W) => o(-w / 2, -h / 2, w, h, 11, f) + p(`M${-w / 2} ${-h / 2 + 24}h${w}`) + [0, 1, 2].map(i => c(-w / 2 + 16 + i * 15, -h / 2 + 12, 3.5, i ? M : R, khong)).join("") + trong; // cửa sổ phần mềm
const ma = (ds, x = 0, y = 0, sz = 19, m = O) => ds.map((t, i) => `<text x="${x}" y="${y + i * sz * 1.45}" font-size="${sz}" fill="${m}" stroke="none" font-weight="700" font-family="JetBrains Mono,Be Vietnam Pro" xml:space="preserve">${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`).join(""); // dòng mã thật
const lap2 = (r = 46, m = B) => p(`M${-r} ${r * .2}A${r} ${r} 0 0 1 ${r * .7} ${-r * .72}M${r} ${-r * .2}A${r} ${r} 0 0 1 ${-r * .7} ${r * .72}`, "none", net(m, 9)) + p(`M${r * .74} ${-r * 1.14}v${r * .46}h${-r * .46}M${-r * .74} ${r * 1.14}v${-r * .46}h${r * .46}`, "none", net(m, 9)); // hai mũi tên vòng
const re = (m = B) => p("M0 56V14L-38-24M0 14 38-24M-38 2v-26h26M38 2v-26H12", "none", net(m, 9)); // ngã rẽ
const ongmay = (t = "f", v = "", k = "") => p("M-26-58h52l-12 22h-28z", S) + o(-50, -36, 100, 66, 10, B) + chu(0, 8, t, 30, W) + p("M50-6h22v26h-22", S) + (v ? chu(0, -70, v, 24) : "") + (k ? chu(94, 18, k, 24) : ""); // máy: bỏ vào, cho ra
const oDay = (ds, w = 46, f = W, so = 0, cham = -1) => ds.map((t, i) => { const x = (i - ds.length / 2 + .5) * (w + 3); return o(x - w / 2, -w / 2, w, w, 5, i === cham ? B : f) + chu(x, w * .16, t, w * (String(t).length > 2 ? .36 : .48), i === cham ? W : O) + (so === null ? "" : chu(x, w * .92, i + so, w * .34, M)); }).join(""); // dãy ô có chỉ số
const tau = (ds = ["", ""], f = S) => ds.map((t, i) => { const x = -((ds.length - 1) / 2 - i) * 62 + 26; return o(x - 26, -20, 52, 38, 5, f) + chu(x, 8, t, 20) + c(x - 13, 24, 7, W) + c(x + 13, 24, 7, W) + p(`M${x - 31} 10h5`); }).join("") + (x => p(`M${x - 26} 18v-52h22v18h28v34z`, B) + o(x - 20, -26, 11, 13, 2, W) + p(`M${x + 12}-16v-14`) + c(x - 13, 24, 8, W) + c(x + 13, 24, 8, W))(-(ds.length + 1) / 2 * 62 + 26);
const conran = () => p("M-30-46h34a16 16 0 0 1 16 16v14a16 16 0 0 1-16 16h-18a16 16 0 0 0-16 16v10a14 14 0 0 1-14-14V-16a14 14 0 0 1 14-14h22", B) + p("M30 50H-4a16 16 0 0 1-16-16V20A16 16 0 0 1-4 4h18a16 16 0 0 0 16-16v-10a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14H8", "#ffd257") + c(-18, -34, 4, W, khong) + c(18, 38, 4, O, khong);
const bocanh = () => c(0, 8, 28, R) + p("M0-20V36M-18-12-30-28M18-12l12-16M-28 8h-20M28 8h20M-22 28l-16 14M22 28l16 14") + c(0, -24, 13, O); // con bọ lỗi
const chip = (t = "") => p([-24, 0, 24].map(x => `M${x}-52v14M${x} 38v14M-52 ${x}h14M38 ${x}h14`).join("")) + o(-38, -38, 76, 76, 9, B) + o(-20, -20, 40, 40, 5, W) + (t ? chu(0, 6, t, t.length > 2 ? 16 : 20) : "");
const thenho = () => p("M-34-46h46l22 22v70h-68z", B) + p("M-20-34v16M-6-34v16M8-32v14", "none", net(W, 5)) + o(-22, 4, 44, 30, 4, W);
const bando = () => p("M-56-34l36-12 40 12 36-12v72l-36 12-40-12-36 12z", W) + p("M-20-46v72M20-34v72", "none", net(M, 4)) + p("M0-34a18 18 0 0 1 18 18c0 14-18 32-18 32s-18-18-18-32a18 18 0 0 1 18-18z", R) + c(0, -16, 6, W, khong);
const meo = () => p("M-36 40V-24l-2-28 24 14h28l24-14-2 28v44a20 20 0 0 1-20 20z", S) + c(-14, -14, 4, O, khong) + c(14, -14, 4, O, khong) + p("M-5 0h10l-5 6zM0 6c0 8-10 8-12 4M0 6c0 8 10 8 12 4M-40 0h-16M40 0h16", O);
const cho = () => p("M-30-36h60v52a22 22 0 0 1-22 22H-8a22 22 0 0 1-22-22z", W) + p("M-30-38c-22-4-30 12-26 42 14 4 24-6 26-20zM30-38c22-4 30 12 26 42-14 4-24-6-26-20z", O) + c(-12, -10, 4, O, khong) + c(12, -10, 4, O, khong) + p("M-8 6h16l-8 9z", O) + p("M0 15v8M0 23c-4 5-10 4-12 0M0 23c4 5 10 4 12 0");
const taygame = () => p("M-40-22h80a22 22 0 0 1 22 22c0 24-4 38-18 38-12 0-14-16-24-16h-40c-10 0-12 16-24 16-14 0-18-14-18-38a22 22 0 0 1 22-22z", B) + p("M-34-10v20M-44 0h20", "none", net(W, 6)) + c(28, -6, 5, W, khong) + c(42, 4, 5, W, khong);
const lich = (t = "15") => o(-42, -38, 84, 82, 9, W) + p("M-42-14h84V-30a9 9 0 0 0-9-9h-66a9 9 0 0 0-9 9z", B) + p("M-22-48v18M22-48v18") + chu(0, 28, t, 32);
const anh = (w = 110, h = 82, f = S) => o(-w / 2, -h / 2, w, h, 8, W) + o(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 4, f) + c(w * .2, -h * .16, h * .1, "#ffd257") + p(`M${-w / 2 + 10} ${h / 2 - 12}L${-w * .14} ${-h * .1} ${w * .08} ${h * .16} ${w * .2} ${h * .04} ${w / 2 - 10} ${h / 2 - 12}z`, B); // bức ảnh phong cảnh
const phimanh = () => o(-52, -36, 104, 72, 9, W) + p("M-12-16 18 0-12 16z", B) + p("M-52-20h-0M-40-36v72M40-36v72") + [-26, -8, 10, 26].map(y => o(-49, y - 3, 6, 6, 1, O, khong) + o(43, y - 3, 6, 6, 1, O, khong)).join("");
const nhac = (f = B) => p("M-16 34V-34l48-12v68", "none", 'stroke-width="7"') + p("M-16-18 32-30") + `<ellipse cx="-28" cy="36" rx="15" ry="11" fill="${f}"/><ellipse cx="20" cy="24" rx="15" ry="11" fill="${f}"/>`;
const chumau = (m = ["#e0533d", "#4caf6a", "#1b4f9c"]) => m.map((f, i) => c([0, -22, 22][i], [-20, 18, 18][i], 32, f, 'fill-opacity=".85"')).join(""); // ba màu chồng nhau
const diemanh = (ds, k = 14, mau = { 1: O, 2: B, 3: R, 4: "#ffd257", 5: S }) => { const h = ds.length, w = ds[0].length; return ds.map((r, y) => [...r].map((v, x) => `<rect x="${(x - w / 2) * k}" y="${(y - h / 2) * k}" width="${k}" height="${k}" fill="${mau[v] || W}" stroke="${M}" stroke-width="1.500"/>`).join("")).join("") + `<rect x="${-w / 2 * k}" y="${-h / 2 * k}" width="${w * k}" height="${h * k}" fill="none"/>`; }; // lưới điểm ảnh
const nut = (x, y, m = B) => o(x - 7, y - 7, 14, 14, 2, W, net(m, 4)); // điểm neo của đường cong
const vali = () => o(-48, -26, 96, 66, 9, B) + p("M-16-26v-14h32v14M-48 4h96") + o(-9, -4, 18, 16, 3, W);

const quat = () => p("M0 14v38M-26 54h52") + c(0, -16, 38, W) + [0, 120, 240].map(a => `<path d="M0-16c-6-14 0-30 12-32 10 6 4 24-12 32z" transform="rotate(${a} 0 -16)" fill="${B}"/>`).join("") + c(0, -16, 6, W);
const mayin = () => o(-34, -50, 68, 34, 4, W) + o(-54, -20, 108, 46, 9, S) + o(-34, 8, 68, 42, 3, W) + dong(-22, 22, [44, 30], M, 14, 5) + c(38, -6, 4, B, khong);
const sosanh = (a, b, ma = S, mb = B, w = 200) => o(-w / 2, -44, a * w, 34, 6, ma) + o(-w / 2, 10, b * w, 34, 6, mb); // hai thanh ngang dài ngắn
const cong = (t, f = W) => o(-34, -24, 68, 48, 10, f) + chu(0, 9, t, 24, f === B ? W : O); // hộp phép tính

/* người theo vai; mat: nét mặt, lat: quay sang trái */
const VAI = {
  nam: ["Hoodie", "ShortFive", "Smile", S], nam2: ["Tee", "Pomp", "Smile", B], nam3: ["StripedTee", "ShortTwo", "Smile", S], nam4: ["ButtonShirt", "ShortFour", "Smile", W], nam5: ["Hoodie", "ShortThree", "Smile", B],
  nu: ["ButtonShirt", "MediumBangs", "Smile", W], nu2: ["Explaining", "BunTwo", "Smile", S], nu3: ["Hoodie", "LongBangs", "Smile", B], nu4: ["PoloSweater", "MediumTwo", "Smile", S], nu5: ["Tee", "Bangs", "Smile", S], nu6: ["SweaterDots", "MediumThree", "Smile", S],
  mayNam: ["Computer", "ShortTwo", "Smile", B], mayNu: ["Computer", "MediumBangs", "Smile", B], mayNam2: ["Computer", "Pomp", "Smile", S], mayNu2: ["Computer", "LongHair", "Smile", S], dtNu: ["Paper", "LongHair", "Smile", S], dtNam: ["Paper", "ShortFive", "Smile", S], gio: ["PointingUp", "ShortFive", "SmileTeeth", S], gioNu: ["PointingUp", "MediumBangs", "SmileTeeth", S],
  co: ["PolkadotJacket", "Bun", "Smile", W, S, "Glasses"], co2: ["ShirtCoat", "Bun", "Smile", B, S, "Glasses"], thay: ["BlazerBlackTee", "ShortFour", "Smile", S, S, "GlassesTwo"], ong: ["ButtonPocketShirt", "GrayShort", "Old", B],
  nhun: ["Whatever", "MediumTwo", "Concerned", S], nhunNam: ["Whatever", "ShortFive", "Concerned", S], khoanh: ["TeeArmsCrossed", "ShortOne", "Suspicious", S], choi: ["Gaming", "ShortFive", "BigSmile", B], uong: ["Coffee", "ShortFour", "Calm", S], xau: ["Turtleneck", "HatHip", "Cheeky", O, S, "Sunglasses"]
};
const ng = (vai, x, y, cao, mat, lat) => { const v = [...VAI[vai]]; if (mat) v[2] = mat; return nguoi(x, y, cao, v, lat); };

/* các kiểu tranh hay dùng */
const K = t => [320, 240, t], L = t => [640, 520, t]; // thẻ nhỏ, tranh lớn
const mot = (a, s = 1.5, them = "", dy = 0) => K(g(160, 120 + dy, a, s) + them); // một vật ở giữa
const goc = d => g(268, 54, { x: sai(30), v: dung(30), c: canh(), "?": c(0, 0, 30, W) + chu(0, 14, "?", 40, B) }[d]); // dấu ở góc trên phải
const hai = (a, b, giua = "", s = 1) => K(g(84, 120, a, s) + g(236, 120, b, s) + (giua === ">" ? g(160, 120, mui(40)) : giua ? chu(160, 134, giua, 42, B) : ""));
const ba = (a, b, d, giua = "") => K([a, b, d].map((x, i) => g(58 + i * 102, 120, x, .72)).join("") + (giua ? chu(109, 132, giua, 32, B) + chu(211, 132, giua, 32, B) : ""));
const nghi = (vai, vat, s = 1, mat, lat) => K(ng(vai, 98, 244, 192, mat, lat) + g(230, 104, vat, s)); // một người và một vật
const noi = (vai, loi, mat, m = O, sz = 24) => { const ds = [].concat(loi), w = Math.max(...ds.map(t => t.length)) * sz * .6 + 30; return K(ng(vai, 100, 244, 178, mat) + g(Math.min(312 - w / 2, 222), 66, bong(w, ds.length * sz * 1.3 + 20, "t", W, ds.map((t, i) => chu(0, (i - (ds.length - 1) / 2) * sz * 1.3 + sz * .36, t, sz, m)).join("")))); }; // một người nói
const bia = (vai, to, s = 1.8, a = "", b = "", d = "", e = "") => L(g(462, 186, to, s) + g(108, 124, a, 1.15) + g(238, 74, b, .8, -8) + g(566, 412, d, 1.05) + g(104, 300, e, .9) + ng(vai, 286, 524, 384)); // tranh bìa
const canhto = (vai, to, s = 2, mat, them = "", x = 440, y = 250) => L(g(x, y, to, s) + them + ng(vai, 150, 524, 348, mat)); // khởi động, vận dụng: người bên trái, vật lớn bên phải
const loi = (x, y, ds, sz = 30, duoi = "t", m = O) => { ds = [].concat(ds); const w = Math.max(...ds.map(t => t.length)) * sz * .58 + 36; return g(x, y, bong(w, ds.length * sz * 1.3 + 24, duoi, W, ds.map((t, i) => chu(0, (i - (ds.length - 1) / 2) * sz * 1.3 + sz * .36, t, sz, m)).join(""))); }; // bóng thoại có chữ

/* tranh cho các bài lập trình */
const cs = (ds, sz = 24, w = 270, h = 170, m = O) => K(g(160, 120, cuaso(w, h, ma(ds, -w / 2 + 20, -(ds.length - 1) * sz * .725 + 12 + sz * .36, sz, m)))); // cửa sổ có mã
const bang = (t, sz = 46, m = O) => K(g(160, 120, o(-140, -60, 280, 120, 14, W) + chu(0, sz * .36, t, sz, m))); // bảng trắng một dòng
const bang2 = (a, b, sz = 42, m1 = O, m2 = B) => K(g(160, 120, o(-140, -84, 280, 168, 14, W) + chu(0, -18, a, sz, m1) + chu(0, 48, b, sz, m2)));
const inra = (t, sz = 30) => K(g(160, 108, man(230, 144, chu(0, sz * .36, t, sz, B)))); // màn hình in ra chữ
const bien = (v, ten, k = 1.6, f = S) => K(g(160, 108, hop(v, ten, f), k)); // chiếc hộp có tên
const phimE = (t, w = 84, f = W) => o(-w / 2, -28, w, 56, 11, f) + chu(0, 9, t, 24, f === B ? W : O);
const may4 = (t, a, b) => K(g(150, 128, ongmay(t), 1.25) + chu(150, 40, a, 32) + chu(278, 146, b, 32, B));
const hoima = (ds, sz = 50, duoi = "= ?") => { ds = [].concat(ds); const h = ds.length * sz * 1.45 + 60, y = duoi ? 190 : 260; return L(o(40, y - h / 2, 560, h, 20, W) + ma(ds, 74, y - (ds.length - 1) * sz * .725 + sz * .36, sz) + (duoi ? chu(320, 440, duoi, 86, B) : "")); }; // tranh lớn: vài dòng mã và dấu hỏi

/* tranh: khung nền xanh nhạt bo góc, mọi thứ nằm trong khung */
const tranh = (w, h, trong, nen = N) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="${O}" stroke-width="${NET}" stroke-linecap="round" stroke-linejoin="round" font-family="Be Vietnam Pro" style="font-variant-ligatures:none"><defs><clipPath id="k"><rect width="${w}" height="${h}" rx="20"/></clipPath></defs><g clip-path="url(#k)"><rect width="${w}" height="${h}" fill="${nen}" stroke="none"/>${trong}</g></svg>`;
module.exports = { O, B, S, N, W, R, M, g, o, c, p, khong, net, chu, dong, nguoi, man, lap, dt, may, chuyen, song, cot, usb, odia, dia, phim, tep, bong, khoa, chiakhoa, khien, canh, gio, mat, xich, moc, kinhlup, chuot, sai, dung, cam, mui, trang, nha, cau, qua, phongthu, mattuc, virut, sau, ngua, ganhten, nhietke, giot, cay, cayto, maymua, nang, odu, den, congtac, xu, the, hop, thung, xeday, hoadon, mavach, dongho, robot, tim, nhamay, mayhoinuoc, xehoi, xebuyt, camera, camanninh, micro, loa, songam, butchi, co, cup, sach, sachmo, mutn, can, bua, banquyen, sao, cotdo, bangrang, cuaso, ma, lap2, re, ongmay, oDay, tau, conran, bocanh, chip, thenho, bando, meo, cho, taygame, lich, anh, phimanh, nhac, chumau, diemanh, nut, vali, quat, mayin, sosanh, cong, VAI, ng, K, L, mot, goc, hai, ba, nghi, noi, bia, canhto, loi, cs, bang, bang2, inra, bien, phimE, may4, hoima, tranh };
