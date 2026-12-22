"use strict";
/* Trình chiếu. Slide là HTML khổ 1280×720 phóng cho vừa màn hình. Mảng màu và hình lớn vẽ trên một canvas phủ kín màn hình,
   nên màn hình khổ nào cũng không có viền đen, và khi sang slide khác thì các ô vuông tự chạy về chỗ mới. */
const Chieu = (() => {
  const el = $("#chieu"), cv = $("#field"), x = cv.getContext("2d"), host = $("#cS"), ease = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
  let d = null, n = 0, root = null, st = [], buoc = 0, het = mini.get("het", false), ma = null, cau = null, khuon = "f", vao = null, tuFull = false;

  /* ---- Mảng màu ----
     Mỗi ô lưới có một độ phủ từ 0 đến 1. Sang khung khác thì từng ô đổi dần từ độ phủ cũ (A) sang độ phủ mới (B), ô nào chậm bao lâu nằm trong D. */
  let vw = 0, vh = 0, k = 1, ox = 0, oy = 0, s = S, i0 = 0, i1 = 0, j0 = 0, j1 = 0, A, B, D, tE = -1e9, tP = -1e9, ps = [], spec = "", raf = 0, C = ["#000", "#fff", "#fff", "#fff"], sao = false;
  const tron = c => c <= .06 ? 0 : c > .55 ? 1 : c, phuO = (f, i, j) => f === "f" ? 1 : f === "l" ? i < 0 ? 1 : tron(cell(FR.l.E, FR.l.b, i, j)) : j < 0 ? 1 : tron(cell(FR.t.E, FR.t.b, j, i));
  const luc = (q, t) => { const p = (t - tE - D[q]) / 420; return p >= 1 ? B[q] : p <= 0 ? A[q] : A[q] + (B[q] - A[q]) * ease(p); };
  function coMan() {
    const m = Math.min(2, devicePixelRatio || 1); vw = el.clientWidth; vh = el.clientHeight; k = Math.min(vw / W, vh / H); ox = (vw - W * k) / 2; oy = (vh - H * k) / 2; s = S * k; i0 = -Math.ceil(ox / s); i1 = W / S - i0; j0 = -Math.ceil(oy / s); j1 = H / S - j0; const c = (i1 - i0) * (j1 - j0); A = new Float32Array(c); B = new Float32Array(c); D = new Float32Array(c);
    cv.width = vw * m; cv.height = vh * m; x.setTransform(m, 0, 0, m, 0, 0); host.style.transform = `translate(${ox}px,${oy}px) scale(${k})`; coBut();
  }
  function denKhung(f, ngay) { const t = performance.now(); let q = 0; for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++, q++) { const a = luc(q, t), b = phuO(f, i, j), xa = f === "t" || khuon === "t" ? clamp(0, 1, j / 36) : clamp(0, 1, i / 64); A[q] = ngay ? b : a; B[q] = b; D[q] = (b > a ? xa : 1 - xa) * 280 + hash(i, j) * 170; } khuon = f; tE = ngay ? -1e9 : t; }
  const hat = (p, t) => { const v = ease(clamp(0, 1, (t - tP - p.d) / 560)); return { x: p.x0 + (p.x1 - p.x0) * v, y: p.y0 + (p.y1 - p.y0) * v - Math.sin(v * Math.PI) * p.l, s: p.s0 + (p.s1 - p.s0) * v, c: v < .5 ? p.c0 : p.c1 }; };
  /* Hình lớn: các điểm của hình cũ bay tới vị trí của hình mới */
  function nham(sp, ngay) {
    spec = sp; let T = []; const o = $(".pic", root); if (o?.offsetWidth && sp && sp[0] !== "#") { const r = o.getBoundingClientRect(), g = el.getBoundingClientRect(), p = pic(sp), w = Math.max(12, p.w), h = Math.max(12, p.h), q = Math.min(r.width / w, r.height / h), X = r.left - g.left + (r.width - w * q) * (khuon === "l" ? 0 : khuon === "t" ? 1 : .5) + (w - p.w) / 2 * q, Y = r.top - g.top + (r.height - h * q) * (khuon === "l" ? 1 : .5) + (h - p.h) / 2 * q; T = p.on.map(([a, b, c]) => ({ x: X + (a + .5) * q, y: Y + (b + .5) * q, s: q * .9, c })); }
    const t = performance.now(), cu = ngay ? [] : ps.map(p => hat(p, t)).filter(p => p.s > .5), khoa = p => p.x + p.y * .6; cu.sort((a, b) => khoa(a) - khoa(b)); T.sort((a, b) => khoa(a) - khoa(b)); const m = Math.max(cu.length, T.length), g = T[T.length >> 1] || { x: 0, y: 0 }; ps = [];
    for (let i = 0; i < m; i++) { const a = cu.length ? cu[Math.floor(i * cu.length / m)] : { x: g.x + (hash(i, 1) - .5) * vw * .4, y: g.y + (hash(i, 2) - .5) * vh * .6, s: 0, c: 1 }, b = T.length ? T[Math.floor(i * T.length / m)] : { x: a.x, y: a.y, s: 0, c: a.c }; ps.push({ x0: a.x, y0: a.y, s0: a.s, c0: a.c, x1: b.x, y1: b.y, s1: b.s, c1: b.c, d: hash(i, 3) * 170, l: (hash(i, 4) - .3) * s * 2.2 }); }
    tP = ngay === 1 || calm.matches ? -1e9 : t; nhip();
  }
  function veNen(t) {
    x.clearRect(0, 0, vw, vh); x.fillStyle = C[0]; let q = 0; const day = new Uint8Array(A.length);
    for (let j = j0; j < j1; j++) { let mo = null; const y0 = Math.round(oy + j * s), y1 = Math.round(oy + (j + 1) * s), xong = i => { if (mo !== null) { const a = Math.round(ox + mo * s); x.fillRect(a, y0, Math.round(ox + i * s) - a, y1 - y0); mo = null; } }; for (let i = i0; i < i1; i++, q++) { const v = luc(q, t); if (v > .985) { day[q] = 1; if (mo === null) mo = i; continue; } xong(i); if (v > .02) { const c = s * v, o = (s - c) / 2; x.fillRect(ox + i * s + o, oy + j * s + o, c, c); } } xong(i1); }
    x.fillStyle = C[1]; q = 0; const z = khuon === "f" ? 1 : .55; for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++, q++) { if (!day[q]) continue; const h = hash(i + 9, j + 4), a = (.03 + h * .09) * (khuon === "f" ? clamp(0, 1, i / 64) : khuon === "l" ? clamp(0, 1, j / 36) : .6) * z * (sao ? 1 + .55 * Math.sin(t / 800 + h * 9) : 1); if (a < .004) continue; const c = s * (.4 + h * .2); x.globalAlpha = a; x.fillRect(ox + i * s + (s - c) / 2, oy + j * s + (s - c) / 2, c, c); }
    x.globalAlpha = 1; for (const p of ps) { const o = hat(p, t); if (o.s < .4) continue; x.fillStyle = C[o.c + 1]; x.fillRect(o.x - o.s / 2, o.y - o.s / 2, o.s, o.s); }
  }
  const nhip = () => { if (!raf) raf = requestAnimationFrame(t => { raf = 0; if (el.hidden) return; veNen(t); if (t - tE < 900 || t - tP < 760 || (sao && !calm.matches)) nhip(); }); };

  /* ---- Một slide ---- */
  function ve(nguoc, nhay) {
    const o = d.s[n], cu = khuon; ma = cau = null; host.innerHTML = ""; root = mount(host, d, o, "show", Kho.ho); const f = o.k === "std" ? o.fr || "l" : "f"; el.className = d.cls; el.style.background = root.classList.contains("cd") ? "#12142b" : cssv(root, "--bg")[0]; el.classList.toggle("nenToi", root.classList.contains("cd") || !!d.dk); C = cssv(root, "--c", "--on", "--px", "--pa"); sao = o.k === "cover";
    root.classList.toggle("sau", cu === "f" && f !== "f" && !nhay); st = $$(".st", root);
    const e = $(".ex", root); if (e && !blank(o.e)) { e.hidden = false; e.classList.add("an"); fit(root); } const c = o.b?.find(b => b.k === "code"); if (c) ma = chayMa(c); if (o.k === "quiz") cau = tracNghiem(o); if (o.k === "tf") cau = dungSai(o); $$(".time", root).forEach((t, i) => gioCua(t, o.id + "." + i));
    buoc = nguoc || het ? st.length : Math.min(1, st.length); denKhung(f, nhay || calm.matches); hien(true); nham(luc_(), nhay ? 1 : 0); $("#cSo").textContent = `${n + 1}/${d.s.length}`; $("#cTien").style.transform = `scaleX(${(n + 1) / d.s.length})`; veBut(); App.hashChieu(d.id, n); nhip();
  }
  const luc_ = () => (het && buoc === st.length ? null : $("[data-pic] .px", st[buoc - 1] || document.createElement("i"))?.dataset.px) || d.s[n].pic || ""; // hình lớn đi theo ý vừa hiện
  const hien = lang => { st.forEach((e, i) => e.classList.toggle("off", i >= buoc)); if (!lang) { const p = luc_(); if (p !== spec) nham(p); } };
  function tiep() {
    if (el.classList.contains("den")) return den_(); if (buoc < st.length) { buoc++; return hien(); } if (cau?.tiep() || ma?.tiep()) return; if (n < d.s.length - 1) { n++; return ve(); } toast("Đã hết bài.", { act: "Thoát trình chiếu", fn: thoat });
  }
  function luiLai() { if (el.classList.contains("den")) return den_(); if (buoc > 1 && !het) { buoc--; return hien(); } if (n) { n--; ve(true); } }
  const toi = m => { m = clamp(0, d.s.length - 1, m); if (m !== n) { n = m; ve(); } }, den_ = () => el.classList.toggle("den");
  host.addEventListener("pointerover", e => { const p = e.pointerType === "mouse" && $("[data-pic] .px", e.target.closest(".st:not(.off)") || document.createElement("i"))?.dataset.px; if (p && p !== spec) nham(p); });

  /* ---- Câu hỏi ---- */
  function tracNghiem(o) {
    const a = $$(".opt", root), ex = $(".ex", root); let xong = false;
    const cham = i => { if (xong) return false; xong = true; for (const e of a) { const j = +e.dataset.it.slice(2); e.classList.add(j === o.a ? "right" : j === i ? "wrong" : "mo"); e.removeAttribute("tabindex"); } ex.classList.remove("an"); nham(i === o.a ? "smile" : "bulb"); if (i === o.a) phao(a.find(e => +e.dataset.it.slice(2) === i)); return true; };
    a.forEach(e => { const i = +e.dataset.it.slice(2); e.onclick = () => cham(i); e.onkeydown = q => { if (q.key === "Enter" || q.key === " ") { q.preventDefault(); q.stopPropagation(); cham(i); } }; }); return { tiep: () => cham(-1) };
  }
  function dungSai(o) {
    const a = $$(".tf li", root), ex = $(".ex", root), lo = (li, v) => { if (li.dataset.xong) return; li.dataset.xong = 1; const r = o.v[+li.dataset.it.slice(2)][1]; $$("[data-ds]", li).forEach(b => { const y = +b.dataset.ds; b.className = y === r ? "dg" : y === v ? "sg" : ""; b.disabled = true; }); if (v === r) phao(li); if (a.every(x => x.dataset.xong)) ex.classList.remove("an"); };
    $$("[data-ds]", root).forEach(b => { b.className = ""; b.onclick = () => lo(b.closest("li"), +b.dataset.ds); }); return { tiep: () => { const li = a.find(x => !x.dataset.xong); if (!li) return false; lo(li, -1); return true; } };
  }
  function phao(e) {
    if (calm.matches || !e) return; const r = e.getBoundingClientRect(); for (let i = 0; i < 30; i++) { const c = document.createElement("div"); c.className = "conf"; c.style.cssText = `left:${r.left + r.width * Math.random()}px;top:${r.top + r.height / 2}px;background:${["#ffd21f", "#fff", "#ff7fae", "#12c2c9", "#ff8426"][i % 5]}`; el.append(c); c.animate([{ transform: "none" }, { transform: `translate(${(Math.random() - .5) * 260}px,${-90 - Math.random() * 180}px)`, offset: .4, easing: "ease-in" }, { transform: `translate(${(Math.random() - .5) * 380}px,340px) rotate(200deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: "ease-out" }).onfinish = () => c.remove(); }
  }

  /* ---- Mã Python: chạy từng bước theo vết đã ghi, hoặc chạy thật khi người dùng tự nhập dữ liệu ---- */
  function chayMa(g) {
    let b = g, i = 0, hen = 0, cu = {}, da = false; const o = $(".code", root), dong = $$("pre div", o), out = $(".outp", o), N = () => b.steps.length; let vars = $(".vars", o);
    const ve = () => { const q = b.steps[i - 1], cuoi = i === N(); dong.forEach((r, j) => { const y = !!q && j === q[0] - 1; r.classList.toggle("now", y && !(cuoi && b.err)); r.classList.toggle("bad", y && cuoi && !!b.err); }); out.innerHTML = q ? esc([...b.out].slice(0, q[4]).join("")) + (cuoi && b.err ? `<em>${esc(b.err)}</em>` : "") : ""; const v = {}; if (q) { Object.assign(v, q[1]); for (const [a, c] of Object.entries(q[3])) v[q[2] + "()." + a] = c; } if (vars) vars.innerHTML = Object.entries(v).map(([a, c]) => `<span class="${cu[a] === c ? "" : "new"}"><b>${esc(a)}</b><i>${esc(c)}</i></span>`).join(""); cu = v; };
    const dat = () => { clearInterval(hen); i = 0; cu = {}; b = g; ve(); }, tatCa = () => { clearInterval(hen); if (!N()) return b.out || b.err ? out.innerHTML = esc(b.out) + (b.err ? `<em>${esc(b.err)}</em>` : "") : that([...(g.in || [])]); if (i === N()) { i = 0; cu = {}; } if (calm.matches) { i = N(); return ve(); } hen = setInterval(() => { if (!out.isConnected || i >= N()) return clearInterval(hen); i++; ve(); }, clamp(70, 420, 6000 / N())); };
    async function that(vao) { // chạy thật; chương trình đợi input() thì hiện ô nhập ngay trên màn hình đen
      clearInterval(hen); da = true; try { const r = await Py.run(g.src, vao, (t, p) => { if (out.isConnected) out.textContent = t === "nap" ? Py.chu(t, p) : ""; }); if (!out.isConnected) return; if (!r.thieu) { b = { ...g, ...r }; i = 0; cu = {}; if (b.steps.length && vars) return tatCa(); out.innerHTML = esc(r.out) + (r.err ? `<em>${esc(r.err)}</em>` : ""); return; } out.innerHTML = `${esc(r.out)}<input class="nhap" aria-label="Nhập dữ liệu rồi bấm Enter" autocomplete="off">`; const q = $("input", out); q.focus(); q.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") that([...vao, q.value]); else if (e.key === "Escape") dat(); }; } catch (e) { if (out.isConnected) out.innerHTML = `<em>${esc(e.message)}</em>`; }
    }
    $("[data-r=all]", o).onclick = tatCa; $("[data-r=no]", o).onclick = dat; const mot = $("[data-r=one]", o); mot.onclick = () => { clearInterval(hen); i = i >= N() ? 1 : i + 1; ve(); }; mot.hidden = !N(); if (coNhap(g.src)) { $(".row", o).insertAdjacentHTML("beforeend", `<button class="btn" data-r="thu">Nhập thử</button>`); $("[data-r=thu]", o).onclick = () => that([]); }
    if (N()) { let max = 0, x_ = N(); b.steps.forEach((q, j) => { const c = JSON.stringify([q[1], q[3]]).length; if (c >= max) { max = c; x_ = j + 1; } }); i = x_; ve(); out.innerHTML = esc(b.out) + (b.err ? `<em>${esc(b.err)}</em>` : ""); } else out.innerHTML = esc(b.out) + (b.err ? `<em>${esc(b.err)}</em>` : ""); fit(root); $$(".io>div", o).forEach(e => e.style.minHeight = e.offsetHeight + "px"); dat(); // đo theo lúc nhiều chữ nhất, để khi chạy khung không giật
    return { tiep() { if (da || i) return false; da = true; tatCa(); return true; } };
  }

  /* ---- Đồng hồ đếm ngược: vẫn chạy khi sang slide khác ---- */
  const gio = new Map(); let tieng = null;
  const conLai = g => g.den ? Math.max(0, (g.den - Date.now()) / 1000) : g.con;
  function gioCua(t, id) {
    let g = gio.get(id); if (!g) gio.set(id, g = { con: +t.dataset.min * 60, den: 0 }); g.t = t; const go = $("[data-t=go]", t); g.ve = () => { const v = Math.ceil(conLai(g)); if (g.cu !== v || !g.da) { g.cu = v; g.da = true; $(".clk", t).innerHTML = picSvg("=" + mmss(v)); } t.classList.toggle("run", !!g.den); t.classList.toggle("hot", v <= 10 && v < +t.dataset.min * 60); go.textContent = g.den ? "Tạm dừng" : v ? "Bắt đầu" : "Đặt lại"; }; g.da = false;
    go.onclick = () => { try { tieng ||= new AudioContext(); tieng.resume(); } catch {} if (g.den) { g.con = conLai(g); g.den = 0; } else if (conLai(g) > 0) g.den = Date.now() + g.con * 1000; else g.con = +t.dataset.min * 60; g.ve(); demGio(); }; $("[data-t=add]", t).onclick = () => { if (g.den) g.den += 60000; else g.con += 60; g.ve(); }; g.ve();
  }
  let hGio = 0; function demGio() { clearInterval(hGio); hGio = setInterval(() => { let chay = null; for (const g of gio.values()) { if (!g.den) continue; if (conLai(g) <= 0) { g.den = 0; g.con = 0; reo(); if (!g.t.isConnected) toast("Hết giờ.", { ms: 8000 }); } else chay = g; if (g.t.isConnected) g.ve(); } const c = $("#cGio"), an = !chay || chay.t.isConnected; c.hidden = an; if (!an) c.textContent = mmss(Math.ceil(conLai(chay))); if (!chay) clearInterval(hGio); }, 200); }
  function reo() { try { for (let i = 0; i < 3; i++) { const o = tieng.createOscillator(), g = tieng.createGain(), t = tieng.currentTime + i * .35; o.type = "square"; o.frequency.value = 880; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(tieng.destination); o.start(t); o.stop(t + .3); } } catch {} }

  /* ---- Bút viết lên slide: nét lưu theo toạ độ slide, nên đổi cỡ màn hình vẫn đúng chỗ ---- */
  const bang = $("#cVe"), y = bang.getContext("2d"), net = new Map(); let mauBut = "", dang = null;
  function coBut() { const m = Math.min(2, devicePixelRatio || 1); bang.width = vw * m; bang.height = vh * m; veBut(); }
  function veBut() { const m = Math.min(2, devicePixelRatio || 1); y.setTransform(m, 0, 0, m, 0, 0); y.clearRect(0, 0, vw, vh); y.setTransform(m * k, 0, 0, m * k, ox * m, oy * m); y.lineCap = y.lineJoin = "round"; for (const [c, p] of net.get(d?.s[n]?.id) || []) { y.strokeStyle = c; y.lineWidth = 5; y.beginPath(); p.forEach(([a, b], i) => i ? y.lineTo(a, b) : y.moveTo(a, b)); if (p.length === 1) y.lineTo(p[0][0] + .1, p[0][1]); y.stroke(); } $("#cTay").hidden = !(net.get(d?.s[n]?.id) || []).length; }
  const chonBut = c => { mauBut = mauBut === c ? "" : c; el.classList.toggle("but", !!mauBut); $$("[data-but]", el).forEach(b => b.setAttribute("aria-pressed", b.dataset.but === mauBut)); };
  const diem = e => [(e.clientX - ox) / k, (e.clientY - oy) / k].map(v => Math.round(v * 10) / 10);
  bang.onpointerdown = e => { if (!mauBut) return; e.preventDefault(); bang.setPointerCapture(e.pointerId); const id = d.s[n].id; if (!net.has(id)) net.set(id, []); net.get(id).push(dang = [mauBut, [diem(e)]]); veBut(); }; bang.onpointermove = e => { if (dang) { dang[1].push(diem(e)); veBut(); } }; bang.onpointerup = bang.onpointercancel = () => dang = null; $("#cTay").onclick = () => { net.delete(d.s[n].id); veBut(); };

  /* ---- Lưới mọi slide ---- */
  function luoi() { const b = $("#cLuoi"); b.hidden = !b.hidden; if (b.hidden) return; b.innerHTML = `<div class="luoi">${d.s.map((s, i) => `<button class="ch${i === n ? " on" : ""}" data-n="${i}" aria-label="Slide ${i + 1}"><div class="mini"></div><span>${i + 1}. ${esc(plain(s.t).replace(/\s+/g, " ") || "Không có tiêu đề")}</span></button>`).join("")}</div>`; $$(".ch", b).forEach((c, i) => { hinhNho($(".mini", c), d, d.s[i]); c.onclick = () => { b.hidden = true; toi(i); }; }); $(".on", b)?.focus(); }

  /* ---- Mở, thoát, điều khiển ---- */
  const full = v => { try { if (v) document.documentElement.requestFullscreen?.()?.then(() => { tuFull = true; }).catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); } catch {} };
  let khoaMan = null; const thucDay = async () => { try { khoaMan = await navigator.wakeLock?.request("screen"); } catch {} };
  function mo(bai, m, { sau, toanMan = true } = {}) { d = bai; n = clamp(0, d.s.length - 1, m); vao = sau; tuFull = false; el.hidden = false; el.classList.remove("den"); $("#cLuoi").hidden = true; net.clear(); if (mauBut) chonBut(mauBut); if (toanMan) full(true); thucDay(); khuon = "f"; ps = []; coMan(); ve(false, true); $("#cHet").setAttribute("aria-pressed", het); el.focus({ preventScroll: true }); thuc(); }
  function dong() { if (el.hidden) return; el.hidden = true; host.innerHTML = $("#cLuoi").innerHTML = ""; root = null; d = null; gio.clear(); clearInterval(hGio); $("#cGio").hidden = true; tuFull = false; full(false); khoaMan?.release?.().catch?.(() => {}); }
  const thoat = () => vao?.(n);
  let hNghi = 0; const thuc = () => { el.classList.remove("nghi"); clearTimeout(hNghi); hNghi = setTimeout(() => { if (!$("#cBar").matches(":hover,:focus-within") && $("#cLuoi").hidden) el.classList.add("nghi"); }, 2600); };
  el.addEventListener("pointermove", thuc, { passive: true }); el.addEventListener("pointerdown", thuc, { passive: true }); document.addEventListener("fullscreenchange", () => { if (el.hidden) return; if (!document.fullscreenElement && tuFull) { tuFull = false; thoat(); } });
  new ResizeObserver(() => { if (el.hidden || !d) return; coMan(); denKhung(khuon, true); nham(spec, 1); }).observe(el);
  $("#cThoat").onclick = thoat; $("#cDs").onclick = luoi; $("#cFull").onclick = () => { if (document.fullscreenElement) { tuFull = false; full(false); } else full(true); }; $("#cFull").hidden = !document.fullscreenEnabled; $("#cLui").onclick = luiLai; $("#cTiep").onclick = tiep; $$("[data-but]", el).forEach(b => b.onclick = () => chonBut(b.dataset.but)); $("#cBut").onclick = () => { const h = $("#cMau"); h.hidden = !h.hidden; if (h.hidden) { if (mauBut) chonBut(mauBut); } else if (!mauBut) chonBut($("[data-but]", h).dataset.but); $("#cBut").setAttribute("aria-pressed", !h.hidden); };
  const doiHet = () => { het = !het; mini.set("het", het); $("#cHet").setAttribute("aria-pressed", het); buoc = het ? st.length : Math.min(1, st.length); hien(); }; $("#cHet").onclick = doiHet;
  const bam = e => e.composedPath().some(q => q.matches?.("button,input,label,.demo,.code,.opt,.tf li,.time,nav,#cLuoi,a")); el.addEventListener("click", e => { if (!bam(e) && !mauBut && !vuot && !getSelection().toString()) tiep(); }); // composedPath: hình minh hoạ có thể vẽ lại và bỏ chính phần tử vừa bấm
  let vuot = false, tx = null, ty = 0; el.addEventListener("touchstart", e => { vuot = false; tx = mauBut || e.touches.length > 1 || e.target.closest(".demo,.src,#cLuoi,nav") ? null : e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true }); el.addEventListener("touchend", e => { if (tx === null) return; const a = e.changedTouches[0].clientX - tx; if (Math.abs(a) > 50 && Math.abs(a) > 1.6 * Math.abs(e.changedTouches[0].clientY - ty)) { vuot = true; setTimeout(() => vuot = false, 350); a < 0 ? tiep() : luiLai(); } }, { passive: true });
  addEventListener("keydown", e => {
    if (el.hidden || !d || e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]")) return; const c = e.key.toLowerCase(), t = e.target; if (t.matches?.("input,textarea")) return; const nut = t.matches?.("button") && (c === " " || c === "enter"); if (nut) return;
    const q = { arrowright: tiep, arrowdown: tiep, pagedown: tiep, " ": tiep, enter: tiep, n: tiep, arrowleft: luiLai, arrowup: luiLai, pageup: luiLai, backspace: luiLai, home: () => toi(0), end: () => toi(1e9), f: () => $("#cFull").click(), a: doiHet, b: den_, ".": den_, p: () => $("#cBut").click(), g: luoi, escape: () => { if (!$("#cLuoi").hidden) $("#cLuoi").hidden = true; else if (mauBut) $("#cBut").click(); else thoat(); } }[c]; if (!$("#cLuoi").hidden && !/^(escape|g)$/.test(c)) return; if (q) { e.preventDefault(); q(); if (/^[afgp]$/.test(c)) thuc(); }
  });
  document.fonts?.addEventListener?.("loadingdone", () => { if (d && root) { const e = $(".ex.an", root); fit(root); if (e) e.classList.add("an"); nham(spec, 1); } });
  return { mo, dong, get n() { return n; }, get mo_() { return !el.hidden; } };
})();
