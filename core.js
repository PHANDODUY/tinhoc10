"use strict";
/* Đồ dùng chung cho cả trang: chọn phần tử, chữ, hình nét, hộp thoại. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const clamp = (a, b, v) => Math.max(a, Math.min(b, v));
const uid = () => { const a = new Uint8Array(9); crypto.getRandomValues(a); return [...a].map(x => (x % 36).toString(36)).join(""); };
const cssv = (el, ...n) => { const g = getComputedStyle(el); return n.map(k => g.getPropertyValue(k).trim()); };
const copy = o => JSON.parse(JSON.stringify(o));
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const mini = { get(k, d) { try { return JSON.parse(localStorage.getItem("tin10-" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("tin10-" + k, JSON.stringify(v)); } catch {} } };
const { topics, lessons, icons } = DATA;
const PAL = [["tim", "Tím"], ["xanh", "Xanh dương"], ["ngoc", "Ngọc"], ["hong", "Hồng"], ["cam", "Cam"], ["vang", "Vàng"], ["man", "Mận"], ["do", "Đỏ"]];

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

/* ---- Hình nét ----
   "disk" là hình trong bộ, "star+star" ghép nhiều hình, "=if" là chữ, "~TIN" là chữ viết bằng bit (vòng tròn là 0, vạch là 1), "#abc" là ảnh của người dùng. */
