"use strict";
// Mỗi hình minh hoạ là một hàm nhận phần tử khung và tự dựng nội dung bên trong.
const btns = (names, on = 0) => `<div class="row">${names.map((n, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === on}">${n}</button>`).join("")}</div>`;
const pick = (el, fn) => $$("[data-i]", el).forEach(b => b.onclick = () => { $$("[data-i]", el).forEach(x => x.setAttribute("aria-pressed", x === b)); fn(+b.dataset.i); });
const drag = (svg, fn) => { let id = null; svg.onpointerdown = e => { id = e.target.dataset.d ?? null; if (id !== null) svg.setPointerCapture(e.pointerId); };
  svg.onpointermove = e => { if (id === null) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); fn(id, p.x, p.y); }; svg.onpointerup = svg.onpointercancel = () => id = null; };
let soHinh = 0;
const DEMOS = {
  units(el) {
    const u = [["bit", "0 hoặc 1"], ["byte", "8 bit, đủ cho một chữ cái"], ["KB", "1024 byte, khoảng nửa trang chữ"], ["MB", "1024 KB, một bức ảnh nén"], ["GB", "1024 MB, một bộ phim"], ["TB", "1024 GB, một ổ cứng"]];
    el.innerHTML = `<div class="unit">${u.map(([a, b], i) => `<div><b>${a}</b><p><i style="width:${4 + i * 9}%;animation-delay:${i * .14}s"></i>${b}</p></div>`).join("")}</div><small>Độ dài thanh chỉ để so thứ tự, không theo tỉ lệ thật.</small>`;
  },
  bin(el) {
    let n = 19;
    el.innerHTML = `<div class="bits">${[7, 6, 5, 4, 3, 2, 1, 0].map(b => `<div><button data-b="${b}"></button><small>${2 ** b}</small></div>`).join("")}</div><p class="res" role="status"></p><div class="row"><button class="btn" id="dPlus">Cộng 1</button><button class="btn" id="dZero">Tắt hết</button></div>`;
    const draw = () => { $$("[data-b]", el).forEach(b => { const on = n >> b.dataset.b & 1; b.textContent = on; b.classList.toggle("on", !!on); b.setAttribute("aria-label", `Bit ${2 ** b.dataset.b}: ${on}`); });
      const p = [7, 6, 5, 4, 3, 2, 1, 0].filter(b => n >> b & 1).map(b => 2 ** b); $(".res", el).textContent = (p.length > 1 ? p.join(" + ") + " = " : "") + n; };
    $$("[data-b]", el).forEach(b => b.onclick = () => { n ^= 1 << b.dataset.b; draw(); });
    $("#dPlus", el).onclick = () => { n = (n + 1) % 256; draw(); }; $("#dZero", el).onclick = () => { n = 0; draw(); }; draw();
  },
  ascii(el) {
    el.innerHTML = `<input type="text" id="dText" value="Việt 10" maxlength="14" aria-label="Chữ cần mã hoá"><div class="cells"></div><p class="res" role="status"></p>`;
    const inp = $("input", el), enc = new TextEncoder();
    const draw = () => { const s = [...inp.value.normalize("NFC")]; $(".cells", el).innerHTML = s.map(c => { const b = enc.encode(c).length; return `<span class="${b > 1 ? "on" : ""}">${c === " " ? "␣" : esc(c)}<small>U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}</small><small>${b} byte</small></span>`; }).join("");
      $(".res", el).textContent = `${s.length} kí tự, ${enc.encode(s.join("")).length} byte`; };
    inp.oninput = draw; draw();
  },
  logic(el) {
    let a = 1, b = 0, op = 0; const F = [(a, b) => a & b, (a, b) => a | b, (a, b) => a ^ b, a => 1 - a], N = ["AND", "OR", "XOR", "NOT"];
    el.innerHTML = btns(N) + `<svg viewBox="0 0 520 190" width="760" role="img" aria-label="Mạch lôgic"><path id="wa" d="M90 55H210" stroke-width="8"/><path id="wb" d="M90 135H210" stroke-width="8"/><path id="wo" d="M320 95H410" stroke-width="8"/><rect x="205" y="25" width="120" height="140" rx="14" fill="var(--c)"/><text id="nm" x="265" y="104" text-anchor="middle" font-size="26" font-weight="700" fill="var(--on)"></text><path id="bulb" d="M450 45a42 42 0 0 0-22 78v18h44v-18a42 42 0 0 0-22-78z"/><path d="M432 148h36M436 158h28" stroke="var(--mut)" stroke-width="6" stroke-linecap="round"/><text id="ro" x="450" y="102" text-anchor="middle" font-size="28" font-weight="700" fill="#1c1530"></text></svg><div class="row"><button class="btn" id="dA"></button><button class="btn" id="dB"></button><span class="res" role="status"></span></div>`;
    const draw = () => { const r = F[op](a, b), w = x => x ? "var(--c)" : "var(--line)"; $("#wa", el).style.stroke = w(a); $("#wb", el).style.stroke = w(b); $("#wb", el).style.opacity = op === 3 ? 0 : 1; $("#wo", el).style.stroke = w(r); $("#bulb", el).style.fill = r ? "#ff6b47" : "#b9bdd2";
      $("#nm", el).textContent = N[op]; $("#ro", el).textContent = r; const A = $("#dA", el), B = $("#dB", el); A.textContent = "A = " + a; B.textContent = "B = " + b; A.classList.toggle("on", !!a); B.classList.toggle("on", !!b); B.hidden = op === 3; $(".res", el).textContent = op === 3 ? `NOT ${a} = ${r}` : `${a} ${N[op]} ${b} = ${r}`; };
    pick(el, i => { op = i; draw(); }); $("#dA", el).onclick = () => { a ^= 1; draw(); }; $("#dB", el).onclick = () => { b ^= 1; draw(); }; draw();
  },
  wave(el) {
    el.innerHTML = `<svg viewBox="0 0 800 230" width="1100" role="img" aria-label="Sóng âm và các mẫu"></svg><label>Số mẫu <input type="range" id="dN" min="6" max="80" value="14"><b class="num"></b></label>`;
    const f = x => 115 - 60 * Math.sin(x / 800 * 12) - 32 * Math.sin(x / 800 * 31), r = $("input", el);
    const draw = () => { const n = +r.value, w = 800 / n; let c = "M"; for (let x = 0; x <= 800; x += 4) c += `${x} ${f(x).toFixed(1)} `; $(".num", el).textContent = n;
      $("svg", el).innerHTML = Array.from({ length: n }, (_, i) => { const y = Math.round(f(i * w + w / 2) / 14) * 14; return `<rect x="${i * w + .5}" y="${Math.min(y, 115)}" width="${w - 1}" height="${Math.max(3, Math.abs(115 - y))}" fill="var(--c)" opacity=".75"/>`; }).join("") + `<path d="${c}" fill="none" stroke="var(--ink)" stroke-width="4"/>`; };
    r.oninput = draw; draw();
  },
  rgb(el) {
    el.innerHTML = `<div class="rgbx"><div class="sw"></div><div>${[["Đỏ (R)", 255], ["Lục (G)", 132], ["Lam (B)", 38]].map(([n, v], i) => `<label><span style="width:4.6em">${n}</span><input type="range" id="dC${i}" min="0" max="255" value="${v}"><b class="num"></b></label>`).join("")}<div class="row" style="margin-top:.8em"><button class="btn" data-c="255,255,0">Vàng</button><button class="btn" data-c="255,255,255">Trắng</button><button class="btn" data-c="0,0,0">Đen</button></div></div></div>`;
    const r = $$("input", el), draw = () => { const v = r.map(x => +x.value); $$(".num", el).forEach((b, i) => b.textContent = v[i]); const s = $(".sw", el); s.style.background = `rgb(${v})`; s.style.color = v[0] * .3 + v[1] * .59 + v[2] * .11 > 140 ? "#1c1530" : "#fff"; s.textContent = "#" + v.map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase(); };
    r.forEach(x => x.oninput = draw); $$("[data-c]", el).forEach(b => b.onclick = () => { b.dataset.c.split(",").forEach((v, i) => r[i].value = v); draw(); }); draw();
  },
  net(el) {
    el.innerHTML = `<svg viewBox="0 0 800 260" width="1000" role="img" aria-label="Gói tin đi qua mạng"><g stroke="var(--line)" stroke-width="6" fill="none"><path d="M90 130 280 60 520 60 710 130M90 130 280 200 520 200 710 130M280 60 520 200M280 200 520 60"/></g>${[[280, 60], [520, 60], [280, 200], [520, 200]].map(([x, y]) => `<rect x="${x - 34}" y="${y - 20}" width="68" height="40" rx="8" fill="var(--c)"/><path d="M${x - 18} ${y - 20}v-16M${x + 18} ${y - 20}v-16" stroke="var(--c)" stroke-width="5"/><circle cx="${x - 14}" cy="${y}" r="4" fill="var(--on)"/><circle cx="${x + 2}" cy="${y}" r="4" fill="var(--on)"/>`).join("")}${[90, 710].map(x => `<rect x="${x - 50}" y="90" width="100" height="70" rx="8" fill="var(--ink)"/><rect x="${x - 42}" y="98" width="84" height="54" fill="var(--bg)"/><path d="M${x - 30} 172h60" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/>`).join("")}<text x="90" y="133" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)">CHÀO</text><text id="to" x="710" y="133" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)"></text><g id="pk"></g></svg><button class="btn on" id="dSend">Gửi tin nhắn</button><p role="status">Bốn gói có thể đi bốn đường khác nhau.</p>`;
    const R = ["90 130 280 60 520 60 710 130", "90 130 280 200 520 200 710 130", "90 130 280 60 520 200 710 130", "90 130 280 200 520 60 710 130"].map(s => s.split(" ").map(Number)), b = $("#dSend", el);
    b.onclick = () => { b.disabled = true; $("#to", el).textContent = ""; const got = ["_", "_", "_", "_"], t0 = performance.now(), dur = [2100, 2700, 2400, 3100];
      $("#pk", el).innerHTML = [..."CHÀO"].map(c => `<g><rect x="-17" y="-17" width="34" height="34" rx="5" fill="#ff6b47" stroke="#1c1530" stroke-width="2"/><text y="7" text-anchor="middle" font-size="20" font-weight="700" fill="#1c1530">${c}</text></g>`).join("");
      const g = $$("#pk g", el), go = t => { if (!el.isConnected) return; let left = 0; g.forEach((n, i) => { const p = Math.min(1, Math.max(0, (t - t0 - i * 220) / dur[i])), q = Math.min(2.9999, p * 3), k = q | 0, f = q - k, r = R[i], x = r[k * 2] + (r[k * 2 + 2] - r[k * 2]) * f, y = r[k * 2 + 1] + (r[k * 2 + 3] - r[k * 2 + 1]) * f; n.setAttribute("transform", `translate(${x} ${y})`); if (p >= 1) { n.style.display = "none"; got[i] = "CHÀO"[i]; } else left++; });
        $("#to", el).textContent = got.join(""); if (left) requestAnimationFrame(go); else { b.disabled = false; b.textContent = "Gửi lại"; $("[role=status]", el).textContent = "Máy nhận ghép các gói theo đúng thứ tự."; } }; requestAnimationFrame(go); };
  },
  pass(el) {
    el.innerHTML = `<input type="text" id="dTry" value="tinhoc10" autocomplete="off" spellcheck="false" aria-label="Mật khẩu bịa ra để thử"><div class="meter"><i></i></div><p class="res" role="status"></p><div class="checks"></div>`;
    const T = [["Từ 12 kí tự", s => [...s].length >= 12], ["Có chữ thường", s => /\p{Ll}/u.test(s)], ["Có chữ in hoa", s => /\p{Lu}/u.test(s)], ["Có chữ số", s => /\d/.test(s)], ["Có kí tự đặc biệt", s => /[^\p{L}\d]/u.test(s)], ["Không quá dễ đoán", s => s && !/1234|abc|password|qwerty|matkhau|tinhoc|(.)\1\1/i.test(s)]], i = $("input", el);
    const draw = () => { const r = T.map(t => !!t[1](i.value)), n = r.filter(Boolean).length; $(".checks", el).innerHTML = T.map((t, k) => `<span class="${r[k] ? "y" : ""}"><i></i>${t[0]}${r[k] ? " (đạt)" : ""}</span>`).join(""); $(".meter i", el).style.width = n / 6 * 100 + "%"; $(".res", el).textContent = n === 6 ? "Mạnh" : r[0] && r[5] ? "Khá" : "Yếu"; }; i.oninput = draw; draw();
  },
  zoom(el) {
    const u = ++soHinh;
    el.innerHTML = `<svg viewBox="0 0 800 300" width="1000" role="img" aria-label="So sánh vectơ và điểm ảnh"><defs><clipPath id="zl${u}"><rect x="20" y="10" width="360" height="240" rx="12"/></clipPath><clipPath id="zr${u}"><rect x="420" y="10" width="360" height="240" rx="12"/></clipPath></defs><rect x="20" y="10" width="360" height="240" rx="12" fill="var(--bg)"/><rect x="420" y="10" width="360" height="240" rx="12" fill="var(--bg)"/><g clip-path="url(#zl${u})"><g id="za"><path d="M-40 34A46 46 0 1 1 40 34Z" fill="var(--c)"/><circle cx="-15" cy="-4" r="7" fill="var(--bg)"/><circle cx="15" cy="-4" r="7" fill="var(--bg)"/></g></g><g clip-path="url(#zr${u})"><g id="zb"></g></g><text x="200" y="284" text-anchor="middle" font-size="22" font-weight="600" fill="var(--ink)">Vectơ</text><text x="600" y="284" text-anchor="middle" font-size="22" font-weight="600" fill="var(--ink)">Điểm ảnh</text></svg><label>Phóng to <input type="range" id="dZ" min="1" max="8" step=".1" value="1"><b class="num"></b></label>`;
    let h = ""; const q = 4; for (let y = -48; y < 40; y += q) for (let x = -48; x < 48; x += q) { const u = x + q / 2, v = y + q / 2, eye = Math.hypot(Math.abs(u) - 15, v + 4) < 7; if (Math.hypot(u, v - 11) < 46 && v < 34 && !eye) h += `<rect x="${x}" y="${y}" width="${q + .1}" height="${q + .1}" fill="var(--c)"/>`; } $("#zb", el).innerHTML = h;
    const r = $("input", el), draw = () => { const z = +r.value; $(".num", el).textContent = z.toFixed(1).replace(".", ",") + " lần"; const o = (z - 1) / 7; ["200", "600"].forEach((cx, i) => $(i ? "#zb" : "#za", el).setAttribute("transform", `translate(${cx} 130) scale(${z * 1.6}) translate(${-30 * o} ${10 * o})`)); }; r.oninput = draw; draw();
  },
  shape(el) {
    const u = ++soHinh;
    const N = ["Hợp", "Hiệu", "Giao", "Loại trừ"], T = ["Union: gộp thành một hình", "Difference: hình dưới trừ hình trên", "Intersection: chỉ giữ phần chung", "Exclusion: bỏ phần chung"];
    el.innerHTML = btns(N, 1) + `<svg viewBox="0 0 520 250" width="720" role="img" aria-label="Phép toán hình"><defs><mask id="m0${u}"><rect width="520" height="250" fill="#000"/><circle cx="205" cy="125" r="100" fill="#fff"/></mask><mask id="m1${u}"><rect width="520" height="250" fill="#fff"/><circle cx="305" cy="125" r="100" fill="#000"/></mask><mask id="m2${u}"><rect width="520" height="250" fill="#fff"/><circle cx="205" cy="125" r="100" fill="#000"/></mask></defs><g id="sh" fill="var(--c)"></g><g fill="none" stroke="var(--mut)" stroke-width="2.5" stroke-dasharray="7 6"><circle cx="205" cy="125" r="100"/><circle cx="305" cy="125" r="100"/></g></svg><p class="res" role="status"></p>`;
    const A = x => `<circle cx="205" cy="125" r="100" ${x}/>`, B = x => `<circle cx="305" cy="125" r="100" ${x}/>`, G = [A("") + B(""), A(`mask="url(#m1${u})"`), B(`mask="url(#m0${u})"`), A(`mask="url(#m1${u})"`) + B(`mask="url(#m2${u})"`)];
    const draw = i => { $("#sh", el).innerHTML = G[i]; $(".res", el).textContent = T[i]; }; pick(el, draw); draw(1);
  },
  bezier(el) {
    const p = { a: [90, 210], b: [230, 40], c: [560, 60], d: [710, 200] };
    el.innerHTML = `<svg viewBox="0 0 800 260" width="1050" role="img" aria-label="Đường cong Bézier kéo được"></svg><div class="row"><button class="btn" id="dS">Hình chữ S</button><button class="btn" id="dL">Đường thẳng</button></div>`; const svg = $("svg", el);
    const draw = () => { const { a, b, c, d } = p; svg.innerHTML = `<path d="M${a}L${b}M${d}L${c}" stroke="var(--mut)" stroke-width="3" stroke-dasharray="6 6"/><path d="M${a}C${b} ${c} ${d}" fill="none" stroke="var(--c)" stroke-width="10" stroke-linecap="round"/>${[a, d].map(q => `<rect x="${q[0] - 12}" y="${q[1] - 12}" width="24" height="24" fill="var(--ink)"/>`).join("")}<circle data-d="b" cx="${b[0]}" cy="${b[1]}" r="20" fill="var(--deep)" style="cursor:grab"/><circle data-d="c" cx="${c[0]}" cy="${c[1]}" r="20" fill="var(--deep)" style="cursor:grab"/><text x="90" y="250" text-anchor="middle" font-size="18" fill="var(--ink)">Điểm neo</text><text x="710" y="240" text-anchor="middle" font-size="18" fill="var(--ink)">Điểm neo</text>`; };
    drag(svg, (id, x, y) => { p[id] = [Math.max(20, Math.min(780, x)) | 0, Math.max(20, Math.min(225, y)) | 0]; draw(); });
    $("#dS", el).onclick = () => { p.b = [380, 20]; p.c = [420, 225]; draw(); }; $("#dL", el).onclick = () => { p.b = [297, 207]; p.c = [503, 203]; draw(); }; draw();
  },
  range(el) {
    el.innerHTML = `<div class="row">${[["start", 1], ["stop", 10], ["step", 2]].map(([n, v]) => `<label>${n} <input type="number" id="d_${n}" value="${v}" min="-20" max="30"></label>`).join("")}</div><p class="res mono" role="status"></p><div class="cells"></div>`;
    const I = $$("input", el), draw = () => { const [a, b, s] = I.map(i => parseInt(i.value) || 0), r = []; if (s) for (let x = a; s > 0 ? x < b : x > b; x += s) if (r.push(x) >= 60) break; $(".res", el).textContent = `range(${a}, ${b}, ${s})`;
      const lo = Math.min(a, b), hi = Math.min(Math.max(a, b), lo + 30); $(".cells", el).innerHTML = !s ? "step phải khác 0" : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(x => `<span class="${r.includes(x) ? "on" : ""}">${x}${x === b ? "<small>dừng</small>" : ""}</span>`).join("") + (r.length ? "" : "<p>Dãy rỗng: vòng lặp không chạy lần nào.</p>"); };
    I.forEach(i => i.oninput = draw); draw();
  },
  slice(el) {
    const s = "TIN HỌC 10"; el.innerHTML = `<div class="cells"></div><div class="row"><label>a <input type="number" id="dSa" min="0" max="10" value="4"></label><label>b <input type="number" id="dSb" min="0" max="10" value="7"></label></div><p class="res mono" role="status"></p>`;
    const I = $$("input", el), draw = () => { const [a, b] = I.map(i => Math.max(0, Math.min(10, parseInt(i.value) || 0))); $(".cells", el).innerHTML = [...s].map((c, i) => `<span class="${i >= a && i < b ? "on" : ""}">${c === " " ? "␣" : c}<small>${i}</small></span>`).join(""); $(".res", el).textContent = `s[${a}:${b}] = "${a < b ? s.slice(a, b) : ""}"`; }; I.forEach(i => i.oninput = draw); draw();
  },
  knn(el) {
    const P = [[110, 70, 0], [170, 120, 0], [90, 160, 0], [220, 60, 0], [200, 190, 0], [560, 90, 1], [640, 150, 1], [500, 190, 1], [600, 220, 1], [680, 70, 1]], N = []; let near = [];
    el.innerHTML = `<svg viewBox="0 0 760 280" width="1000" role="img" aria-label="Bản đồ phân loại táo và chuối" style="cursor:crosshair"></svg><p class="res" role="status">Hai nhóm: táo (tròn), chuối (vuông)</p><button class="btn" id="dClr">Xoá điểm đã thêm</button>`; const svg = $("svg", el);
    const m = ([x, y, k], n) => k ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="#ff6b47" stroke="#1c1530" stroke-width="${n ? 5 : 2}"/>` : `<circle cx="${x}" cy="${y}" r="14" fill="var(--c)" stroke="var(--ink)" stroke-width="${n ? 5 : 2}"/>`;
    const draw = () => svg.innerHTML = `<rect width="760" height="280" rx="14" fill="var(--bg)"/>${near.map(q => `<path d="M${q[0]} ${q[1]}L${N.at(-1)[0]} ${N.at(-1)[1]}" stroke="var(--mut)" stroke-width="3" stroke-dasharray="6 5"/>`).join("")}${P.map(q => m(q)).join("")}${N.map(q => m(q, 1)).join("")}<text x="20" y="266" font-size="17" fill="var(--mut)">Ngắn</text><text x="740" y="266" text-anchor="end" font-size="17" fill="var(--mut)">Dài</text>`;
    svg.onclick = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); near = [...P].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y)).slice(0, 3); const c = near.filter(q => q[2]).length; N.push([p.x, p.y, c > 1 ? 1 : 0]); $(".res", el).textContent = `${c > 1 ? "Chuối" : "Táo"}: ${Math.max(c, 3 - c)} trong 3 điểm gần nhất`; draw(); };
    $("#dClr", el).onclick = () => { N.length = 0; near = []; $(".res", el).textContent = "Hai nhóm: táo (tròn), chuối (vuông)"; draw(); }; draw();
  },
  prompt(el) {
    const T = [["Nhiệm vụ", "Giải thích vòng lặp while trong Python."], ["Bối cảnh", "Mình là học sinh lớp 10, đã học vòng lặp for."], ["Yêu cầu", "Dùng một ví dụ đời thường và một đoạn mã dưới 6 dòng."], ["Định dạng", "Trình bày thành 3 ý ngắn, cuối cùng cho 2 câu hỏi tự kiểm tra."]], on = [1, 0, 0, 0];
    el.innerHTML = `<div class="row">${T.map((t, i) => `<button class="btn" data-p="${i}">${t[0]}</button>`).join("")}</div><p class="pr" role="status"></p>`;
    const draw = () => { $$("[data-p]", el).forEach((b, i) => b.setAttribute("aria-pressed", !!on[i])); $(".pr", el).innerHTML = T.map((t, i) => on[i] ? `<span><mark>${t[1]}</mark> </span>` : "").join("") || "Câu lệnh đang trống."; }; $$("[data-p]", el).forEach((b, i) => b.onclick = () => { on[i] ^= 1; draw(); }); draw();
  }
};
