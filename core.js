"use strict";
/* Đồ dùng chung cho cả trang: chọn phần tử, chữ, hình điểm ảnh, mép mảng màu, hộp thoại. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const clamp = (a, b, v) => Math.max(a, Math.min(b, v));
const uid = () => { const a = new Uint8Array(9); crypto.getRandomValues(a); return [...a].map(x => (x % 36).toString(36)).join(""); };
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
const cssv = (el, ...n) => { const g = getComputedStyle(el); return n.map(k => g.getPropertyValue(k).trim()); };
const copy = o => JSON.parse(JSON.stringify(o));
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const mini = { get(k, d) { try { return JSON.parse(localStorage.getItem("tin10-" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("tin10-" + k, JSON.stringify(v)); } catch {} } };
const { topics, lessons, icons, font } = DATA;
const PAL = [["xanh", "Xanh dương"], ["ngoc", "Ngọc"], ["hong", "Hồng"], ["cam", "Cam"], ["vang", "Vàng"], ["man", "Mận"], ["do", "Đỏ"]];

/* ---- Chữ ----
   Trong dữ liệu, chữ đậm nằm giữa hai kí tự riêng ON…OFF (vùng dùng riêng của Unicode, không trùng với ** trong Python). */
const ON = "\ue000", OFF = "\ue001";
const plain = v => String(v ?? "").replace(/[\ue000\ue001]/g, "");
const bare = s => plain(s).replace(/\u00a0/g, " ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); // để tìm kiếm không cần dấu
/* Khi hiển thị: giữ số đi liền đơn vị, không ngắt đôi từ ghép ở cuối dòng tiêu đề */
const nb = (() => {
  const end = "(?![\\p{L}\\d_])";
  const UNIT = new RegExp("(\\d) (?=(?:MB|KB|GB|TB|bit|byte|°C|km|nghìn|màu|mẫu|kí|giây|phút|mét|slide|từ|font|câu|tuổi|lần|\\d{3})" + end + ")", "gu");
  const SO = /(Nhiệm vụ|Chủ đề|Ví dụ|Bài|Bước|Câu|Lớp|Tiết|Phần|Nhóm|Hình|Bảng|Trang|Cách|Dòng|Cột|Hàng|Tuần|Chương|Mục|Năm) (?=\d)/giu;
  const CALL = /([\p{L}\d_])(\([^()]*\))/gu, TOAN = new RegExp("(^|[^\\p{L}\\d_])([\\p{L}\\d_]) ([−+×*/%-]) (?=[\\p{L}\\d_]" + end + ")", "gu");
  const G = "thông tin;xử lí;dữ liệu;máy tính;thiết bị;thông minh;tin học;xã hội;văn bản;nhị phân;thập phân;số nguyên;âm thanh;hình ảnh;thực hành;sử dụng;thông dụng;cuộc sống;hiện đại;an toàn;không gian;khai thác;tài nguyên;ứng xử;môi trường;nghĩa vụ;tôn trọng;bản quyền;phần mềm;thiết kế;đồ họa;đồ hoạ;bổ sung;đối tượng;làm việc;hoàn thiện;ngôn ngữ;lập trình;bậc cao;câu lệnh;rẽ nhánh;danh sách;kí tự;tham số;đối số;phạm vi;nhận biết;chương trình;kiểm thử;gỡ lỗi;đơn giản;ôn tập;phát triển;con người;vai trò;đạo đức;pháp luật;phân loại;dự đoán;tạo sinh;kiểm chứng;kết quả;hệ thống;sự cố;cấu tạo;đơn vị;lưu trữ;khác nhau;thế nào;vì sao;cách mạng;công nghiệp;trợ thủ;cá nhân;điều hành;di động;giao diện;nhiệm vụ;mật khẩu;đường dẫn;tài khoản;nguy cơ;độc hại;tự động;tin cậy;tìm kiếm;chính xác;tác giả;vi phạm;tác phẩm;bản vẽ;đầu tiên;công cụ;phép toán;hình khối;đường cong;nguyên tắc;bố cục;căn chỉnh;phân bố;sinh nhật;kiểm tra;quy tắc;hoán đổi;chuyển kiểu;điều kiện;kết hợp;phần tử;bàn phím;toán tử;thường dùng;thay đổi;so sánh;truy cập;giá trị;mặc định;toàn cục;cục bộ;từ khoá;thông báo;ngữ nghĩa;học sinh;tổng hợp;kiến thức;kĩ năng;quy trình;thành phần;ý tưởng;câu hỏi;trả lời;điểm ảnh;tốc độ;bảng mã;biểu diễn;kí hiệu;trí tuệ;nhân tạo;tên biến;trả về;chuẩn hoá;họ tên;đám mây;định dạng;màu tô;màu vẽ;màu sắc;chi tiết;huấn luyện;quyết định;trách nhiệm;kiểm soát;xác định;bài học;bài toán;số chẵn;số lẻ;năm nhuận;lần lượt;liên tiếp;chất lượng;học liệu;mô phỏng;sáng tạo;ở đâu;bao nhiêu;khi nào;làm sao;đúng cách;hôm nay;chế độ;dự án;quản lí;kiểm thử viên;lập trình viên;thay thế;cấu trúc;thống kê;đề bài;diễn ra;thùng rác;mổ xẻ;giai đoạn;làm ra;giao thông;hợp lệ;có thể;vấn đề;không làm;khởi động;hoạt động;ghi nhớ;về nhà;vận dụng;luyện tập".split(";").sort((a, b) => b.length - a.length).join("|");
  const PAIR = new RegExp("(" + G + ")" + end, "giu"), glue = m => m.replace(/ /g, "\u00a0");
  return (v, head) => { let s = String(v ?? "").replace(UNIT, "$1\u00a0").replace(SO, "$1\u00a0").replace(CALL, (m, a, b) => b.length < 15 ? a + glue(b) : m).replace(TOAN, "$1$2\u00a0$3\u00a0"); return head ? s.replace(PAIR, glue) : s; };
})();
const rich = (v, head) => esc(nb(v, head)).replace(/\ue000/g, "<b>").replace(/\ue001/g, "</b>").replace(/\n/g, "<br>");
/* Ngược lại: đọc phần tử đang được gõ chữ thành chuỗi */
function dom2txt(el) {
  let s = ""; const block = /^(DIV|P|LI|H[1-6])$/;
  const go = (n, b) => { for (const c of n.childNodes) {
    if (c.nodeType === 3) { if (c.data) s += b ? ON + c.data + OFF : c.data; }
    else if (c.nodeType === 1) { if (c.nodeName === "BR") { s += "\n"; continue; } if (block.test(c.nodeName) && s && !s.endsWith("\n")) s += "\n"; go(c, b || /^(B|STRONG)$/.test(c.nodeName) || +c.style.fontWeight >= 600 || c.style.fontWeight === "bold"); }
  } };
  go(el, false);
  return s.replace(/[\u00a0\t]/g, " ").replace(/[\u200b\ufeff\r]/g, "").replace(/\ue001(\n*)\ue000/g, "$1").replace(/\ue000\s*\ue001/g, "").replace(/\n+$/, "");
}

/* ---- Hình điểm ảnh ----
   "disk" là hình trong bộ, "star+star" ghép nhiều hình, "=if" là chữ, "#abc" là ảnh của người dùng.
   Kết quả: { w, h, on: [[cột, hàng, màu 1 hoặc 2], …] } */
const TEN_HINH = { disk: "đĩa mềm lưu trữ", chip: "chip vi xử lí cpu", globe: "địa cầu internet mạng", monitor: "màn hình máy tính", phone: "điện thoại", tablet: "máy tính bảng", watch: "đồng hồ đeo tay thông minh", cam: "máy ảnh camera", wifi: "wifi sóng không dây", cloud: "đám mây", server: "máy chủ", lock: "ổ khoá bảo mật", key: "chìa khoá", shield: "khiên bảo vệ an toàn", bug: "con bọ lỗi virus", warn: "cảnh báo nguy hiểm", mail: "thư email", chat: "trò chuyện tin nhắn", search: "kính lúp tìm kiếm", book: "sách", pen: "bút viết", palette: "bảng màu vẽ", image: "bức ảnh hình", note: "nốt nhạc âm thanh", mic: "micro thu âm", heart: "trái tim yêu thích", user: "người dùng", users: "nhóm nhiều người", star: "ngôi sao", check: "dấu đúng tích", cross: "dấu sai chéo", bulb: "bóng đèn ý tưởng", gear: "bánh răng cài đặt", clock: "đồng hồ thời gian", chart: "biểu đồ", cart: "giỏ hàng mua sắm", gov: "toà nhà cơ quan pháp luật", flask: "bình thí nghiệm khoa học", robot: "rô bốt ai", nodes: "mạng nơ ron nút kết nối", doc: "tài liệu văn bản", folder: "thư mục", usb: "usb", hand: "bàn tay chạm bấm", loop: "vòng lặp", branch: "rẽ nhánh", list: "danh sách", arrow: "mũi tên", in: "vào nhập", out: "ra xuất", scale: "cái cân công bằng", copyright: "bản quyền", battery: "pin", trash: "thùng rác xoá", scissors: "cái kéo cắt", layers: "lớp chồng", align: "căn chỉnh", grid: "lưới bảng", target: "mục tiêu đích", flag: "lá cờ", trophy: "cúp giải thưởng", play: "phát chạy", eye: "con mắt xem", factory: "nhà máy công nghiệp", bolt: "tia sét điện nhanh", snake: "con rắn python", code: "mã lệnh lập trình", leaf: "chiếc lá môi trường", drop: "giọt nước", car: "xe ô tô", rain: "mưa thời tiết", coin: "đồng tiền", bag: "túi cặp", house: "ngôi nhà", toggle: "công tắc", shapes: "hình khối", curve: "đường cong", info: "thông tin", keys: "bàn phím", horn: "loa thông báo", id: "thẻ căn cước", sad: "mặt buồn", smile: "mặt cười", hide: "ẩn che", glass: "kính cốc", rect: "hình chữ nhật", oval: "hình bầu dục elip", moon: "mặt trăng đêm", ask: "dấu hỏi câu hỏi", box: "hộp" };
// Bộ chữ 5×7 cho mọi kí tự gõ được (mỗi chữ 5 cột, bit thấp ở trên); chữ có dáng riêng thì lấy trong font
const CHU = "0000000000|00005f0000|0007000700|147f147f14|242a7f2a12|2313086462|3649562050|0008070300|001c224100|0041221c00|2a1c7f1c2a|08083e0808|0080703000|0808080808|0000606000|2010080402|3e5149453e|00427f4000|7249494946|2141494d33|1814127f10|2745454539|3c4a494931|4121110907|3649494936|464949291e|0000140000|0040340000|0008142241|1414141414|0041221408|0201590906|3e415d594e|7c1211127c|7f49494936|3e41414122|7f4141413e|7f49494941|7f09090901|3e41415173|7f0808087f|00417f4100|2040413f01|7f08142241|7f40404040|7f021c027f|7f0408107f|3e4141413e|7f09090906|3e4151215e|7f09192946|2649494932|03017f0103|3f4040403f|1f2040201f|3f4038403f|6314081463|0304780403|6159494d43|007f414141|0204081020|004141417f|0402010204|4040404040|0003070800|2054547840|7f28444438|3844444428|384444287f|3854545418|00087e0902|18a4a49c78|7f08040478|00447d4000|2040403d00|7f10284400|00417f4000|7c04780478|7c08040478|3844444438|fc18242418|18242418fc|7c08040408|4854545424|04043f4424|3c4040207c|1c2040201c|3c4030403c|4428102844|4c9090907c|4464544c44|0008364100|0000770000|0041360800|0201020402".split("|");
function glyph(ch) {
  if (font[ch]) return font[ch];
  const c = (ch === "Đ" ? "D" : ch.normalize("NFD")[0]).charCodeAt(0) - 32, b = (CHU[c] || CHU[31]).match(/../g).map(x => parseInt(x, 16)); if (ch === " ") return font[" "];
  let a = 0, z = 4; while (a < 4 && !b[a]) a++; while (z > a && !b[z]) z--;
  return Array.from({ length: b.some(x => x & 128) ? 8 : 7 }, (_, r) => b.slice(a, z + 1).map(x => x >> r & 1 ? "#" : ".").join(""));
}
const cacheP = new Map();
function pic(spec) {
  spec = spec && spec[0] !== "#" && spec !== "=" ? spec : "box"; let p = cacheP.get(spec); if (p) return p; const on = [];
  if (spec[0] !== "=") spec.split("+").forEach((n, i) => [...(icons[n] || icons.box)].forEach((c, k) => c !== "." && on.push([k % 12 + i * 14, k / 12 | 0, c === "#" ? 1 : 2])));
  else { // chữ cái màu chính, số và dấu màu phụ
    const L = /\p{L}/u, mix = L.test(spec) || spec === "=01"; let o = 0;
    for (const ch of [...spec.slice(1)].slice(0, 12)) {
      const g = glyph(ch), c = mix && !/[\p{L} ]/u.test(ch) && !(spec === "=01" && ch === "0") ? 2 : 1;
      g.forEach((r, y) => [...r].forEach((v, k) => { if (v === "#") for (let n = 0; n < 4; n++) on.push([(o + k) * 2 + n % 2, y * 2 + (n >> 1), c]); }));
      o += g[0].length + 1;
    }
  }
  if (!on.length) return pic("box");
  const xs = on.map(q => q[0]), ys = on.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  p = { w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1, on: on.map(q => [q[0] - x0, q[1] - y0, q[2]]) }; cacheP.set(spec, p); return p;
}
/* split: mỗi điểm một hình chữ nhật để từng điểm bật lên được; không split thì gộp thành hai đường cho nhẹ */
function picSvg(spec, { split = false, al = "xMidYMid", at = "" } = {}) {
  const p = pic(spec), w = Math.max(12, p.w), h = Math.max(12, p.h), a = (w - p.w) / 2, b = (h - p.h) / 2;
  const one = t => p.on.filter(q => q[2] === t).map(([x, y]) => `M${+(x + a + .05).toFixed(2)} ${+(y + b + .05).toFixed(2)}h.9v.9h-.9z`).join("");
  return `<svg class="px" viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="${al} meet" data-px="${esc(spec)}"${at}>` + (split ? p.on.map(([x, y, t]) => `<rect class="${t === 1 ? "a" : "b"}" x="${x + a + .05}" y="${y + b + .05}" width=".9" height=".9" style="--d:${(x + y) * 14 | 0}ms"/>`).join("") : `<path class="a" d="${one(1)}"/><path class="b" d="${one(2)}"/>`) + "</svg>";
}

/* ---- Mép mảng màu ----
   Slide có khổ 1280×720, chia lưới ô 20. Mảng màu nằm bên trái (l) hoặc bên trên (t), mép tan dần thành ô vuông.
   Trang soạn, hình nhỏ, lúc trình chiếu và tệp PowerPoint đều vẽ từ cùng phép tính này. */
const W = 1280, H = 720, S = 20, FR = { l: { b: 4.5, E: 380 }, t: { b: 2.5, E: 140 } };
const cell = (E, b, i, j) => clamp(0, 1, (E + (hash(i, j) * b - b / 3) * S - (i + .5) * S) / S + .5); // phần của ô (i tính theo hướng loang) được tô
function edgeRects(kind) { // các hình chữ nhật [x, y, w, h]
  const { b, E } = FR[kind], up = kind === "t", out = [], n0 = Math.max(0, Math.floor(E / S - b / 3) - 1), m = (up ? W : H) / S; out.push(up ? [0, 0, W, n0 * S] : [0, 0, n0 * S, H]);
  for (let i = n0; i < Math.ceil(E / S + b); i++) for (let j = 0; j < m; j++) { const c = cell(E, b, i, j); if (c <= .06) continue; const k = c > .55 ? 1 : c, o = (S - S * k) / 2, u = i * S + o, v = j * S + o, last = out[out.length - 1];
    if (k === 1 && last && last.full === i && (up ? last[0] + last[2] === v : last[1] + last[3] === v)) { up ? last[2] += S : last[3] += S; continue; }
    const r = up ? [v, u, S * k, S * k] : [u, v, S * k, S * k]; if (k === 1) r.full = i; out.push(r); }
  return out;
}
/* Vân ô vuông mờ trong mảng màu, xếp theo bốn độ đậm: [[alpha, [[x, y, cạnh], …]], …] */
function dust(kind, z = kind === "f" ? 1 : .55) {
  const cols = kind === "l" ? Math.floor(FR.l.E / S - FR.l.b / 3) - 1 : W / S, rows = kind === "t" ? Math.floor(FR.t.E / S - FR.t.b / 3) - 1 : H / S, lv = [[], [], [], []];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const n = hash(c + 9, r + 4), a = (.03 + n * .09) * (kind === "f" ? c / cols : kind === "l" ? r / rows : .6) * z, q = S * (.4 + n * .2), k = Math.min(3, a / (.12 * z) * 4 | 0); if (a > .004) lv[k].push([+(c * S + (S - q) / 2).toFixed(1), +(r * S + (S - q) / 2).toFixed(1), +q.toFixed(1)]); }
  return lv.map((l, k) => [(k + .5) / 4 * .12 * z, l]).filter(x => x[1].length);
}
{ // mỗi kiểu nền là một <symbol>, slide chỉ việc trỏ tới
  const p = a => a.map(([x, y, w, h = w]) => `M${x} ${y}h${w}v${h}h${-w}z`).join(""), d = k => dust(k).map(([a, l]) => `<path fill="var(--on)" opacity="${a.toFixed(3)}" d="${p(l)}"/>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${["l", "t"].map(k => `<symbol id="ne-${k}" viewBox="0 0 ${W} ${H}"><path fill="var(--c)" d="${p(edgeRects(k))}"/>${d(k)}</symbol>`).join("")}<symbol id="ne-f" viewBox="0 0 ${W} ${H}"><path fill="var(--c)" d="M0 0h${W}v${H}H0z"/>${d("f")}</symbol></svg>`);
}