const TEN_HINH = { wave: "sóng âm thanh", but: "ngòi bút vẽ đường cong", paint: "thùng sơn tô màu", blend: "hai hình chồng nhau", combine: "ghép hình", rotate: "xoay", recycle: "tái chế môi trường", contrast: "tương phản", stamp: "con dấu", swap: "đổi chỗ hai chiều", disk: "đĩa mềm lưu trữ", chip: "chip vi xử lí cpu", globe: "địa cầu internet mạng", monitor: "màn hình máy tính", phone: "điện thoại", tablet: "máy tính bảng", watch: "đồng hồ đeo tay thông minh", cam: "máy ảnh camera", wifi: "wifi sóng không dây", cloud: "đám mây", server: "máy chủ", lock: "ổ khoá bảo mật", key: "chìa khoá", shield: "khiên bảo vệ an toàn", bug: "con bọ lỗi virus", warn: "cảnh báo nguy hiểm", mail: "thư email", chat: "trò chuyện tin nhắn", search: "kính lúp tìm kiếm", book: "sách", pen: "bút viết", palette: "bảng màu vẽ", image: "bức ảnh hình", note: "nốt nhạc âm thanh", mic: "micro thu âm", heart: "trái tim yêu thích", user: "người dùng", users: "nhóm nhiều người", star: "ngôi sao", check: "dấu đúng tích", cross: "dấu sai chéo", bulb: "bóng đèn ý tưởng", gear: "bánh răng cài đặt", clock: "đồng hồ thời gian", chart: "biểu đồ", cart: "giỏ hàng mua sắm", gov: "toà nhà cơ quan pháp luật", flask: "bình thí nghiệm khoa học", robot: "rô bốt ai", nodes: "mạng nơ ron nút kết nối", doc: "tài liệu văn bản", folder: "thư mục", usb: "usb", hand: "bàn tay chạm bấm", loop: "vòng lặp", branch: "rẽ nhánh", list: "danh sách", arrow: "mũi tên", in: "vào nhập", out: "ra xuất", scale: "cái cân công bằng", copyright: "bản quyền", battery: "pin", trash: "thùng rác xoá", scissors: "cái kéo cắt", layers: "lớp chồng", align: "căn chỉnh", grid: "lưới bảng", target: "mục tiêu đích", flag: "lá cờ", trophy: "cúp giải thưởng", play: "phát chạy", eye: "con mắt xem", factory: "nhà máy công nghiệp", bolt: "tia sét điện nhanh", snake: "con rắn python", code: "mã lệnh lập trình", leaf: "chiếc lá môi trường", drop: "giọt nước", car: "xe ô tô", rain: "mưa thời tiết", coin: "đồng tiền", bag: "túi cặp", house: "ngôi nhà", toggle: "công tắc", shapes: "hình khối", curve: "đường cong", info: "thông tin", keys: "bàn phím", horn: "loa thông báo", id: "thẻ căn cước", sad: "mặt buồn", smile: "mặt cười", hide: "ẩn che", glass: "kính cốc", rect: "hình chữ nhật", oval: "hình bầu dục elip", moon: "mặt trăng đêm", ask: "dấu hỏi câu hỏi", box: "hộp", tv: "ti vi truyền hình", sun: "mặt trời nắng", temp: "nhiệt kế nhiệt độ", calc: "máy tính cầm tay", film: "phim video", game: "trò chơi điện tử", truck: "xe tải giao hàng", health: "sức khoẻ y tế nhịp tim", school: "trường học", cap: "mũ tốt nghiệp", lang: "ngôn ngữ dịch", hash: "dấu thăng số", text: "chữ văn bản", link: "liên kết đường dẫn", send: "gửi", save: "tải xuống", up: "tải lên", refresh: "làm mới cập nhật", deal: "bắt tay hợp tác", law: "búa toà án pháp luật", brush: "cọ vẽ", ruler: "thước kẻ", crop: "cắt khung ảnh", map: "bản đồ vị trí", calendar: "lịch ngày tháng", headphones: "tai nghe", printer: "máy in", scan: "máy quét", qr: "mã qr", plug: "phích cắm", bell: "chuông", gift: "hộp quà sinh nhật", news: "báo tin tức", math: "tổng toán", sort: "sắp xếp", quote: "trích dẫn", puzzle: "mảnh ghép", rocket: "tên lửa", stop: "dừng lại", steps: "các bước", money: "tiền", pill: "viên thuốc", bus: "xe buýt", tree: "cây", fish: "con cá", bike: "xe đạp", laptop: "máy tính xách tay", terminal: "cửa sổ lệnh", brain: "bộ não trí tuệ", table: "bảng dữ liệu", undo: "quay lại", plus: "dấu cộng", minus: "dấu trừ", equal: "dấu bằng" };
const hopLe = v => typeof v === "string" && (/^=[^\n]{1,12}$/u.test(v) || /^~[A-Z0-9]{1,3}$/.test(v) || v.split("+").every(x => Object.hasOwn(icons, x))); // tên hình có dùng được không
function picSvg(spec, { al = "xMidYMid", at = "" } = {}) {
  if (!hopLe(spec)) spec = "box"; let w = 24, h = 24, ins;
  if (spec[0] === "=") { const t = spec.slice(1); w = Math.max(24, [...t].reduce((n, c) => n + (/[ .,:;'()[\]|!il]/.test(c) ? 7 : /[A-ZÀ-ỸĐmw+=<>]/.test(c) ? 15 : 12.5), 2)); ins = `<text x="${w / 2}" y="19.2" text-anchor="middle">${esc(t)}</text>`; }
  else if (spec[0] === "~") { const t = [...spec.slice(1)]; w = 154; h = t.length * 44 - 12; ins = t.map((c, r) => { const b = c.charCodeAt(0).toString(2).padStart(8, "0"), y = r * 44 + 16; return `<g class="bit b${r}">${[...b].map((v, i) => v === "1" ? `<path d="M${i * 20 + 7} ${y - 9}v18"/>` : `<circle cx="${i * 20 + 7}" cy="${y}" r="5.4"/>`).join("")}</g>`; }).join(""); }
  else { const a = spec.split("+"); w = a.length * 27 - 3; ins = a.map((n, i) => i ? `<g transform="translate(${i * 27} 0)">${icons[n]}</g>` : icons[n]).join(""); }
  return `<svg class="px${spec[0] === "=" ? " ct" : spec[0] === "~" ? " bt" : ""}" viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="${al} meet" data-px="${esc(spec)}"${at}>${ins}</svg>`;
}
const W = 1280, H = 720; // khổ slide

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
