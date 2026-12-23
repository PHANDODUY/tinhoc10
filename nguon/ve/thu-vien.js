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
const chu = (x, y, t, sz = 20, f = O, k = "") => `<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" stroke="none" text-anchor="middle" font-weight="700" ${k}>${t}</text>`;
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

/* tranh: khung nền xanh nhạt bo góc, mọi thứ nằm trong khung */
const tranh = (w, h, trong, nen = N) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="${O}" stroke-width="${NET}" stroke-linecap="round" stroke-linejoin="round" font-family="Be Vietnam Pro"><defs><clipPath id="k"><rect width="${w}" height="${h}" rx="20"/></clipPath></defs><g clip-path="url(#k)"><rect width="${w}" height="${h}" fill="${nen}" stroke="none"/>${trong}</g></svg>`;
module.exports = { O, B, S, N, W, R, M, g, o, c, p, khong, net, chu, dong, nguoi, man, lap, dt, may, chuyen, song, cot, usb, odia, dia, phim, tep, bong, khoa, chiakhoa, khien, canh, gio, mat, xich, moc, kinhlup, chuot, sai, dung, cam, mui, trang, nha, cau, qua, phongthu, mattuc, virut, sau, ngua, ganhten, tranh };
