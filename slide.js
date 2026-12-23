"use strict";
/* Một bài là { id, src, t, cls, dk, lop, u, s: [slide…] }. Một slide là { id, k, fr, tag, t, lead, pic, b: [khối…], note, z }.
   k: cover (bìa), std (khung có tiêu đề và các khối), quiz (trắc nghiệm), tf (đúng sai), sec (chuyển phần).
   fr: "l" nền sáng, "t" nền màu. tag: nhãn nhỏ phía trên tiêu đề (Khởi động, Khám phá…). Khối big có an: 1 là đáp án, lúc chiếu bấm mới hiện. Khối: { k: "cards" | "flow" | "list" | "vs" | "table" | "big" | "note" | "code" | "fix" | "demo" | "img" | "chart" | "time", v }.
   slideHtml() dựng ra cùng một HTML cho trang soạn, hình nhỏ, trình chiếu và cho phần xuất PowerPoint (đo vị trí ngay trên HTML này). */

const getAt = (o, p) => p.split(".").reduce((x, k) => x?.[k], o);
const setAt = (o, p, v) => { const a = p.split("."), k = a.pop(); (a.length ? getAt(o, a.join(".")) : o)[k] = v; };
const upOf = p => { const i = p.lastIndexOf("."); return [p.slice(0, i), +p.slice(i + 1)]; }; // "b.0.v.2" thành ["b.0.v", 2]

/* Kiểu đơn giản (d.don): nền trắng, một màu xanh, hình là chính, mỗi ý chỉ vài chữ; lời giảng nằm ở ghi chú (note). Tiết dạy chia thành các phần, ph là số thứ tự phần của slide; dải tên phần nằm trên cùng, bấm vào là tới phần đó. */
const PHAN = ["Kiểm tra bài cũ", "Khởi động", "Hình thành kiến thức", "Luyện tập", "Vận dụng"], HINH_PHAN = ["bai-cu", "khoi-dong", "kien-thuc", "luyen-tap", "van-dung"].map(x => "ve-p-" + x);

/* ---- 40 bài có sẵn ---- */
const isAI = L => L.id.startsWith("AI"), label = L => isAI(L) ? "Trí tuệ nhân tạo, bài " + L.id.slice(2) : "Bài " + L.id, slug = L => isAI(L) ? "ai-" + L.id.slice(2) : "bai-" + L.id;
const TRACE = new Map(); // vết chạy đã tính sẵn của mọi đoạn mã trong 40 bài
for (const L of lessons) for (const s of L.s) for (const b of s.b || []) if (b.k === "code") TRACE.set(b.src + "\u0000" + (b.in || []).join("\n"), b);
const tkey = b => b.src + "\u0000" + (b.in || []).join("\n");
const CHUDE = t => `Chủ đề ${t + 1}: ${topics[t][0]}`, NEN = /^(khởi động|hoạt động|câu hỏi|luyện tập|vận dụng|thực hành)/i; // các nhãn này dùng nền màu
/* Nhân vật đứng cạnh nội dung: đổi người qua từng slide, chọn nét mặt hợp với loại hoạt động */
const MA = ["snake", "laptop", "bulb", "code", "rocket", "terminal", "sparkles"];
const NGUOI = { mo: ["nghi", "wow", "chi", "thac"], doi: ["hoodie+nv-may", "chi+nv-cafe", "ao+nv-hijab", "wow+nv-doc"], hoi: ["thac", "chi", "nghi", "khoanh", "choi", "doc"], ke: ["may", "hijab", "vay", "hoodie", "nghi", "cafe", "ao", "chi"] };
function fromLessonDon(L) {
  const id = slug(L), S = []; let ph = -1; const add = s => S.push({ id: id + "." + S.length, note: "", ...(ph < 0 ? {} : { ph }), ...s }), list = (t, a, h) => add({ k: "std", fr: "l", tag: "", t, lead: "", pic: "", b: [h ? { k: "cards", v: a.map((g, i) => [g, "", h[i]]) } : { k: "list", v: a.map((g, i) => [g, "=" + (i + 1)]) }] });
  const het = () => { if (ph === 1) list("Sau bài này, em sẽ", L.goals, L.goalsH); if (ph === 2) list("Điều cần nhớ", L.recap, L.recapH); }; // mục tiêu khép lại phần Khởi động, ghi nhớ khép lại phần Hình thành kiến thức
  add({ k: "cover", cd: L.topic < 6 ? CHUDE(L.topic) : topics[6][0], no: isAI(L) ? "Bài AI " + L.id.slice(2) : label(L), t: L.t, lead: "", pic: L.canh });
  for (const s of L.s) {
    const note = s.note || "";
    if (s.sec) { het(); ph = PHAN.indexOf(s.sec); add({ k: "sec", t: s.sec, lead: s.lead, phut: s.phut, pic: HINH_PHAN[ph], note }); continue; }
    if (s.quiz) { add({ k: "quiz", tag: "", t: s.quiz.q, o: [...s.quiz.o], ...(s.quiz.oh ? { oh: [...s.quiz.oh] } : {}), a: s.quiz.a, e: s.quiz.e, pic: s.pic || "", note }); continue; }
    if (s.tf) { add({ k: "tf", tag: "", t: s.tf.q, v: copy(s.tf.v), e: s.tf.e, pic: "", note }); continue; }
    const lead = s.b[0]?.k === "lead" ? s.b[0].v : ""; add({ k: "std", fr: "l", tag: "", t: s.t, lead, pic: s.pic || "", b: copy(lead ? s.b.slice(1) : s.b), note });
  }
  return { id, src: L.id, t: L.t, cls: topics[L.topic][1], don: 1, dk: 0, lop: "", u: 0, s: S };
}
function fromLesson(L) {
  if (L.s.some(s => s.sec)) return fromLessonDon(L);
  let luot = lessons.indexOf(L); const nguoi = (k, h) => { const a = "nv-" + NGUOI[k][luot++ % NGUOI[k].length]; return h ? /nv-/.test(h) ? h : a + "+" + h : a; };
  const id = slug(L), S = [], add = s => S.push({ id: id + "." + S.length, note: "", ...s });
  add({ k: "cover", cd: L.topic < 6 ? CHUDE(L.topic) : topics[6][0], no: isAI(L) ? "Bài AI " + L.id.slice(2) : label(L), t: L.t, lead: L.hook, pic: L.canh });
  add({ k: "std", fr: "l", tag: "Mục tiêu", t: "Sau bài này, em sẽ", lead: "", pic: "target", b: [{ k: "list", v: L.goals.map((g, i) => [g, "=" + (i + 1)]) }] });
  for (const s of L.s) {
    const o = { tag: s.tag || (s.quiz || s.tf ? "Luyện tập" : "Khám phá"), note: s.note || "" };
    if (s.quiz) { add({ ...o, k: "quiz", t: s.quiz.q, o: [...s.quiz.o], a: s.quiz.a, e: s.quiz.e, pic: nguoi("hoi") }); continue; }
    if (s.tf) { add({ ...o, k: "tf", t: s.tf.q, v: copy(s.tf.v), e: s.tf.e, pic: nguoi("hoi") }); continue; }
    const lead = s.b[0].k === "lead" ? s.b[0].v : "", b = copy(lead ? s.b.slice(1) : s.b);
    add({ ...o, k: "std", fr: NEN.test(o.tag) ? "t" : "l", t: s.t, lead, pic: b.every(x => /^(big|note|time)$/.test(x.k)) ? nguoi(/^khởi động/i.test(o.tag) ? "mo" : /^(hoạt động|thực hành)/i.test(o.tag) ? "doi" : "ke", s.pic || L.g) : s.pic || (b.every(x => x.k === "table" && x.v.length < 6 || x.k === "big") && b.some(x => x.k === "table") ? nguoi("ke") : b.some(x => /^(code|fix)$/.test(x.k)) ? nguoi("ke", MA[luot % MA.length]) : ""), b });
  }
  add({ k: "std", fr: "l", tag: "Ghi nhớ", t: "Điều cần nhớ", lead: "", pic: "pin", b: [{ k: "list", v: L.recap.map(r => [r, "check"]) }] });
  return { id, src: L.id, t: L.t, cls: topics[L.topic][1], dk: 0, lop: "", u: 0, s: S };
}

