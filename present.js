"use strict";
/* Trình chiếu. Slide là HTML khổ 1280×720 phóng cho vừa màn hình; nền quanh slide cùng màu với slide nên màn hình khổ nào cũng không có viền đen.
   Mặc định mọi ý hiện cùng lúc, chỉ đáp án đợi bấm. Tắt "Hiện hết" thì từng ý hiện theo mỗi lần bấm. */
const Chieu = (() => {
  const el = $("#chieu"), host = $("#cS");
  let d = null, n = 0, root = null, st = [], buoc = 0, het = mini.get("het2", true), ma = null, cau = null, vao = null, tuFull = false, vw = 0, vh = 0, k = 1, ox = 0, oy = 0;
  function coMan() { vw = el.clientWidth; vh = el.clientHeight; k = Math.min(vw / W, vh / H); ox = (vw - W * k) / 2; oy = (vh - H * k) / 2; host.style.transform = `translate(${ox}px,${oy}px) scale(${k})`; coBut(); }

  /* ---- Chuyển cảnh ----
     Trong cùng một phần, slide mới đẩy slide cũ sang ngang. Sang phần mới thì đẩy từ dưới lên. Lùi lại thì đi ngược chiều. Tệp PowerPoint dùng đúng hai kiểu này. */
  let cuId = "", cho = [];
  function chuyen(cu, moi, nguoc, o) {
    cho.forEach(f => f()); if (calm.matches || !cu.animate) return; const mo_ = (nguoc ? cu.dataset.sec : o.k === "sec") ? "Y" : "X", h = nguoc ? -100 : 100, t = { duration: 620, easing: "cubic-bezier(.45,.05,.2,1)" };
    host.classList.add("cat"); cu.inert = true; host.append(cu); const a = [cu.animate({ transform: ["none", `translate${mo_}(${-h}%)`] }, t), moi.animate({ transform: [`translate${mo_}(${h}%)`, "none"] }, t)];
    const xong = () => { a.forEach(x => x.cancel()); cu.remove(); host.classList.remove("cat"); cho = []; }; cho = [xong]; a[0].onfinish = xong;
  }

  /* ---- Một slide ---- */
  function ve(nguoc) {
    const o = d.s[n]; ma = cau = null; const cu = root?.isConnected && cuId !== o.id ? root : null; cu?.remove(); host.innerHTML = ""; root = mount(host, d, o, "show", Kho.ho); if (cu && d.don) chuyen(cu, root, nguoc, o); cuId = o.id; el.style.background = getComputedStyle(root).backgroundColor; st = $$(".st", root);
    const e = $(".ex", root); if (e && !blank(o.e)) { e.hidden = false; e.classList.add("an"); fit(root); } const c = o.b?.find(b => b.k === "code"); if (c) ma = chayMa(c); if (o.k === "quiz") cau = tracNghiem(o); if (o.k === "tf") cau = dungSai(o); $$(".time", root).forEach((t, i) => gioCua(t, o.id + "." + i)); $$("[data-toi]", root).forEach(a => a.onclick = () => toi(+a.dataset.toi)); if (o.k === "sec") root.dataset.sec = 1;
    $$(".da", root).forEach(e => { e.setAttribute("role", "button"); e.tabIndex = 0; if (nguoc) e.classList.add("mo"); e.onclick = () => moDa(e); e.onkeydown = q => { if (q.key === "Enter" || q.key === " ") { q.preventDefault(); q.stopPropagation(); moDa(e); } }; });
    buoc = nguoc || het ? st.length : Math.min(1, st.length); hien(); $("#cSo").textContent = `${n + 1}/${d.s.length}`; $("#cTien").style.transform = `scaleX(${(n + 1) / d.s.length})`; veBut(); App.hashChieu(d.id, n);
  }
  const hien = () => st.forEach((e, i) => e.classList.toggle("off", i >= buoc)), moDa = e => { if (!e || e.classList.contains("mo")) return false; e.classList.add("mo"); e.removeAttribute("tabindex"); return true; }; // moDa: mở đáp án ẩn
  function tiep() {
    if (el.classList.contains("den")) return den_(); if (buoc < st.length) { buoc++; return hien(); } if (cau?.tiep() || ma?.tiep() || moDa($(".da:not(.mo)", root))) return; if (n < d.s.length - 1) { n++; return ve(); } toast("Đã hết bài.", { act: "Thoát trình chiếu", fn: thoat });
  }
  function luiLai() { if (el.classList.contains("den")) return den_(); if (buoc > 1 && !het) { buoc--; return hien(); } if (n) { n--; ve(true); } }
  const toi = m => { m = clamp(0, d.s.length - 1, m); if (m !== n) { n = m; ve(); } }, den_ = () => el.classList.toggle("den");

  /* ---- Câu hỏi ---- */
  function tracNghiem(o) {
    const a = $$(".opt", root), ex = $(".ex", root); let xong = false;
    const cham = i => { if (xong) return false; xong = true; for (const e of a) { const j = +e.dataset.it.slice(2); e.classList.add(j === o.a ? "right" : j === i ? "wrong" : "mo"); e.removeAttribute("tabindex"); } ex.classList.remove("an"); return true; };
    a.forEach(e => { const i = +e.dataset.it.slice(2); e.onclick = () => cham(i); e.onkeydown = q => { if (q.key === "Enter" || q.key === " ") { q.preventDefault(); q.stopPropagation(); cham(i); } }; }); return { tiep: () => cham(-1) };
  }
  function dungSai(o) {
    const a = $$(".tf li", root), ex = $(".ex", root), lo = (li, v) => { if (li.dataset.xong) return; li.dataset.xong = 1; const r = o.v[+li.dataset.it.slice(2)][1]; $$("[data-ds]", li).forEach(b => { const y = +b.dataset.ds; b.className = y === r ? "dg" : y === v ? "sg" : ""; b.disabled = true; }); if (a.every(x => x.dataset.xong)) ex.classList.remove("an"); };
    $$("[data-ds]", root).forEach(b => { b.className = ""; b.onclick = () => lo(b.closest("li"), +b.dataset.ds); }); return { tiep: () => { const li = a.find(x => !x.dataset.xong); if (!li) return false; lo(li, -1); return true; } };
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
  function mo(bai, m, { sau, toanMan = true } = {}) { d = bai; root = null; el.classList.toggle("don", !!d.don); n = clamp(0, d.s.length - 1, m); vao = sau; tuFull = false; el.hidden = false; el.classList.remove("den"); $("#cLuoi").hidden = true; net.clear(); if (mauBut) chonBut(mauBut); if (toanMan) full(true); thucDay(); coMan(); ve(); $("#cHet").setAttribute("aria-pressed", het); el.focus({ preventScroll: true }); thuc(); }
  function dong() { if (el.hidden) return; el.hidden = true; host.innerHTML = $("#cLuoi").innerHTML = ""; root = null; d = null; gio.clear(); clearInterval(hGio); $("#cGio").hidden = true; tuFull = false; full(false); khoaMan?.release?.().catch?.(() => {}); }
  const thoat = () => vao?.(n);
  let hNghi = 0; const thuc = () => { el.classList.remove("nghi"); clearTimeout(hNghi); hNghi = setTimeout(() => { if (!$("#cBar").matches(":hover,:focus-within") && $("#cLuoi").hidden) el.classList.add("nghi"); }, 2600); };
  el.addEventListener("pointermove", thuc, { passive: true }); el.addEventListener("pointerdown", thuc, { passive: true }); document.addEventListener("fullscreenchange", () => { if (el.hidden) return; if (!document.fullscreenElement && tuFull) { tuFull = false; thoat(); } });
  new ResizeObserver(() => { if (el.hidden || !d) return; coMan(); }).observe(el);
  $("#cThoat").onclick = thoat; $("#cDs").onclick = luoi; $("#cFull").onclick = () => { if (document.fullscreenElement) { tuFull = false; full(false); } else full(true); }; $("#cFull").hidden = !document.fullscreenEnabled; $("#cLui").onclick = luiLai; $("#cTiep").onclick = tiep; $$("[data-but]", el).forEach(b => b.onclick = () => chonBut(b.dataset.but)); $("#cBut").onclick = () => { const h = $("#cMau"); h.hidden = !h.hidden; if (h.hidden) { if (mauBut) chonBut(mauBut); } else if (!mauBut) chonBut($("[data-but]", h).dataset.but); $("#cBut").setAttribute("aria-pressed", !h.hidden); };
  const doiHet = () => { het = !het; mini.set("het2", het); $("#cHet").setAttribute("aria-pressed", het); buoc = het ? st.length : Math.min(1, st.length); hien(); }; $("#cHet").onclick = doiHet;
  const bam = e => e.composedPath().some(q => q.matches?.("button,input,label,[data-toi],.demo,.code,.opt,.tf li,.da,.time,nav,#cLuoi,a")); el.addEventListener("click", e => { if (!bam(e) && !mauBut && !vuot && !getSelection().toString()) tiep(); }); // composedPath: hình minh hoạ có thể vẽ lại và bỏ chính phần tử vừa bấm
  let vuot = false, tx = null, ty = 0; el.addEventListener("touchstart", e => { vuot = false; tx = mauBut || e.touches.length > 1 || e.target.closest(".demo,.src,#cLuoi,nav") ? null : e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true }); el.addEventListener("touchend", e => { if (tx === null) return; const a = e.changedTouches[0].clientX - tx; if (Math.abs(a) > 50 && Math.abs(a) > 1.6 * Math.abs(e.changedTouches[0].clientY - ty)) { vuot = true; setTimeout(() => vuot = false, 350); a < 0 ? tiep() : luiLai(); } }, { passive: true });
  addEventListener("keydown", e => {
    if (el.hidden || !d || e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]")) return; const c = e.key.toLowerCase(), t = e.target; if (t.matches?.("input,textarea")) return; const nut = t.matches?.("button") && (c === " " || c === "enter"); if (nut) return;
    const q = { arrowright: tiep, arrowdown: tiep, pagedown: tiep, " ": tiep, enter: tiep, n: tiep, arrowleft: luiLai, arrowup: luiLai, pageup: luiLai, backspace: luiLai, home: () => toi(0), end: () => toi(1e9), f: () => $("#cFull").click(), a: doiHet, b: den_, ".": den_, p: () => $("#cBut").click(), g: luoi, escape: () => { if (!$("#cLuoi").hidden) $("#cLuoi").hidden = true; else if (mauBut) $("#cBut").click(); else thoat(); } }[c]; if (!$("#cLuoi").hidden && !/^(escape|g)$/.test(c)) return; if (q) { e.preventDefault(); q(); if (/^[afgp]$/.test(c)) thuc(); }
  });
  document.fonts?.addEventListener?.("loadingdone", () => { if (d && root) { const e = $(".ex.an", root); fit(root); if (e) e.classList.add("an"); } });
  return { mo, dong, get n() { return n; }, get mo_() { return !el.hidden; } };
})();