/* ---- Biểu tượng của nút ---- */
const IC = {
  back: "M15 4 6 12l9 8z", next: "m9 4 9 8-9 8z", plus: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z", undo: "M9 4v5h6a5 5 0 0 1 0 10H8v-3h7a2 2 0 0 0 0-4H9v5L3 10.500z", redo: "M15 4v5H9a5 5 0 0 0 0 10h7v-3H9a2 2 0 0 1 0-4h6v5l6-6.500z",
  play: "M6 4l14 8-14 8z", down: "M10 3h4v8h5l-7 7-7-7h5zM4 19h16v2.500H4z", more: "M4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4z", bin: "M9 3h6v2h5v3H4V5h5zM6 10h12l-1 11H7z", dup: "M4 4h11v3H7v9H4zM9 9h11v11H9z", up: "m4 15 8-9 8 9z", dn: "m4 9 8 9 8-9z",
  pic: "M3 4h18v16H3zM6 7v8l4-4 3 3 3-3 2 2V7z", lay: "M3 4h7v16H3zM12 4h9v7h-9zM12 13h9v7h-9z", drop: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z", full: "M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  file: "M5 3h9l5 5v13H5zM13 5v4h4z", x: "M5.500 3 12 9.500 18.500 3 21 5.500 14.500 12l6.500 6.500-2.500 2.500-6.500-6.500L5.500 21 3 18.500 9.500 12 3 5.500z", pen: "M16 3l5 5L9 20l-6 1 1-6z", ok: "M9 16.500 4.500 12 2 14.500l7 7L22 8.500 19.500 6z", user: "M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3 21c0-5 4-7 9-7s9 2 9 7z", ask: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM10.500 16h3v3h-3zM8 9a4 4 0 1 1 5.500 3.700v1.800h-3V11C12 11 13 10.500 13 9.300A1 1 0 0 0 11 9z", clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM10.500 6h3v5.500l3.500 3.500-2 2-4.500-4.500z", key: "M3 6h18v12H3zM5 8v2h2V8zM9 8v2h2V8zM13 8v2h2V8zM17 8v2h2V8zM7 13v3h10v-3z", bold: "M6 4h7a4.500 4.500 0 0 1 3 7.800A4.800 4.800 0 0 1 14 20H6zM9.500 7v3.500H13a1.700 1.700 0 0 0 0-3.500zM9.500 13.500V17H14a1.700 1.700 0 0 0 0-3.500z", big: "M9 4 3 20h3l1.500-4h5L14 20h3L11 4zM8.600 13 10 8.500l1.400 4.500zM18 3h2v3h3v2h-3v3h-2V8h-3V6h3z", small: "M9 4 3 20h3l1.500-4h5L14 20h3L11 4zM8.600 13 10 8.500l1.400 4.500zM15 6h8v2h-8z", swap: "M7 3 2 8l5 5v-3.500h8v-3H7zM17 11v3.500H9v3h8V21l5-5z", split: "M3 4h18v6H3zM3 14h18v6H3z"
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
$$("[data-ic]").forEach(b => b.insertAdjacentHTML("afterbegin", ic(b.dataset.ic))); // các nút viết sẵn trong index.html

/* ---- Hộp thoại, bảng nổi, thông báo ---- */
function toast(msg, { act, fn, ms = 4200, bad, cua = "" } = {}) { // cua: màn hình sở hữu thông báo, rời màn hình thì bỏ
  const box = $("#toasts"), t = document.createElement("div"); for (const x of [...box.children]) if (x.firstChild.textContent === msg) x.remove(); t.className = "toast" + (bad ? " bad" : ""); t.dataset.cua = cua; t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ""}`; box.append(t); while (box.children.length > 3) box.firstChild.remove();
  const off = () => { t.classList.add("bye"); setTimeout(() => t.remove(), 250); }; let h = setTimeout(off, act ? ms + 3000 : ms); if (act) $("button", t).onclick = () => { clearTimeout(h); t.remove(); fn(); }; return off;
}
/* Hộp thoại: trả về giá trị của nút được bấm, hoặc null khi đóng */
function dialog(html, { cls = "", ready } = {}) {
  return new Promise(res => { const d = document.createElement("dialog"); d.className = "dlg " + cls; d.innerHTML = `<form method="dialog">${html}</form>`; $("#lop").append(d); let val = null;
    d.done = v => { val = v; d.close(); }; d.addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { e.preventDefault(); d.done(b.dataset.v); } else if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.done(null); } });
    $("form", d).addEventListener("submit", e => { e.preventDefault(); const b = $("[data-ok]", d); if (b && !b.disabled) d.done(b.dataset.ok); });
    d.addEventListener("close", () => { d.remove(); res(val); }); d.showModal(); ready?.(d); });
}
const sure = (title, text, yes, no = "Thôi", bad = true) => dialog(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="btns"><button class="btn" type="button" data-v="">${esc(no)}</button><button class="btn ${bad ? "red" : "main"}" type="button" data-v="1" autofocus>${esc(yes)}</button></div>`, { cls: "small" }).then(v => !!v);
/* Bảng nổi cạnh một nút; bấm ra ngoài hoặc Esc thì đóng */
let popNow = null;
function pop(at, html, { cls = "", ready, side = "bottom", label = "" } = {}) {
  const was = popNow?.at; popNow?.close(); if (was === at) return null;
  const p = document.createElement("div"); p.className = "pop " + cls; p.setAttribute("role", "dialog"); if (label) p.setAttribute("aria-label", label); p.innerHTML = html; $("#lop").append(p); at.setAttribute?.("aria-expanded", "true");
  const place = () => { const r = at.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, vw = innerWidth, vh = innerHeight; let x = r.left, y = r.bottom + 8; if (side === "end") x = r.right - w; if (y + h > vh - 8) y = r.top - h - 8 >= 8 ? r.top - h - 8 : Math.max(8, vh - h - 8); p.style.left = clamp(8, Math.max(8, vw - w - 8), x) + "px"; p.style.top = y + "px"; };
  const out = e => { if (!p.contains(e.target) && !(at.contains?.(e.target))) close(); }, key = e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); close(); at.focus?.({ preventScroll: true }); } };
  const close = () => { if (popNow?.p !== p) return; popNow = null; p.remove(); at.removeAttribute?.("aria-expanded"); removeEventListener("pointerdown", out, true); removeEventListener("keydown", key, true); removeEventListener("resize", place); };
  popNow = { p, at, close, place }; place(); ready?.(p, close); place(); addEventListener("pointerdown", out, true); addEventListener("keydown", key, true); addEventListener("resize", place); return popNow;
}
const menu = (at, rows, side) => pop(at, rows.filter(Boolean).map((r, i) => r === "-" ? "<hr>" : `<button data-m="${i}"${r.off ? " disabled" : ""}${r.bad ? ' class="bad"' : ""}>${r.ic ? ic(r.ic) : ""}<span>${esc(r.t)}${r.d ? `<small>${esc(r.d)}</small>` : ""}</span>${r.k ? `<kbd>${esc(r.k)}</kbd>` : ""}</button>`).join(""), { cls: "menu", side, ready: (p, close) => { const live = rows.filter(Boolean); $$("[data-m]", p).forEach(b => b.onclick = () => { close(); live[+b.dataset.m].fn(); }); $("button", p)?.focus({ preventScroll: true });
  p.onkeydown = e => { const a = $$("button:not(:disabled)", p), i = a.indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); a[(i + (e.key === "ArrowDown" ? 1 : a.length - 1)) % a.length].focus(); } }; } });
const ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return "vừa xong"; if (s < 3600) return (s / 60 | 0) + " phút trước"; if (s < 86400) return (s / 3600 | 0) + " giờ trước"; if (s < 172800) return "hôm qua"; if (s < 2592000) return (s / 86400 | 0) + " ngày trước"; return new Date(t).toLocaleDateString("vi-VN"); };
const slugify = s => bare(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 200).replace(/^(.{1,60})-.*$/, "$1") || "bai"; // cắt ở ranh giới từ