/* ---- Kiểu slide để thêm mới ----
   Ô trống có lời gợi ý mờ (ph); lời gợi ý không hiện khi trình chiếu và không vào tệp PowerPoint. */
const it3 = (n, p) => Array.from({ length: n }, (_, i) => ["", "", Array.isArray(p) ? p[i] : p]), GOI = ["sao", "den", "tim", "co"].map(x => "ve-o-" + x); // GOI: hình đặt tạm, người soạn đổi sau
const std = (t, pic, b, o = {}) => ({ k: "std", fr: "l", tag: "", t, lead: "", pic, b, ...o });
const PHUT = [5, 5, 20, 10, 5], phan = i => ({ k: "sec", t: PHAN[i], lead: "", phut: PHUT[i], pic: HINH_PHAN[i], ph: i }); // slide mở đầu một phần của tiết học, cộng lại là 45 phút
const chiaPhan = a => { let ph; for (const s of a) if (s.k === "sec") ph = s.ph; else if (ph !== undefined && s.k !== "cover") s.ph = ph; return a; }; // slide đứng sau trang mở phần nào thì thuộc phần đó
const KIEU = [
  ["Năm phần của tiết học", PHAN.map((t, i) => [t, () => phan(i)])],
  ["Mở bài", [
    ["Trang bìa", () => ({ k: "cover", cd: "", no: "", t: "", lead: "", pic: "ve-bia-moi", cap: "" })],
    ["Câu hỏi mở đầu", () => std("", "ve-p-khoi-dong", [{ k: "big", v: "", ph: "Viết câu hỏi cho cả lớp" }])],
    ["Mục tiêu bài học", () => std("Sau bài này, em sẽ", "", [{ k: "cards", ph: "Viết một mục tiêu", v: it3(3, ["ve-o-co", "ve-o-den", "ve-o-cup"]) }])],
    ["Nội dung bài học", () => std("Nội dung bài học", "ve-o-sachmo", [{ k: "list", ph: "Tên phần", v: [["", "=1"], ["", "=2"], ["", "=3"]] }])]]],
  ["Kiến thức", [
    ["Một hình, một câu", () => std("", "ve-o-anh", [{ k: "big", v: "", ph: "Viết một câu ngắn để cả lớp nhớ" }])],
    ["Hai ý có hình", () => std("", "", [{ k: "cards", v: it3(2, GOI) }])],
    ["Ba ý có hình", () => std("", "", [{ k: "cards", v: it3(3, GOI) }])],
    ["Bốn ý có hình", () => std("", "", [{ k: "cards", v: it3(4, GOI) }])],
    ["Các bước", () => std("", "", [{ k: "flow", v: it3(3, GOI) }])],
    ["So sánh", () => std("", "", [{ k: "vs", v: [["", ["", ""], GOI[0]], ["", ["", ""], GOI[1]]] }])],
    ["Khái niệm", () => std("", "ve-o-sachmo", [{ k: "big", v: "", ph: "Viết định nghĩa ngắn gọn" }, { k: "note", v: "", ph: "Cho một ví dụ gần gũi" }])],
    ["Danh sách ý", () => std("", "ve-o-butchi", [{ k: "list", v: [["", "=1"], ["", "=2"], ["", "=3"]] }])],
    ["Bảng", () => std("", "", [{ k: "table", v: [["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""]] }])],
    ["Ảnh của bạn", () => std("", "", [{ k: "img", v: [["", ""]] }])],
    ["Hình minh hoạ bấm được", () => std("", "", [{ k: "demo", v: "bin" }])],
    ["Điều cần nhớ", () => std("Điều cần nhớ", "", [{ k: "cards", ph: "Một điều cần nhớ", v: it3(3, GOI) }])]]],
  ["Lập trình", [
    ["Mã Python", () => std("", "ve-o-conran", [{ k: "code", src: "", out: "", err: "", steps: [] }])],
    ["Tìm và sửa lỗi", () => std("Tìm lỗi trong đoạn mã", "", [{ k: "fix", v: ["", ""] }, { k: "big", an: 1, v: "", ph: "Vì sao sai, sửa thế nào" }])],
    ["Lưu đồ vòng lặp", () => std("", "", [{ k: "chart", kind: "lap", v: ["Bắt đầu", "", "", "", "", "Kết thúc"] }])],
    ["Lưu đồ rẽ nhánh", () => std("", "", [{ k: "chart", kind: "re", v: ["Bắt đầu", "", "", "", "", "Kết thúc"] }])]]],
  ["Luyện tập và vận dụng", [
    ["Trắc nghiệm", () => ({ k: "quiz", tag: "", t: "", o: ["", "", "", ""], a: 0, e: "", pic: "" })],
    ["Trắc nghiệm có hình", () => ({ k: "quiz", tag: "", t: "", o: ["", "", "", ""], oh: [...GOI], a: 0, e: "", pic: "" })],
    ["Đúng hay sai", () => ({ k: "tf", tag: "", t: "", v: [["", 1], ["", 0], ["", 1], ["", 0]], e: "", pic: "" })],
    ["Câu hỏi có đáp án ẩn", () => std("", "ve-p-bai-cu", [{ k: "big", v: "", ph: "Viết câu hỏi" }, { k: "big", an: 1, v: "", ph: "Viết đáp án, lúc chiếu bấm mới hiện" }])],
    ["Hoạt động nhóm", () => std("Làm theo nhóm", "ve-p-van-dung", [{ k: "big", v: "", ph: "Viết nhiệm vụ của nhóm" }, { k: "time", v: 5 }])],
    ["Thực hành", () => std("Thực hành", "", [{ k: "flow", v: it3(3, ["ve-o-lap", "ve-o-butchi", "ve-o-cup"]) }, { k: "time", v: 5 }])],
    ["Việc về nhà", () => std("Việc về nhà", "", [{ k: "cards", ph: "Viết một việc", v: it3(3, ["ve-o-butchi", "ve-o-lap", "ve-o-sachmo"]) }])]]]
];
const KHOI = [["cards", "Các ý có hình", "sao", () => ({ k: "cards", v: it3(3, GOI) })], ["flow", "Các bước", "co", () => ({ k: "flow", v: it3(3, GOI) })], ["vs", "So sánh", "can", () => ({ k: "vs", v: [["", ["", ""], GOI[0]], ["", ["", ""], GOI[1]]] })], ["list", "Danh sách ý", "butchi", () => ({ k: "list", v: [["", "=1"], ["", "=2"]] })], ["table", "Bảng", "cotdo", () => ({ k: "table", v: [["", ""], ["", ""], ["", ""]] })], ["big", "Câu chốt", "loa", () => ({ k: "big", v: "" })], ["an", "Đáp án ẩn", "mat", () => ({ k: "big", an: 1, v: "" })], ["note", "Ghi chú", "den", () => ({ k: "note", v: "" })], ["img", "Ảnh của bạn", "anh", () => ({ k: "img", v: [["", ""]] })], ["code", "Mã Python", "conran", () => ({ k: "code", src: "", out: "", err: "", steps: [] })], ["fix", "Tìm và sửa lỗi", "bocanh", () => ({ k: "fix", v: ["", ""] })], ["chart", "Lưu đồ", "re", () => ({ k: "chart", kind: "lap", v: ["Bắt đầu", "", "", "", "", "Kết thúc"] })], ["demo", "Hình minh hoạ bấm được", "congtac", () => ({ k: "demo", v: "bin" })], ["time", "Đồng hồ đếm ngược", "gio", () => ({ k: "time", v: 5 })]];
const TEN_DEMO = { units: "Đơn vị lưu trữ", bin: "Bật tắt bit nhị phân", ascii: "Chữ thành mã Unicode", logic: "Mạch lôgic AND OR XOR NOT", wave: "Lấy mẫu âm thanh", rgb: "Pha màu RGB", net: "Gói tin đi qua mạng", pass: "Độ mạnh mật khẩu", zoom: "Vectơ và điểm ảnh", shape: "Phép toán hình khối", bezier: "Đường cong Bézier", range: "Dãy số của range()", slice: "Cắt xâu s[a:b]", knn: "Dạy máy phân loại", prompt: "Viết câu lệnh cho AI" };
/* Đổi bố cục: ba dạng có từng ý (thẻ, bước, danh sách) đổi qua lại không mất chữ */
const doiKhoi = {
  items: b => b.k === "cards" || b.k === "flow" ? b.v.map(([h, t, p]) => [h, t, p]) : b.k === "list" ? b.v.map(([h, p]) => { const m = /^([^:.]{2,40}):\s+([\s\S]+)$/.exec(h); return m ? [m[1], m[2], p] : [h, "", p]; }) : b.k === "vs" ? b.v.map(([h, l, p]) => [h, l.join("; "), p]) : b.k === "table" ? b.v.slice(1).map((r, i) => [r[0], r.slice(1).join(", "), "=" + (i + 1)]) : null,
  cards: a => ({ k: "cards", v: a.slice(0, 8) }), flow: a => ({ k: "flow", v: a.slice(0, 6) }), list: a => ({ k: "list", v: a.map(([h, t, p], i) => [t ? h + ": " + t : h, p || "=" + (i + 1)]) }),
  vs: a => ({ k: "vs", v: a.slice(0, 3).map(([h, t, p]) => [h, t.split(/;\s*/), p]) }), table: a => ({ k: "table", v: [["Ý", "Nội dung"], ...a.map(([h, t]) => [h, t])] })
};

/* ---- Dựng HTML ----
   data-f: đường dẫn tới chữ sửa được. data-it: một ý (thẻ, bước, dòng…) thêm, xoá, dời được. data-pic: hình đổi được.
   data-bx: ô có nền, thành một hình trong PowerPoint, giá trị là tên hình. data-tx: nhóm chữ nằm trong một khung chữ ("c" là canh giữa theo chiều dọc). */
const KW = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|\b(def|return|if|elif|else|for|while|in|and|or|not|global|del|import|from|as|break|continue|pass|try|except|True|False|None)\b|\b([a-zA-Z_]\w*)(?=\()|\b(\d+(?:\.\d+)?)\b/g;
const hl = s => { let o = "", p = 0; for (const m of s.matchAll(KW)) { o += esc(s.slice(p, m.index)) + `<span class="${m[1] ? "q" : m[2] ? "s" : m[3] ? "k" : m[4] ? "f" : "d"}">${esc(m[0])}</span>`; p = m.index + m[0].length; } return o + esc(s.slice(p)); };
const coNhap = src => /\binput\s*\(/.test(src);
const codeLines = src => src.split("\n").map((s, i) => `<div data-n="${i + 1}">${hl(s) || " "}</div>`).join("");
const F = (tag, p, v, ph = "", { c = "", head, x = "" } = {}) => `<${tag}${c ? ` class="${c}"` : ""} data-f="${p}"${ph ? ` data-ph="${esc(ph)}"` : ""}${x}>${rich(v, head)}</${tag}>`;
const IMG = (id, x = "") => `<img data-img="${esc(id)}" alt=""${x}>`;
const laVe = h => /^ve-/.test(h || ""); // tranh vẽ riêng đã có sẵn khung nền
const P = (spec, p, c, al, bx) => !spec && !c.edit ? "" : `<span class="ip${spec?.[0] === "#" ? " im" : ""}${spec ? "" : " no"}" data-pic="${p}"${bx && !laVe(spec) ? ` data-bx="Nền hình"` : ""}>${!spec ? "" : spec[0] === "#" ? IMG(spec.slice(1)) : picSvg(spec, { al })}</span>`;
const blank = v => Array.isArray(v) ? v.every(blank) : !plain(v).trim();
const B = {
  cards: (b, p, c) => `<div class="cards n${c.n(b.v, x => !blank(x.slice(0, 2)))}" style="--so:${c.n(b.v, x => !blank(x.slice(0, 2)))}" data-ls="${p}.v">${b.v.map((x, i) => c.hide(x.slice(0, 2)) ? "" : `<div class="st" data-it="${p}.v.${i}" data-bx="Ý ${i + 1}">${P(x[2], `${p}.v.${i}.2`, c, "xMidYMid", 1)}<div class="tx" data-tx>${F("h3", `${p}.v.${i}.0`, x[0], b.ph || "Tên ý", { head: 1 })}${F("p", `${p}.v.${i}.1`, x[1], "Giải thích ngắn")}</div></div>`).join("")}</div>`,
  flow: (b, p, c) => `<div class="flow n${b.v.length}" style="--so:${b.v.length}" data-ls="${p}.v">${b.v.map((x, i) => c.hide(x.slice(0, 2)) ? "" : `<div class="st" data-it="${p}.v.${i}" data-bx="Bước ${i + 1}">${laVe(x[2]) ? P(x[2], `${p}.v.${i}.2`, c, "xMidYMid") : `<div class="tile" data-bx="Hình bước ${i + 1}">${P(x[2], `${p}.v.${i}.2`, c)}</div>`}<div class="tx" data-tx>${F("h3", `${p}.v.${i}.0`, x[0], "Bước " + (i + 1), { head: 1 })}${F("p", `${p}.v.${i}.1`, x[1], "Làm gì ở bước này")}</div></div>`).join("")}</div>`,
  list: (b, p, c) => `<ul class="list" data-ls="${p}.v">${b.v.map((x, i) => c.hide(x[0]) ? "" : `<li class="st" data-it="${p}.v.${i}" data-bx="Ý ${i + 1}">${P(x[1], `${p}.v.${i}.1`, c)}<div class="tx" data-tx="c">${F("p", `${p}.v.${i}.0`, x[0], b.ph || "Viết một ý")}</div></li>`).join("")}</ul>`,
  vs: (b, p, c) => `<div class="vs n${b.v.length}" data-ls="${p}.v">${b.v.map((x, i) => `<div class="st" data-it="${p}.v.${i}" data-bx="Cột ${i + 1}">${P(x[2], `${p}.v.${i}.2`, c, "xMinYMid")}<div class="tx" data-tx>${F("h3", `${p}.v.${i}.0`, x[0], "Bên " + (i + 1), { head: 1 })}<ul data-ls="${p}.v.${i}.1">${x[1].map((l, j) => c.hide(l) ? "" : `<li data-it="${p}.v.${i}.1.${j}">${F("p", `${p}.v.${i}.1.${j}`, l, "Một đặc điểm")}</li>`).join("")}</ul></div></div>`).join("")}</div>`,
  table: (b, p, c) => `<div class="tw"><table data-ls="${p}.v" style="--cols:${b.v[0].length}">${b.v.map((r, i) => `<tr class="${i ? "st" : ""}" data-it="${p}.v.${i}">${r.map((x, j) => `<${i ? "td" : "th"}>${F("p", `${p}.v.${i}.${j}`, x, i ? "…" : "Tên cột")}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</table></div>`,
  note: (b, p, c) => c.hide(b.v) ? "" : `<div class="note" data-it="${p}" data-bx="Ghi chú">${P(b.pic ?? (c.don ? "" : "bulb"), p + ".pic", c)}<div class="tx" data-tx="c">${F("p", p + ".v", b.v, b.ph || "Viết ghi chú")}</div></div>`,
  big: (b, p, c) => c.hide(b.v) ? "" : `<div class="big${b.an ? " da" : c.hero ? " hero" : ""}" data-it="${p}" data-bx="${b.an ? "Đáp án" : "Câu chốt"}"><div class="tx" data-tx="c">${F("p", p + ".v", b.v, b.ph || (b.an ? "Viết đáp án, lúc chiếu bấm mới hiện" : "Viết câu chốt"), { head: 1 })}</div></div>`,
  code: (b, p, c) => `<div class="code" data-code="${p}" data-it="${p}"><div class="src"><pre aria-label="Mã Python">${codeLines(b.src)}</pre>${c.edit ? `<textarea data-src="${p}.src" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="Mã Python, sửa được" placeholder="Gõ mã Python ở đây">${esc(b.src)}</textarea>` : ""}</div>${c.x ? "" : c.edit ? `<div class="row"><button class="btn on" data-run="${p}">${ic("play")}Chạy thử</button><span class="hint" data-runs="${p}"></span></div><label class="inp"${coNhap(b.src) ? "" : " hidden"}>Dữ liệu nhập, mỗi dòng một giá trị<textarea data-in="${p}" rows="2" spellcheck="false">${esc((b.in || []).join("\n"))}</textarea></label>` : `<div class="row"><button class="btn on" data-r="all">Chạy</button><button class="btn" data-r="one">Từng dòng</button><button class="btn" data-r="no">Đặt lại</button></div>`}<div class="io"><div class="scr"><h3>Màn hình</h3><div class="outp mono" role="status"${c.edit ? ` data-out="${p}"` : ""}>${c.show ? "" : esc(b.out) + (b.err ? `<em>${esc(b.err)}</em>` : "")}</div></div>${c.x || c.edit || !b.steps?.some(q => Object.keys(q[1]).length || Object.keys(q[3]).length) ? "" : `<div><h3>Biến trong bộ nhớ</h3><div class="vars mono"></div></div>`}</div></div>`,
  fix: (b, p, c) => `<div class="fix" data-it="${p}">${["Mã có lỗi", "Mã đã sửa"].map((h, i) => `<div class="half${i ? " da" : ""}" data-fix="${i}"><h3>${h}</h3><div class="src"><pre>${codeLines(b.v[i])}</pre>${c.edit ? `<textarea data-src="${p}.v.${i}" spellcheck="false" autocapitalize="off" wrap="off" aria-label="${h}, sửa được" placeholder="${i ? "Gõ đoạn mã đúng" : "Gõ đoạn mã có lỗi"}">${esc(b.v[i])}</textarea>` : ""}</div></div>`).join("")}</div>`,
  demo: (b, p) => `<div class="demo" data-demo="${esc(b.v)}" data-it="${p}"></div>`,
  img: (b, p, c) => `<div class="imgs n${b.v.length}" data-ls="${p}.v">${b.v.map((x, i) => c.hide(x[0]) ? "" : `<figure class="st" data-it="${p}.v.${i}"><div class="fr${x[2] ? " fill" : ""}" data-img-at="${p}.v.${i}.0">${x[0] ? IMG(x[0]) : `<button class="drop">${ic("pic")}<b>Chọn ảnh</b><span>hoặc kéo thả, dán bằng Ctrl+V</span></button>`}</div>${c.hide(x[1]) ? "" : `<figcaption data-tx>${F("p", `${p}.v.${i}.1`, x[1], "Chú thích ảnh")}</figcaption>`}</figure>`).join("")}</div>`,
  chart: (b, p, c) => { const g = CHART[b.kind] || CHART.lap; return `<div class="chart" data-it="${p}" data-kind="${b.kind}"><svg viewBox="0 0 740 ${g.h}" aria-hidden="true"><defs><marker id="mt${c.uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="var(--deep)"/></marker></defs>${g.b.map(([k, x, y, w, h]) => `<path class="sh nd-${k}" d="${SHAPE[k](x, y, w, h)}"/>`).join("")}${g.l.map(l => `<path class="ln" d="M${l.map(q => q.join(" ")).join("L")}" marker-end="url(#mt${c.uid})"/>`).join("")}</svg>${g.b.map(([k, x, y, w, h], i) => `<div class="node nd-${k}" style="left:${x / 20}em;top:${y / 20}em;width:${w / 20}em;height:${h / 20}em" data-node="${k}">${F("p", `${p}.v.${i}`, b.v[i], g.ph[i])}</div>`).join("")}${g.t.map(([t, x, y]) => `<span class="yn" style="left:${x / 20}em;top:${y / 20}em">${t}</span>`).join("")}</div>`; },
  time: (b, p, c) => `<div class="time" data-it="${p}" data-bx="Đồng hồ" data-min="${b.v}"><span class="clk">${picSvg("=" + mmss(b.v * 60))}</span>${c.edit ? `<span class="row"><button class="btn" data-min-d="-1" aria-label="Bớt một phút">−</button><b class="num">${b.v} phút</b><button class="btn" data-min-d="1" aria-label="Thêm một phút">+</button></span>` : c.show ? `<span class="row"><button class="btn on" data-t="go">Bắt đầu</button><button class="btn" data-t="add">+1 phút</button></span>` : `<b class="num" data-tx="c"><span data-f="">${b.v} phút</span></b>`}</div>`
};
const mmss = s => { s = Math.max(0, Math.round(s)); return String(s / 60 | 0).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
/* Lưu đồ vẽ trên khung rộng 740: b là các ô [loại, x, y, rộng, cao], l là đường nối, t là chữ cạnh đường nối */
const CHART = {
  lap: { h: 600, ph: ["Bắt đầu", "Nhập dữ liệu, đặt giá trị đầu", "Điều kiện lặp?", "Việc lặp lại", "In kết quả", "Kết thúc"],
    b: [["pill", 110, 0, 200, 58], ["io", 40, 98, 340, 84], ["ask", 40, 232, 340, 132], ["box", 460, 251, 280, 94], ["io", 40, 424, 340, 74], ["pill", 110, 542, 200, 58]],
    l: [[[210, 58], [210, 96]], [[210, 182], [210, 230]], [[380, 298], [458, 298]], [[600, 251], [600, 207], [214, 207]], [[210, 364], [210, 422]], [[210, 498], [210, 540]]], t: [["Đúng", 392, 262], ["Sai", 222, 374]] },
  re: { h: 560, ph: ["Bắt đầu", "Nhập dữ liệu", "Điều kiện?", "Việc làm khi đúng", "Việc làm khi sai", "Kết thúc"],
    b: [["pill", 270, 0, 200, 58], ["io", 200, 98, 340, 78], ["ask", 200, 220, 340, 132], ["box", 0, 376, 310, 92], ["box", 430, 376, 310, 92], ["pill", 270, 502, 200, 58]],
    l: [[[370, 58], [370, 96]], [[370, 176], [370, 218]], [[200, 286], [155, 286], [155, 374]], [[540, 286], [585, 286], [585, 374]], [[155, 468], [155, 531], [268, 531]], [[585, 468], [585, 531], [472, 531]]], t: [["Đúng", 88, 296], ["Sai", 596, 296]] }
};
const SHAPE = { pill: (x, y, w, h) => `M${x + h / 2} ${y}h${w - h}a${h / 2} ${h / 2} 0 0 1 0 ${h}h${h - w}a${h / 2} ${h / 2} 0 0 1 0 ${-h}z`, io: (x, y, w, h) => `M${x + w * .1} ${y}h${w * .9}l${-w * .1} ${h}h${-w * .9}z`, ask: (x, y, w, h) => `M${x + w / 2} ${y}l${w / 2} ${h / 2}l${-w / 2} ${h / 2}l${-w / 2} ${-h / 2}z`, box: (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z` };
/* Nền: giấy chấm bi, trên đó là một cửa sổ máy tính chứa nội dung. Phần xuất PowerPoint vẽ nền này thành ảnh nền của bố cục. */
const nenSvg = loai => { const u = "ch" + loai, cham = `<defs><pattern id="${u}" width="24" height="24" patternUnits="userSpaceOnUse"><circle class="ch" cx="4" cy="4" r="1.7"/></pattern></defs><rect class="ng" width="1280" height="720"/><rect width="1280" height="720" fill="url(#${u})"/>`, sao = (x, y, r, c) => `<path class="${c}" d="M${x} ${y - r}Q${x + r * .12} ${y - r * .12} ${x + r} ${y}Q${x + r * .12} ${y + r * .12} ${x} ${y + r}Q${x - r * .12} ${y + r * .12} ${x - r} ${y}Q${x - r * .12} ${y - r * .12} ${x} ${y - r}z"/>`;
  return `<svg class="nen" viewBox="0 0 1280 720" aria-hidden="true">${cham}${loai === "bia" ? `<circle class="m2 vi" cx="1240" cy="30" r="120"/><circle class="m3 vi" cx="700" cy="742" r="74"/><path class="vi m0" d="M392 690c22-24 44 24 66 0s44 24 66 0s44 24 66 0"/>${sao(668, 112, 34, "m2 vi")}${sao(1216, 610, 26, "m3 vi")}${sao(620, 172, 15, "m4 vi")}` : `<rect class="bo" x="28" y="24" width="1232" height="684" rx="22"/><rect class="cs vi" x="22" y="18" width="1232" height="684" rx="22"/><path class="th vi" d="M22 60V40a22 22 0 0 1 22-22h1188a22 22 0 0 1 22 22v20z"/><circle class="m3 vi" cx="50" cy="39" r="8"/><circle class="m2 vi" cx="76" cy="39" r="8"/><circle class="m4 vi" cx="102" cy="39" r="8"/>`}</svg>`; };
const nenDon = nhat => `<svg class="nen" viewBox="0 0 1280 720" aria-hidden="true"><rect class="${nhat ? "nhat" : "tr"}" width="1280" height="720"/></svg>`;
let dem = 0;
/* mode: "edit" sửa được, "show" trình chiếu, "thumb" hình nhỏ, "x" để xuất PowerPoint */
function slideHtml(d, s, mode = "thumb", me = {}) {
  const edit = mode === "edit", ghost = edit || mode === "ghost", hero = !!s.b && (d.don ? s.b.every(b => /^(big|note|time|list)$/.test(b.k)) : s.b.length > 0 && s.b.every(b => /^(big|note|time)$/.test(b.k))), c = { edit, show: mode === "show", x: mode === "x", uid: ++dem, hero, don: !!d.don, hide: v => !ghost && blank(v), n: (a, f) => ghost ? a.length : Math.max(1, a.filter(f).length) };
  if (mode === "ghost") c.edit = false;
  const std = s.k === "std", frame = std ? s.fr || "l" : "f", art = hero && !!s.pic, pc = `<div class="pic" data-pic="pic">${!s.pic ? "" : s.pic[0] === "#" ? IMG(s.pic.slice(1)) : picSvg(s.pic, { san: art || s.k === "cover" || s.k === "sec" })}</div>`;
  const who = [["@gv", me.gv, "Tên giáo viên"], ["@truong", me.truong, "Tên trường"], ["@lop", d.lop, "Lớp"]].filter(x => ghost || !blank(x[1])), tag = c.hide(s.tag) || d.don && blank(s.tag) ? "" : `<div class="tg" data-bx="Nhãn"><div class="tx" data-tx="c">${F("p", "tag", s.tag, "Nhãn")}</div></div>`;
  const stt = d.s?.findIndex(x => x.id === s.id) ?? -1, bia = d.s?.[0]?.k === "cover" ? plain(d.s[0].no) : "", dai = d.don && s.ph >= 0 && stt >= 0 ? `<nav class="phan" aria-label="Các phần của tiết học">${PHAN.map((t, i) => { const m = d.s.findIndex(x => x.ph === i); return m < 0 ? "" : `<a class="${i === s.ph ? "on" : i < s.ph ? "qua" : ""}" data-toi="${m}">${t}</a>`; }).join("")}</nav>` : "", chan = stt < 0 || s.k === "cover" || s.k === "sec" ? "" : `<footer class="ft">${d.don ? "" : `<span>${esc(["Tin học 10", [bia, plain(d.t)].filter(Boolean).join(". ")].filter(Boolean).join("  ·  "))}</span>`}<b>${stt + 1}</b></footer>`;
  const body = {
    cover: () => `<div class="cv">${F("p", "cd", s.cd, "Tên chủ đề", { c: "cd" })}<div class="gi">${c.hide(s.no) ? "" : `<div class="no" data-bx="Số bài"><div class="tx" data-tx="c">${F("p", "no", s.no, "Bài số mấy")}</div></div>`}${F("h1", "t", s.t, "Tên bài học", { head: 1 })}${F("p", "lead", s.lead, "Một câu hỏi gợi mở cho học sinh", { c: "hook" })}</div>${who.length ? `<div class="who" data-tx>${who.map(([p, v, ph]) => F("p", p, v, ph)).join("")}</div>` : ""}</div><div class="art">${pc}${c.hide(s.cap) || d.don && blank(s.cap) ? "" : `<div class="cap" data-tx>${F("p", "cap", s.cap, "Chú thích dưới hình")}</div>`}</div>`,
    sec: () => d.don ? `<div class="cv"><div class="gi">${F("h1", "t", s.t, "Tên phần", { head: 1 })}${F("p", "lead", s.lead, "Cả lớp sẽ làm gì ở phần này", { c: "hook" })}${!s.phut ? "" : c.edit ? `<div class="phut row"><button class="btn" data-phut="-1" aria-label="Bớt một phút">−</button><b>${s.phut} phút</b><button class="btn" data-phut="1" aria-label="Thêm một phút">+</button></div>` : `<p class="phut" data-tx>${s.phut} phút</p>`}</div></div><div class="art">${pc}</div>` : `<div class="art">${pc}</div><div class="cv"><div class="gi">${F("h1", "t", s.t, "Tên phần", { head: 1 })}${F("p", "lead", s.lead, "Một câu giới thiệu phần này", { c: "hook" })}</div></div>`,
    quiz: () => `<div class="ask">${tag}${F("h2", "t", s.t, "Viết câu hỏi", { head: 1 })}${pc}</div><div class="quiz${s.oh ? " co" : ""}" data-ls="o">${s.o.map((o, i) => c.hide(o) ? "" : `<div class="opt${s.a === i ? " key" : ""}" data-it="o.${i}" data-bx="Đáp án ${"ABCDEF"[i]}"${c.show ? ' role="button" tabindex="0"' : ""}>${s.oh ? P(s.oh[i], "oh." + i, c) : ""}<b data-ans="${i}">${"abcdef"[i]})</b><div class="tx" data-tx="${s.oh ? "" : "c"}">${F("p", "o." + i, o, "Phương án " + "ABCDEF"[i])}</div></div>`).join("")}</div>${c.hide(s.e) ? `<div class="ex" hidden></div>` : `<div class="ex"${c.show ? " hidden" : ""} data-bx="Giải thích"><div class="tx" data-tx="c">${F("p", "e", s.e, "Giải thích vì sao đúng (hiện sau khi trả lời)")}</div></div>`}`,
    tf: () => `<div class="ask">${tag}${F("h2", "t", s.t, "Các câu sau đúng hay sai?", { head: 1 })}${pc}</div><ul class="tf" data-ls="v">${s.v.map((x, i) => c.hide(x[0]) ? "" : `<li class="${x[1] ? "dung" : "sai"}" data-it="v.${i}" data-bx="Câu ${"abcdef"[i]}">${x[2] ? P(x[2], `v.${i}.2`, c) : ""}<div class="tx" data-tx="c">${F("p", `v.${i}.0`, x[0], "Viết một câu khẳng định")}</div><span class="ds">${c.x ? "" : `<button data-ds="1" class="${x[1] ? "on" : ""}">Đúng</button><button data-ds="0" class="${x[1] ? "" : "on"}">Sai</button>`}</span></li>`).join("")}</ul>${c.hide(s.e) ? `<div class="ex" hidden></div>` : `<div class="ex"${c.show ? " hidden" : ""} data-bx="Giải thích"><div class="tx" data-tx="c">${F("p", "e", s.e, "Giải thích (hiện sau khi trả lời)")}</div></div>`}`,
    std: () => `<header class="pn">${tag}${F("h2", "t", s.t, "Tiêu đề slide", { head: 1 })}${c.hide(s.lead) ? "" : F("p", "lead", s.lead, "Thêm một dòng dẫn", { c: "lead" })}${art ? "" : pc}</header><div class="bd">${s.b.map((b, i) => B[b.k] ? B[b.k](b, "b." + i, c) : "").join("")}</div>${art ? `<div class="art">${pc}</div>` : ""}`
  };
  return `<section class="s ${d.cls} k-${s.k} f-${frame}${art ? " coart" : ""}${std && !art && s.pic ? " cohinh" : ""}${d.don && std && s.pic && s.b.some(b => b.k === "code") ? " coma" : ""}${d.dk && !d.don ? " dk" : ""}${d.don ? " don" : ""}${d.don && s.k === "quiz" && s.pic ? " kem" : ""} m-${mode}" data-sid="${esc(s.id)}" style="--z:${s.z || 1}">${d.don ? nenDon(s.k === "sec" || s.k === "cover") : nenSvg(s.k === "cover" || s.k === "sec" ? "bia" : frame)}${(body[s.k] || body.std)()}${dai}${chan}</section>`;
}
/* Dựng slide vào một phần tử, gắn hình minh hoạ, ảnh, rồi cho chữ vừa khung */
function mount(box, d, s, mode, me) { box.innerHTML = slideHtml(d, s, mode, me); const el = box.firstElementChild; $$("[data-demo]", el).forEach(x => DEMOS[x.dataset.demo]?.(x)); $$("[data-img]", el).forEach(i => Img.into(i)); fit(el); return el; }

/* ---- Cho chữ vừa khung ----
   Mỗi vùng có một hệ số cỡ chữ. Bắt đầu từ cỡ thiết kế nhân với cỡ người dùng chọn, tìm số lớn nhất không bị tràn. */
const tran = (...els) => els.some(e => e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 && !e.matches(".hero")));
const lot = e => { if (!e) return false; const g = getComputedStyle(e), tinh = g.position === "static", day = (tinh ? e.offsetTop : 0) + e.clientHeight - parseFloat(g.paddingBottom) + 1, ben = (tinh ? e.offsetLeft : 0) + e.clientWidth - parseFloat(g.paddingRight) + 1; for (const c of e.children) if (c.offsetHeight && c.nodeName !== "svg" && c.nodeName !== "FOOTER" && c.nodeName !== "NAV" && !c.matches(".pic") && (c.offsetTop + c.offsetHeight > day || c.offsetLeft + c.offsetWidth > ben || tran(c))) return true; return false; }; // có con nào lấn ra ngoài lề không
function vua(el, name, lo, hi, over) { const put = v => el.style.setProperty(name, v.toFixed(3)); put(hi); if (!over()) return hi; put(lo); if (over()) return 0; let a = lo, b = hi; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; put(m); over() ? b = m : a = m; } put(a); return a; }
function fit(el) {
  if (!el || !el.offsetWidth) return; const z = parseFloat(el.style.getPropertyValue("--z")) || 1, bd = $(".bd", el), pn = $(".pn", el), cd = $(".code", el); let ok = true;
  if (pn) ok = !!vua(pn, "--kp", .5, 1, () => lot(pn));
  if (bd && cd && el.matches(".coma")) { // mã bên trái, tranh và màn hình bên phải: mỗi bên một cỡ chữ
    const k = vua(bd, "--k", .5, 1.6 * z, () => lot(bd) || tran($("pre", cd))); ok = !!k && !!vua(bd, "--ki", .5, 1.25 * z, () => tran($(".scr", cd)) || lot($(".scr", cd))) && ok;
  } else if (bd && cd) { // mã: thử cỡ chữ từ lớn xuống, ô kết quả nằm dưới hoặc nằm bên phải, lấy cỡ lớn nhất còn vừa
    const pre = $("pre", cd), many = [true, false]; let best = 0, wide = many[0];
    for (const w of many) { cd.classList.toggle("wide", w); const k = vua(bd, "--k", .5, 1.3 * z, () => lot(bd) || tran(pre, ...$$(".io>div", cd))); if (k > best + .05) { best = k; wide = w; } }
    cd.classList.toggle("wide", wide); ok = !!best && ok; bd.style.setProperty("--k", (best || .5).toFixed(3));
  } else if (bd) for (const n of $$(".node p", bd)) for (let v = 1; v > .55; v -= .08) { n.style.setProperty("--n", v); if (!tran(n.parentNode)) break; }
  if (cd) ; else if (bd) ok = !!vua(bd, "--k", .5, (el.matches(".don:has(.fix)") ? 1.6 : 1.25) * z, () => lot(bd) || tran(...$$(".fix pre,.cards>div,.vs>div,.list>li,.flow>div,.note,.big,td", bd))) && ok;
  else ok = !!vua(el, "--k", .5, z, () => lot(el) || tran(...$$(".cv,.gi,.ask,.opt,.tf li,.ex", el)));
  el.classList.toggle("tight", !ok); return ok;
}

/* Hình nhỏ của một slide, tự co theo bề rộng ô chứa nó. inert: các nút bên trong không nhận bấm hay phím Tab. */
const roNho = new ResizeObserver(a => a.forEach(e => e.contentRect.width && e.target.style.setProperty("--m", e.contentRect.width / W)));
function hinhNho(box, d, s, mode = "thumb") { box.classList.add("mini"); box.inert = true; mount(box, d, s, mode, Kho.ho); box.style.setProperty("--m", box.clientWidth / W || .15); roNho.observe(box); return box; }
