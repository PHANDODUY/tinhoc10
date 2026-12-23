"use strict";
/* Màn hình soạn bài: bấm vào chữ trên slide là sửa được.
   d là bài đang mở, n là số thứ tự slide đang chọn (tính từ 0), chon là đường dẫn của ý đang chọn (thuộc tính data-it).
   Ô đang gõ không bao giờ bị dựng lại, nên bộ gõ tiếng Việt không bị đứt giữa chừng. */
const Soan = (() => {
  const el = $("#soan"), vung = $("#vung"), giay = $("#giay"), khung = $("#khung"), phu = $("#phu"), phim = $("#phim"), ds = $("#ds");
  let d = null, n = 0, root = null, k = 1, chon = "", cot = 0, lui = [], toi = [], dau = { k: "", t: 0 }, zoom = "", goLuc = 0, hNho = 0, hFit = 0;
  const mod = e => e.ctrlKey || e.metaKey, slide = () => d.s[n], o_ = f => $$("[data-f]", root).find(e => e.dataset.f === f), yEl = p => p && root && $$("[data-it]", root).find(e => e.dataset.it === p);
  const tua = (s, m) => plain(s.t).replace(/\s+/g, " ").trim() || (s.k === "cover" ? "Trang bìa" : "Slide " + (m + 1));

  /* ---- Lưu và hoàn tác ----
     truoc() phải được gọi trước khi đổi dữ liệu. Gõ liền nhau trong cùng một ô thì tính là một lần hoàn tác. */
  const luu = () => { Kho.luu(d); nutBa(); }, chup = () => JSON.stringify({ t: d.t, cls: d.cls, dk: d.dk, lop: d.lop, s: d.s });
  function truoc(key = "") { const t = Date.now(); if (key && key === dau.k && t - dau.t < 1500) { dau.t = t; return; } lui.push({ j: chup(), n }); if (lui.length > 100) lui.shift(); toi = []; dau = { k: key, t }; }
  function quay(a, b) {
    if (!a.length) return; const f = document.activeElement?.dataset?.f; b.push({ j: chup(), n }); const o = a.pop(); Object.assign(d, JSON.parse(o.j)); dau = { k: "", t: 0 }; n = clamp(0, d.s.length - 1, o.n); luu(); veHet(); if (f) vao(f);
  }
  const hoan = () => quay(lui, toi), lam = () => quay(toi, lui);
  /* Đổi slide đang mở rồi dựng lại nó. y: ý được chọn sau đó, f: ô chữ nhận con trỏ */
  function sua(fn, { y = "", f, key } = {}) { truoc(key); fn(slide()); luu(); ve(); henNho(); if (!f || !vao(f)) { chon = y; dat(true); } }
  function suaBai(fn, m = n) { truoc(); fn(d); n = clamp(0, d.s.length - 1, m); luu(); veHet(); }

  /* ---- Dựng slide ---- */
  function ve() {
    chon = ""; zoom = ""; root = mount(khung, d, slide(), "edit", Kho.ho);
    for (const e of $$("[data-f],[data-out]", root)) { e.contentEditable = "true"; e.spellcheck = false; e.setAttribute("role", "textbox"); e.setAttribute("aria-multiline", "true"); e.setAttribute("aria-label", e.dataset.ph || (e.dataset.out ? "Kết quả trên màn hình" : "Chữ trên slide")); }
    for (const e of $$("[data-pic]", root)) e.title = "Bấm để đổi hình"; for (const e of $$("[data-ans]", root)) e.title = "Bấm để chọn làm đáp án đúng";
    co(); chat(); nutBa();
  }
  function veHet() { ve(); veDs(); $("#sTen").value = d.t; $("#sGhi").value = slide().note || ""; caoGhi(); el.className = d.dk && !d.don ? "toi" : ""; $("#sMau").hidden = !!d.don; dia(); }
  const henFit = () => { cancelAnimationFrame(hFit); hFit = requestAnimationFrame(() => { if (!root?.isConnected) return; fit(root); chat(); dat(); }); };
  const henNho = () => { clearTimeout(hNho); hNho = setTimeout(veDs, 450); };
  function co() { // tỉ lệ để slide vừa vùng soạn; trên điện thoại thì phóng to ô đang sửa
    if (!d || !vung.clientWidth) return; const w = vung.clientWidth, h = vung.clientHeight, le = w < 620 ? 8 : 22, goc = Math.max(.1, Math.min((w - 2 * le) / W, (h - 2 * le) / H, 1.7)), e = zoom && (yEl(zoom) || o_(zoom)); k = goc;
    if (e) k = Math.max(goc, Math.min(1.05, (w - 24) / Math.min(W, e.offsetWidth + 36)));
    el.classList.toggle("phong", !!e && k > goc * 1.05); giay.style.width = W * k + "px"; giay.style.height = H * k + "px"; khung.style.transform = `scale(${k})`; giay.style.setProperty("--kk", k);
    if (e) { const r = e.getBoundingClientRect(), v = vung.getBoundingClientRect(); vung.scrollLeft += r.left - v.left - Math.max(12, (v.width - r.width) / 2); vung.scrollTop += r.top - v.top - Math.min(60, Math.max(12, (v.height - r.height) / 2)); } dat();
  }
  const nho = () => k * 20 < 11; // chữ trên màn hình bé quá, khó bấm trúng

  /* ---- Dải slide ----
     Mỗi slide một thẻ; thẻ chỉ được vẽ lại khi nội dung đổi và khi nó đang nằm trong tầm nhìn. */
  const the = new Map(), io = new IntersectionObserver(a => a.forEach(e => { const o = e.target.o; o.thay = e.isIntersecting; if (o.thay && o.cu) veNho(o); }), { root: phim, rootMargin: "500px" });
  function veNho(o) { const s = d?.s.find(s => s.id === o.id); if (!s) return; o.cu = false; hinhNho($(".mini", o.li), d, s); }
  function veDs() {
    clearTimeout(hNho); if (!d) return; const co = new Set(d.s.map(s => s.id)); for (const [id, o] of the) if (!co.has(id)) { io.unobserve(o.li); o.li.remove(); the.delete(id); }
    d.s.forEach((s, m) => {
      let o = the.get(s.id); if (!o) { const li = document.createElement("li"); li.className = "th"; li.setAttribute("role", "option"); li.innerHTML = `<b class="so"></b><div class="mini"></div><button class="tn" tabindex="-1" aria-label="Việc với slide này">${ic("more")}</button>`; the.set(s.id, o = li.o = { id: s.id, li, cu: true }); io.observe(li); }
      const j = m + d.t + d.cls + d.dk + (s.k === "cover" ? [Kho.ho.gv, Kho.ho.truong, d.lop].join("|") : "") + JSON.stringify(s); if (o.j !== j) { o.j = j; o.cu = true; if (o.thay) veNho(o); }
      if (ds.children[m] !== o.li) ds.insertBefore(o.li, ds.children[m] || null); $(".so", o.li).textContent = m + 1; o.li.classList.toggle("on", m === n); o.li.tabIndex = m === n ? 0 : -1; o.li.setAttribute("aria-selected", m === n); o.li.setAttribute("aria-label", `Slide ${m + 1}: ${tua(s, m)}`);
    });
  }
  function chonSlide(m, { focus } = {}) { m = clamp(0, d.s.length - 1, m); if (m !== n || focus) { n = m; dau = { k: "", t: 0 }; ve(); veDs(); $("#sGhi").value = slide().note || ""; caoGhi(); dia(); } const li = ds.children[n]; li?.scrollIntoView({ block: "nearest", inline: "nearest" }); if (focus) li?.focus({ preventScroll: true }); }
  const dia = () => App.hash("#" + d.id + (n ? "-" + (n + 1) : ""));

  /* Kéo thả để đổi thứ tự. Trên màn hình chạm thì giữ tay một chút rồi mới kéo. */
  let vuaKeo = false;
  ds.addEventListener("pointerdown", e => {
    const li = e.target.closest(".th"); if (!li || e.button || e.target.closest("button")) return; const chuot = e.pointerType === "mouse", a = [...ds.children], tu = a.indexOf(li), ngang = getComputedStyle(ds).flexDirection === "row", cuon = ngang ? "scrollLeft" : "scrollTop", c0 = phim[cuon], hop = a.map(x => { const r = x.getBoundingClientRect(); return ngang ? [r.left, r.width] : [r.top, r.height]; }), buoc = a.length > 1 ? Math.abs(hop[1][0] - hop[0][0]) : 0; let keo = false, den = tu, q = e, raf = 0;
    const bat = () => { keo = true; li.classList.add("keo"); ds.classList.add("dang"); try { li.setPointerCapture(e.pointerId); } catch {} raf = requestAnimationFrame(chay); }, giu = chuot ? 0 : setTimeout(bat, 350);
    const xep = () => { const lech = (ngang ? q.clientX - e.clientX : q.clientY - e.clientY) + phim[cuon] - c0; li.style.transform = ngang ? `translateX(${lech}px)` : `translateY(${lech}px)`; const tam = hop[tu][0] + hop[tu][1] / 2 + lech; den = clamp(0, a.length - 1, hop.filter(([p, s], m) => m !== tu && p + s / 2 < tam).length); a.forEach((x, m) => { if (x !== li) { const v = m > tu && m <= den ? -buoc : m < tu && m >= den ? buoc : 0; x.style.transform = v ? ngang ? `translateX(${v}px)` : `translateY(${v}px)` : ""; } }); };
    const chay = () => { if (!keo) return; const r = phim.getBoundingClientRect(), v = ngang ? q.clientX - r.left : q.clientY - r.top, dai = ngang ? r.width : r.height; if (v < 44) phim[cuon] -= 9; else if (v > dai - 44) phim[cuon] += 9; xep(); raf = requestAnimationFrame(chay); };
    const di = x => { q = x; if (!keo) { const xa = Math.hypot(x.clientX - e.clientX, x.clientY - e.clientY); if (chuot && xa > 6) bat(); else if (!chuot && xa > 9) thoi(); } }, chan = x => { if (keo) x.preventDefault(); };
    const thoi = x => { clearTimeout(giu); cancelAnimationFrame(raf); removeEventListener("pointermove", di); removeEventListener("pointerup", thoi); removeEventListener("pointercancel", thoi); ds.removeEventListener("touchmove", chan); a.forEach(x => x.style.transform = ""); li.classList.remove("keo"); ds.classList.remove("dang"); if (!keo) return; keo = false; vuaKeo = true; setTimeout(() => vuaKeo = false, 50); if (den !== tu && x?.type === "pointerup") doiCho(tu, den); };
    addEventListener("pointermove", di); addEventListener("pointerup", thoi); addEventListener("pointercancel", thoi); ds.addEventListener("touchmove", chan, { passive: false });
  });
  ds.addEventListener("click", e => { const li = e.target.closest(".th"); if (!li || vuaKeo) return; const m = [...ds.children].indexOf(li); if (e.target.closest("button")) { if (m !== n) chonSlide(m); return menuSlide(e.target.closest("button")); } chonSlide(m); li.focus({ preventScroll: true }); });
  ds.addEventListener("contextmenu", e => { const li = e.target.closest(".th"); if (!li) return; e.preventDefault(); chonSlide([...ds.children].indexOf(li)); menuSlide({ getBoundingClientRect: () => new DOMRect(e.clientX, e.clientY - 8, 0, 0) }); });
  const doiCho = (a, b) => { if (b < 0 || b >= d.s.length || a === b) return; suaBai(d => { const s = d.s.splice(a, 1)[0]; d.s.splice(b, 0, s); if (s.ph >= 0 && s.k !== "sec") s.ph = (d.s[b - 1] || d.s[b + 1]).ph ?? s.ph; }, b); // dời sang phần nào thì thuộc phần đó
    ds.children[n]?.focus({ preventScroll: true }); };
  const themVao = (moi, m = n + 1) => suaBai(d => { // slide thêm vào thuộc cùng phần với slide đứng trước; thêm trang mở phần thì các slide ngay sau nó đổi sang phần mới
    if (d.don) { const cu = d.s[m - 1]?.ph; let ph = cu; for (const s of moi) { if (s.k === "sec" && s.ph >= 0) ph = s.ph; else if (s.k !== "cover" && ph >= 0) s.ph = ph; } if (ph !== cu) for (let i = m; i < d.s.length && d.s[i].k !== "sec" && d.s[i].ph === cu; i++) d.s[i].ph = ph; }
    d.s.splice(m, 0, ...moi); }, m);
  const nhanSlide = () => themVao([{ ...copy(slide()), id: uid() }]);
  function xoaSlide() { if (d.s.length < 2) return toast("Bài phải có ít nhất một slide."); suaBai(d => d.s.splice(n, 1), n); toast("Đã xoá slide.", { act: "Hoàn tác", fn: hoan, cua: "soan" }); }
  const chepSlide = () => { mini.set("bo-nho", slide()); toast("Đã chép slide. Mở bài khác rồi dán vào đó cũng được."); };
  const danSlide = () => { const s = sach({ s: [mini.get("bo-nho", null)] })?.s[0]; if (!s) return toast("Chưa có slide nào được chép."); s.id = uid(); themVao([s]); };
  const menuSlide = at => menu(at, [{ ic: "plus", t: "Thêm slide sau slide này", fn: themSlide }, { ic: "dup", t: "Nhân bản", k: "Ctrl+D", fn: nhanSlide }, { ic: "file", t: "Sao chép", k: "Ctrl+C", fn: chepSlide }, mini.get("bo-nho", null) && { ic: "file", t: "Dán slide đã chép", k: "Ctrl+V", fn: danSlide }, tachDuoc(slide()) && { ic: "split", t: "Tách làm 2 slide", fn: tach }, "-", { ic: "up", t: "Chuyển lên trước", off: !n, fn: () => doiCho(n, n - 1) }, { ic: "dn", t: "Chuyển ra sau", off: n > d.s.length - 2, fn: () => doiCho(n, n + 1) }, "-", { ic: "bin", t: "Xoá slide", bad: 1, off: d.s.length < 2, fn: xoaSlide }]);

  /* ---- Ý đang chọn: khung viền và thanh nút nổi ---- */
  const TEN = { list: ["ý", 12], cards: ["ý", 8], flow: ["bước", 6], vs: ["cột", 3], table: ["hàng", 20], img: ["ảnh", 3] };
  /* Đường dẫn cho biết ý đó nằm trong danh sách nào (ls), thứ mấy (i), thuộc khối nào (kb) */
  function thuoc(p) {
    const a = p.split("."); if (a[0] !== "b") return a[0] === "o" ? { ls: "o", i: +a[1], loai: "opt", ten: "phương án", min: 2, max: 6 } : { ls: "v", i: +a[1], loai: "tf", ten: "câu", min: 1, max: 6 };
    const kb = +a[1], b = slide().b[kb], i = +a[3]; if (a.length === 2) return { kb, b, loai: "khoi" }; if (a.length > 4) return { kb, b, ls: `b.${kb}.v.${i}.1`, i: +a[5], loai: "dong", ten: "dòng", min: 1, max: 10 };
    return { kb, b, ls: `b.${kb}.v`, i, loai: b.k, ten: TEN[b.k][0], min: b.k === "table" ? 2 : 1, max: TEN[b.k][1] };
  }
  const oDau = (o, i) => o.loai === "opt" || o.loai === "dong" ? `${o.ls}.${i}` : `${o.ls}.${i}.0`; // ô chữ đầu tiên của ý thứ i
  const chonY = (p, moi) => { if (p !== chon || moi) { chon = p; dat(true); } };
  function dat(moi) {
    const e = yEl(chon); if (!e) { phu.innerHTML = ""; chon = ""; return; } if (moi || !phu.firstChild) phu.innerHTML = `<div class="vien"></div><div class="tb" role="toolbar" aria-label="Việc với phần đang chọn">${nutY()}</div>`;
    const g = giay.getBoundingClientRect(), r = e.getBoundingClientRect(), v = vung.getBoundingClientRect(), [vien, tb] = phu.children, x = r.left - g.left, y = r.top - g.top; vien.style.cssText = `left:${x - 4}px;top:${y - 4}px;width:${r.width + 8}px;height:${r.height + 8}px`;
    const w = tb.offsetWidth, h = tb.offsetHeight, tren = y - h - 10, max = v.right - g.left - w - 8, min = v.left - g.left + 8; tb.style.left = clamp(min, Math.max(min, max), x + r.width - w + 4) + "px"; tb.style.top = Math.max(tren + g.top < v.top + 2 ? Math.min(y + r.height + 10, v.bottom - g.top - h - 6) : tren, v.top - g.top + 4) + "px";
  }
  function nutY() {
    const o = thuoc(chon), s = slide(), nut = (m, i, t, off, bad) => `<button class="tn${bad ? " bad" : ""}" data-m="${m}" title="${t}" aria-label="${t}"${off ? " disabled" : ""}>${ic(i)}</button>`, chu = (m, i, t) => `<button class="tn" data-m="${m}">${ic(i)}<span>${t}</span></button>`; let h = "";
    if (o.ls) {
      const a = getAt(s, o.ls), T = o.ten; if (a.length < o.max) h += o.loai === "img" ? chu("them", "plus", "Thêm ảnh") : chu("them", "plus", "Thêm " + T); if (o.loai === "table") h += chu("cot", "plus", "Thêm cột");
      if (o.loai === "opt") h += s.a === o.i ? "" : chu("dung", "ok", "Là đáp án đúng"); if (/^(list|cards|flow|vs)$/.test(o.loai) || o.loai === "opt" && s.oh || o.loai === "tf" && a[o.i][2]) h += nut("hinh", "pic", "Đổi hình của " + T + " này"); if (o.loai === "img" && a[o.i][0]) h += chu("anh", "pic", "Đổi ảnh") + chu("lap", "full", a[o.i][2] ? "Hiện cả ảnh" : "Phủ kín khung");
      h += nut("len", "up", "Chuyển lên trước", !o.i) + nut("xuong", "dn", "Chuyển ra sau", o.i > a.length - 2); if (o.loai !== "img" && a.length < o.max) h += nut("doi", "dup", "Nhân đôi " + T); h += nut("xoa", "bin", "Xoá " + T, false, true); if (o.loai === "table") h += `<button class="tn bad" data-m="xoacot">${ic("x")}<span>Cột</span></button>`;
    } else { const b = o.b; if (b.k === "demo") h += chu("demo", "swap", "Đổi hình minh hoạ"); if (b.k === "chart") h += chu("chart", "swap", b.kind === "re" ? "Đổi sang vòng lặp" : "Đổi sang rẽ nhánh"); if (b.k === "note") h += nut("hinh", "pic", "Đổi hình của ghi chú"); }
    if (o.b) { const m = s.b.length; if (!o.ls) h += nut("klen", "up", "Chuyển khối lên trên", !o.kb) + nut("kxuong", "dn", "Chuyển khối xuống dưới", o.kb > m - 2) + nut("kxoa", "bin", "Xoá khối", false, true); else h += `<button class="tn" data-m="khoi" aria-haspopup="menu"><span>Cả khối</span>${ic("dn")}</button>`; }
    return h;
  }
  phu.addEventListener("mousedown", e => e.preventDefault()); // giữ con trỏ ở lại ô chữ
  phu.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) VIEC[b.dataset.m]?.(b, thuoc(chon)); });
  const VIEC = {
    them: (b, o) => o.loai === "img" ? themAnh(o) : themY(chon), dung: (b, o) => sua(s => s.a = o.i, { y: chon }), hinh: (b, o) => chonHinh(b, o.loai === "opt" ? "oh." + o.i : o.ls ? `${chon}.${o.loai === "list" ? 1 : 2}` : chon + ".pic"), len: (b, o) => dichY(o, -1), xuong: (b, o) => dichY(o, 1), xoa: (b, o) => xoaY(o),
    doi: (b, o) => { const p = `${o.ls}.${o.i + 1}`; sua(s => { const a = getAt(s, o.ls); a.splice(o.i + 1, 0, copy(a[o.i])); if (o.ls === "o") { s.oh?.splice(o.i + 1, 0, s.oh[o.i]); if (s.a > o.i) s.a++; } danhSo(o, a); }, { y: p }); },
    cot: (b, o) => { const c = Math.min(cot, o.b.v[0].length - 1) + 1; if (o.b.v[0].length > 7) return toast("Bảng rộng nhất là 8 cột."); sua(() => o.b.v.forEach(r => r.splice(c, 0, "")), { f: `${o.ls}.${o.i}.${c}` }); }, xoacot: (b, o) => { if (o.b.v[0].length < 2) return toast("Bảng cần ít nhất một cột."); const c = Math.min(cot, o.b.v[0].length - 1); sua(() => o.b.v.forEach(r => r.splice(c, 1)), { y: chon }); },
    anh: () => layAnh(chon + ".0"), lap: (b, o) => sua(s => { const x = getAt(s, chon); x[2] ? x.length = 2 : x[2] = 1; }, { y: chon }),
    demo: b => menu(b, Object.entries(TEN_DEMO).map(([v, t]) => ({ t, ic: getAt(slide(), chon).v === v ? "ok" : "play", fn: () => { const p = chon; sua(s => getAt(s, p).v = v, { y: p }); } }))), chart: (b, o) => sua(() => o.b.kind = o.b.kind === "re" ? "lap" : "re", { y: chon }),
    klen: (b, o) => dichKhoi(o.kb, -1), kxuong: (b, o) => dichKhoi(o.kb, 1), kxoa: (b, o) => xoaKhoi(o.kb),
    khoi: (b, o) => { const a = doiKhoi.items(o.b), dang = o.b.k; menu(b, [...(a ? [["cards", "Đổi thành thẻ có hình"], ["flow", "Đổi thành các bước"], ["list", "Đổi thành danh sách"], ["vs", "Đổi thành so sánh"], ["table", "Đổi thành bảng"]].filter(([x]) => x !== dang && !(x === "vs" && a.length > 3)).map(([x, t]) => ({ ic: "swap", t, fn: () => sua(s => s.b[o.kb] = doiKhoi[x](a)) })) : []), a && "-", { ic: "up", t: "Chuyển khối lên trên", off: !o.kb, fn: () => dichKhoi(o.kb, -1) }, { ic: "dn", t: "Chuyển khối xuống dưới", off: o.kb > slide().b.length - 2, fn: () => dichKhoi(o.kb, 1) }, { ic: "bin", t: "Xoá cả khối", bad: 1, fn: () => xoaKhoi(o.kb) }]); }
  };
  /* Các ý đang đánh số 1, 2, 3… thì đánh lại cho liền mạch */
  function danhSo(o, a) { const c = o.loai === "list" ? 1 : /^(cards|flow)$/.test(o.loai) ? 2 : 0; if (!c || !a.length) return; const so = a.map(x => /^=(\d+)$/.exec(x[c])?.[1]); if (so.every(Boolean)) { const m = Math.min(...so); a.forEach((x, i) => x[c] = "=" + (m + i)); } }
  function moiY(o, a) { const x = a[Math.min(o.i, a.length - 1)]; return { opt: () => "", dong: () => "", tf: () => ["", 1], list: () => ["", x?.[1] ?? "=1"], cards: () => ["", "", x?.[2] ?? GOI[0]], flow: () => ["", "", x?.[2] ?? "=1"], vs: () => ["", ["", ""], GOI[1]], table: () => a[0].map(() => ""), img: () => ["", ""] }[o.loai](); }
  function themY(p, chu = []) { // chu: nội dung cho các ý mới, bỏ trống thì thêm một ý rỗng
    const o = thuoc(p), a = getAt(slide(), o.ls), con = o.max - a.length, ds = chu.length ? chu.slice(0, con) : [""]; if (con < 1) { toast(`Một slide chứa tối đa ${o.max} ${o.ten}. Hãy tách làm 2 slide.`); return false; }
    sua(s => { const a = getAt(s, o.ls); ds.forEach((t, j) => { let y = moiY(o, a); if (typeof y === "string") y = t; else if (o.loai === "table") y[0] = t; else y[0] = t; a.splice(o.i + 1 + j, 0, y); }); if (o.ls === "o") { s.oh?.splice(o.i + 1, 0, ...ds.map(() => s.oh[o.i])); if (s.a > o.i) s.a += ds.length; } danhSo(o, a); }, { f: oDau(o, o.i + ds.length) }); if (chu.length > con) toast(`Chỉ thêm được ${con} ${o.ten}, vì một slide chứa tối đa ${o.max}.`); return true;
  }
  function xoaY(o, f) {
    const a = getAt(slide(), o.ls); if (a.length <= o.min) { if (o.b && o.loai !== "dong") return xoaKhoi(o.kb); return toast(o.loai === "opt" ? "Câu hỏi cần ít nhất 2 phương án." : `Phải còn ít nhất một ${o.ten}.`); }
    const i = Math.min(o.i, a.length - 2); sua(s => { const a = getAt(s, o.ls); a.splice(o.i, 1); if (o.ls === "o") { s.oh?.splice(o.i, 1); s.a = s.a > o.i ? s.a - 1 : Math.min(s.a, a.length - 1); } danhSo(o, a); }, f === undefined ? { y: `${o.ls}.${i}` } : { f });
  }
  const dichY = (o, x) => { const a = getAt(slide(), o.ls), j = o.i + x; if (j < 0 || j >= a.length) return; sua(s => { const a = getAt(s, o.ls); [a[o.i], a[j]] = [a[j], a[o.i]]; if (o.ls === "o") { if (s.oh) [s.oh[o.i], s.oh[j]] = [s.oh[j], s.oh[o.i]]; s.a = s.a === o.i ? j : s.a === j ? o.i : s.a; } danhSo(o, a); }, { y: `${o.ls}.${j}` }); };
  const dichKhoi = (i, x) => { const j = i + x; if (j < 0 || j >= slide().b.length) return; sua(s => [s.b[i], s.b[j]] = [s.b[j], s.b[i]], { y: "b." + j }); };
  const xoaKhoi = i => { sua(s => s.b.splice(i, 1)); toast("Đã xoá khối.", { act: "Hoàn tác", fn: hoan, cua: "soan" }); };

  /* ---- Gõ chữ ---- */
  function vao(f, cho = "cuoi") { const e = o_(f); if (!e) return false; e.focus({ preventScroll: !nho() }); datChon(e, ...(cho === "dau" ? [0, 0] : cho === "het" ? [0, 1e9] : typeof cho === "number" ? [cho, cho] : [1e9, 1e9])); return true; }
  /* Vị trí con trỏ tính theo số chữ, <br> tính là một chữ */
  function vt(e, node, off) { const r = document.createRange(); r.selectNodeContents(e); r.setEnd(node, off); const f = r.cloneContents(); let c = f.textContent.length; return c + f.querySelectorAll("br").length; }
  function datChon(e, a, b) {
    const r = document.createRange(), tim = v => { let c = 0; const w = document.createTreeWalker(e, 5); let x = w.nextNode(), cuoi = null; while (x) { if (x.nodeType === 3) { if (v <= c + x.length) return [x, v - c]; c += x.length; cuoi = [x, x.length]; } else if (x.nodeName === "BR") { if (v <= c) return [x.parentNode, [...x.parentNode.childNodes].indexOf(x)]; c++; cuoi = [x.parentNode, [...x.parentNode.childNodes].indexOf(x) + 1]; } x = w.nextNode(); } return cuoi || [e, 0]; };
    const [p, q] = [tim(a), tim(b)]; r.setStart(...p); r.setEnd(...q); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  const vung_ = e => { const s = getSelection(); if (!s.rangeCount || !e.contains(s.anchorNode)) return [1e9, 1e9]; const r = s.getRangeAt(0); return [vt(e, r.startContainer, r.startOffset), vt(e, r.endContainer, r.endOffset)]; };
  /* Đổi chữ của một ô ngay tại chỗ (không dựng lại slide) rồi đặt lại con trỏ */
  function thay(e, chuoi, a, b = a) { e.innerHTML = rich(chuoi, /^H\d$/.test(e.nodeName)); if (chuoi.endsWith("\n")) e.append(document.createElement("br")); datChon(e, a, b); e.dispatchEvent(new InputEvent("input", { bubbles: true })); }
  /* Cắt chuỗi có dấu đậm theo vị trí chữ */
  const tachDau = v => { const c = [], m = []; let b = false; for (const x of v) { if (x === ON) b = true; else if (x === OFF) b = false; else for (const y of x.split("")) { c.push(y); m.push(b); } } return [c, m]; }, ghepDau = (c, m) => { let s = "", b = false; c.forEach((x, i) => { if (m[i] !== b) { s += m[i] ? ON : OFF; b = m[i]; } s += x; }); return b ? s + OFF : s; };
  const doan = (v, a, b) => { const [c, m] = tachDau(v); return ghepDau(c.slice(a, b), m.slice(a, b)); };
  function chen(e, t) { const v = dom2txt(e), [a, b] = vung_(e); thay(e, doan(v, 0, a) + t + doan(v, b, 1e9), Math.min(a, plain(v).length) + t.length); }
  function dam() { // bật tắt chữ đậm cho phần đang bôi; không bôi thì lấy từ dưới con trỏ
    const e = document.activeElement?.closest?.("[data-f]"); if (!e || !khung.contains(e)) return toast("Bấm vào chữ và bôi phần cần in đậm trước đã."); const [c, m] = tachDau(dom2txt(e)); let [a, b] = vung_(e); a = Math.min(a, c.length); b = Math.min(b, c.length); if (a === b) { while (a > 0 && /\S/.test(c[a - 1])) a--; while (b < c.length && /\S/.test(c[b])) b++; } if (a === b) return;
    const bat = !m.slice(a, b).every(Boolean); for (let i = a; i < b; i++) m[i] = bat; thay(e, ghepDau(c, m), a, b);
  }
  function ghiO(f, v) { // cất chữ vừa gõ vào dữ liệu
    if (f === "@gv" || f === "@truong") return Kho.setHo({ [f.slice(1)]: plain(v).slice(0, 120) }); if (f === "@lop") d.lop = plain(v).slice(0, 60); else setAt(slide(), f, v); if (f === "t" && !n && slide().k === "cover") { d.t = plain(v).replace(/\s+/g, " ").trim(); $("#sTen").value = d.t; } luu();
  }
  khung.addEventListener("input", e => {
    const t = e.target, D = t.dataset; goLuc = Date.now(); el.classList.add("go");
    if (D.src !== undefined) return goMa(t); if (D.in !== undefined) { truoc("in" + D.in); const b = getAt(slide(), D.in), v = t.value.split("\n"); while (v.length && !v[v.length - 1]) v.pop(); v.length ? b.in = v : delete b.in; cuKet(b, D.in); luu(); return; }
    if (D.out !== undefined) { truoc("out" + D.out); const b = getAt(slide(), D.out), em = $("em", t), c = t.cloneNode(true); $$("em", c).forEach(x => x.remove()); b.out = dom2txt(c); b.err = em ? em.textContent : ""; b.steps = []; luu(); henFit(); henNho(); return; }
    if (D.f === undefined) return; const v = dom2txt(t); truoc("go" + slide().id + D.f); if (!v && !e.isComposing && t.firstChild) t.textContent = ""; ghiO(D.f, v); henFit(); henNho();
  });
  khung.addEventListener("compositionend", e => { const t = e.target; if (t.dataset.f !== undefined && t.firstChild && !dom2txt(t)) t.textContent = ""; });

  /* Enter: thêm ý mới, hoặc sang ô kế; Shift+Enter: xuống dòng trong cùng một ô */
  const keO = (e, x = 1) => { const a = $$("[data-f],textarea[data-src]", root).filter(q => q.offsetWidth), q = a[a.indexOf(e) + x]; if (!q) return false; q.focus({ preventScroll: !nho() }); if (q.isContentEditable) datChon(q, 0, 1e9); return true; };
  function enter(e) {
    const f = e.dataset.f || "", s = slide(), m = /^b\.(\d+)\.v\.(\d+)\.(\d+)(?:\.(\d+))?$/.exec(f), b = m && s.b[m[1]], it = yCua(e);
    if (!it && !/^(lead|e)$/.test(f)) return keO(e); if (/^o\.\d+$|^v\.\d+\.0$/.test(f) || (b?.k === "list" && m[3] === "0") || (b?.k === "vs" && m[4] !== undefined)) { const v = dom2txt(e), [a, z] = vung_(e), sau = doan(v, z, 1e9), o = thuoc(it); if (getAt(s, o.ls).length >= o.max) return toast(`Một slide chứa tối đa ${o.max} ${o.ten}.`); if (plain(sau)) { truoc(); ghiO(f, doan(v, 0, a)); dau = { k: "", t: 0 }; } if (themY(it, plain(sau) ? [sau] : [])) { const q = document.activeElement; if (q?.dataset.f) datChon(q, 0, 0); } return; }
    if (b?.k === "table") { const r = +m[2]; if (r < b.v.length - 1) vao(`b.${m[1]}.v.${r + 1}.${m[3]}`, "het"); else if (themY(it)) vao(`b.${m[1]}.v.${r + 1}.${m[3]}`); return; } if (b?.k === "vs") return vao(`b.${m[1]}.v.${m[2]}.1.0`, "het"); if ((b?.k === "cards" || b?.k === "flow") && m[3] === "0") return vao(`b.${m[1]}.v.${m[2]}.1`, "het");
    chen(e, "\n");
  }
  const yCua = e => e?.closest?.("[data-it]")?.dataset.it || "";
  khung.addEventListener("beforeinput", e => {
    const t = e.target.closest?.("[data-f],[data-out]"), y = e.inputType; if (!t) return;
    if (y === "historyUndo" || y === "historyRedo") { e.preventDefault(); y === "historyUndo" ? hoan() : lam(); } else if (y === "insertParagraph") { e.preventDefault(); if (t.dataset.out !== undefined) chenTho(t, "\n"); else enter(t); } else if (y === "insertLineBreak") { e.preventDefault(); t.dataset.out !== undefined ? chenTho(t, "\n") : chen(t, "\n"); } else if (y === "formatBold") { e.preventDefault(); if (t.dataset.f !== undefined) dam(); } else if (/^format|^insert(Ordered|Unordered|Horizontal|Link|FromDrop)/.test(y)) e.preventDefault(); else if (y === "deleteContentBackward" && xoaRong(t)) e.preventDefault();
  });
  /* Ô kết quả của mã: chữ thô, giữ nguyên khoảng trắng */
  function chenTho(t, v) { const s = getSelection(), r = s.getRangeAt(0); r.deleteContents(); const x = document.createTextNode(v + (v === "\n" && !r.cloneRange().endContainer.data?.slice(r.endOffset) && !t.textContent.endsWith("\n") ? "\n" : "")); r.insertNode(x); r.setStart(x, v.length); r.collapse(true); s.removeAllRanges(); s.addRange(r); t.dispatchEvent(new InputEvent("input", { bubbles: true })); }
  function xoaRong(t) { // lùi trong một ý đã trống: xoá ý đó, về cuối ý trước
    const f = t.dataset.f; if (f === undefined || plain(dom2txt(t))) return false; const it = yCua(t); if (!it) return false; const o = thuoc(it); if (!o.ls || o.loai === "table" || o.loai === "img" || f !== oDau(o, o.i) || getAt(slide(), o.ls).length <= o.min) return false; if (/^(cards|flow|vs)$/.test(o.loai) && !blank(getAt(slide(), it).slice(0, 2))) return false; xoaY(o, oDau(o, Math.max(0, o.i - 1))); return true;
  }
  khung.addEventListener("paste", e => {
    const t = e.target.closest("[data-f],[data-out]"), cd = e.clipboardData, anh = [...cd.files].find(f => f.type.startsWith("image/")); let v = cd.getData("text/plain").replace(/\r\n?/g, "\n").replace(/[\ue000\ue001]/g, ""); if (e.target.closest("textarea,input")) return; e.stopPropagation();
    if (anh && !v.trim()) { e.preventDefault(); return nhanAnh(anh); } if (!t) return; e.preventDefault(); if (t.dataset.out !== undefined) return chenTho(t, v); v = v.replace(/\u00a0/g, " ").trim(); const it = yCua(t), o = it && thuoc(it), dong = v.split("\n").map(x => x.replace(/^\s*(?:[-•*–+]|\d{1,2}[.)]|[A-Fa-f][.)])\s+/, "").trim()).filter(Boolean);
    if (o?.loai === "table" && /[\t\n]/.test(v)) { const c0 = +t.dataset.f.split(".").pop(), r = v.split("\n").map(x => x.split("\t").map(y => y.trim())); return sua(s => { const a = s.b[o.kb].v; r.forEach((x, i) => { const q = o.i + i; if (q >= 20) return; if (!a[q]) a[q] = a[0].map(() => ""); x.forEach((y, j) => { const c = c0 + j; if (c >= 8) return; while (a[0].length <= c) a.forEach(z => z.push("")); a[q][c] = y; }); }); }, { y: it }); }
    if (dong.length > 1 && o && /^(opt|tf|dong|list|cards|flow)$/.test(o.loai) && t.dataset.f === oDau(o, o.i)) { chen(t, dong[0]); return themY(it, dong.slice(1)); } chen(t, v);
  });

  /* ---- Bấm vào slide ---- */
  khung.addEventListener("focusin", e => { const t = e.target; if (t.closest(".demo")) return; const h2 = d.don && $(".pn>h2", root); if (h2) h2.parentNode.style.setProperty("--dn", h2.offsetTop + h2.offsetHeight + "px"); // dòng dẫn trống chỉ hiện ngay dưới tiêu đề khi đang sửa phần đầu slide
    mini.get("biet", 0) || (mini.set("biet", 1), $("#meo").hidden = true); const f = t.dataset.f; if (f !== undefined) { const c = /^b\.\d+\.v\.\d+\.(\d+)$/.exec(f); if (c) cot = +c[1]; } chonY(yCua(t)); nutBa(); if (nho() && (f !== undefined || t.matches("textarea"))) { cho = yCua(t) || f || ""; if (!xuong) phongTo(); } });
  let xuong = false, cho = null; // đợi nhả tay rồi mới phóng to, kẻo slide xê dịch giữa chừng và cú chạm rơi sang ô khác
  const phongTo = () => { if (cho === null) return; zoom = cho; cho = null; if (khung.contains(document.activeElement)) co(); };
  khung.addEventListener("mousedown", () => xuong = true, true); addEventListener("mouseup", () => { xuong = false; setTimeout(phongTo); }, true);
  khung.addEventListener("focusout", () => { el.classList.remove("go"); setTimeout(() => { nutBa(); if (zoom && !khung.contains(document.activeElement)) { zoom = ""; co(); } }, 180); });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") el.classList.remove("go"); }, { passive: true });
  khung.addEventListener("click", e => {
    const t = e.target, q = s => t.closest(s); let x; if (q("[data-f],textarea,.demo input,.demo button,.demo svg")) return;
    if (x = q("[data-ans]")) return sua(s => s.a = +x.dataset.ans, { y: "o." + x.dataset.ans }); if (x = q("[data-ds]")) { const it = yCua(x); return sua(s => getAt(s, it)[1] = +x.dataset.ds, { y: it }); } if (x = q(".drop")) return layAnh(q("[data-img-at]").dataset.imgAt); if (x = q("[data-run]")) return chayThu(x.dataset.run); if (x = q("[data-phut]")) return sua(s => { s.phut = clamp(1, 90, s.phut + +x.dataset.phut); }, { key: "phut" }); if (x = q("[data-min-d]")) { const it = yCua(x); return sua(s => { const b = getAt(s, it); b.v = clamp(1, 90, b.v + +x.dataset.minD); }, { y: it, key: "phut" + it }); } if (x = q("[data-pic]")) { chonY(yCua(x)); return chonHinh(x, x.dataset.pic); }
    const it = q("[data-it]"); if (!it) { document.activeElement?.blur?.(); return chonY(""); } if (q("[data-out]")) return;
    const a = $$("[data-f]", it).filter(f => yCua(f) === it.dataset.it); if (!a.length) return chonY(it.dataset.it); a.sort((p, q) => xa(p, e) - xa(q, e)); a[0].focus({ preventScroll: true }); datChon(a[0], 1e9, 1e9); // bấm vào chỗ trống của một ý thì con trỏ vào ô chữ gần nhất
  });
  const xa = (p, e) => { const r = p.getBoundingClientRect(); return Math.max(r.top - e.clientY, e.clientY - r.bottom, 0) + Math.max(r.left - e.clientX, e.clientX - r.right, 0) * .3; };
  vung.addEventListener("pointerdown", e => { if (e.target === vung || e.target === giay) { document.activeElement?.blur?.(); chonY(""); } }); vung.addEventListener("scroll", () => dat(), { passive: true });

  /* ---- Mã Python ---- */
  function goMa(t) { const p = t.dataset.src; truoc("ma" + p); setAt(slide(), p, t.value.replace(/\r/g, "")); $("pre", t.parentNode).innerHTML = codeLines(t.value); if (p.endsWith(".src")) { const q = p.slice(0, -4), b = getAt(slide(), q); $(".inp", t.closest(".code")).hidden = !coNhap(b.src); cuKet(b, q); } luu(); henFit(); henNho(); }
  function cuKet(b, p) { const t = TRACE.get(tkey(b)), h = $(`[data-runs="${p}"]`, root); if (t) { Object.assign(b, { out: t.out, err: t.err, steps: t.steps }); hienKet(b, p); if (h) h.textContent = ""; } else { b.steps = []; if (h) h.textContent = b.src.trim() ? "Mã đã đổi. Bấm Chạy thử để cập nhật kết quả." : ""; } }
  const hienKet = (b, p) => { const o = $(`[data-out="${p}"]`, root); if (o) o.innerHTML = esc(b.out) + (b.err ? `<em>${esc(b.err)}</em>` : ""); };
  async function chayThu(p) {
    const s = slide(), b = getAt(s, p), con = () => d && slide() === s && s.b.includes(b), noi = t => { const h = con() && $(`[data-runs="${p}"]`, root); if (h) h.textContent = t; }; if (!b.src.trim()) return noi("Chưa có mã để chạy.");
    try { const src = b.src, r = await Py.run(src, b.in || [], (x, p) => noi(Py.chu(x, p))); if (b.src !== src || !d?.s.includes(s)) return noi("Mã đã đổi. Bấm Chạy thử để cập nhật kết quả."); truoc(); Object.assign(b, { out: r.out, err: r.err, steps: r.thieu ? [] : r.steps }); luu(); henNho(); if (con()) { hienKet(b, p); henFit(); } noi(r.thieu ? "Chương trình đợi nhập thêm. Gõ vào ô dữ liệu nhập rồi chạy lại." : r.err ? "Chạy xong, có lỗi." : "Đã chạy xong."); if (r.thieu && con()) $(`[data-in="${p}"]`, root)?.focus(); }
    catch (x) { noi(x.message); }
  }
  khung.addEventListener("keydown", e => {
    const t = e.target; if (t.dataset.src === undefined) return; const a = t.selectionStart, z = t.selectionEnd, v = t.value, dat_ = (s, x, y = x) => { t.value = s; t.setSelectionRange(x, y); t.dispatchEvent(new InputEvent("input", { bubbles: true })); };
    if (e.key === "Tab" && !mod(e)) { const dau = v.lastIndexOf("\n", a - 1) + 1; if (e.shiftKey) { e.preventDefault(); const kh = /^ {1,4}/.exec(v.slice(dau))?.[0].length || 0; if (kh) dat_(v.slice(0, dau) + v.slice(dau + kh), Math.max(dau, a - kh), Math.max(dau, z - kh)); } else { e.preventDefault(); dat_(v.slice(0, a) + "    " + v.slice(z), a + 4); } }
    else if (e.key === "Enter" && !e.isComposing && !mod(e)) { e.preventDefault(); const dong = v.slice(v.lastIndexOf("\n", a - 1) + 1, a), thut = /^ */.exec(dong)[0] + (/:\s*(#.*)?$/.test(dong) ? "    " : ""); dat_(v.slice(0, a) + "\n" + thut + v.slice(z), a + 1 + thut.length); } else if (e.key === "Escape") t.blur();
  });

  /* ---- Ảnh và hình ---- */
  async function layAnh(p) { const f = (await chonTep("image/*"))[0]; if (f) nhanAnh(f, p); }
  /* p: chỗ đặt ảnh. Không có p thì tìm ô ảnh còn trống, không có nữa thì thêm một khối ảnh. */
  async function nhanAnh(f, p) {
    const s = slide(); let id; try { id = await Img.add(f); } catch (x) { return toast(x.message, { bad: true }); } if (!d || slide() !== s) return;
    if (!p && s.b) { const kb = s.b.findIndex(b => b.k === "img" && b.v.some(x => !x[0])); if (kb >= 0) p = `b.${kb}.v.${s.b[kb].v.findIndex(x => !x[0])}.0`; }
    if (p) return sua(s => setAt(s, p, /\.v\.\d+\.0$/.test(p) && s.b?.[+p.split(".")[1]]?.k === "img" ? id : "#" + id), { y: /\.0$/.test(p) ? p.slice(0, -2) : "" }); if (!s.b) return sua(s => s.pic = "#" + id); if (s.b.length > 4) return toast("Slide này đã đủ 5 khối. Hãy thêm một slide mới cho ảnh."); sua(s => s.b.push({ k: "img", v: [[id, ""]] }), { y: `b.${s.b.length}.v.0` });
  }
  async function themAnh(o) { const f = (await chonTep("image/*"))[0]; if (!f) return; let id; try { id = await Img.add(f); } catch (x) { return toast(x.message, { bad: true }); } sua(s => getAt(s, o.ls).splice(o.i + 1, 0, [id, ""]), { y: `${o.ls}.${o.i + 1}` }); }
  /* Hình trong bài đang mở đứng trước, rồi tới hình đồ vật dùng chung, sau cùng là tranh của các bài khác. Mỗi lần chỉ dựng tối đa 120 hình. */
  function khoHinh() {
    const trong = new Set(JSON.stringify(d.s).match(/ve-[\w-]+/g)?.map(x => x.replace(/-to$/, ""))), hang = x => trong.has(x) ? 0 : /^ve-o-/.test(x) ? 1 : x.startsWith("ve-") ? d.don ? 3 : 4 : 2;
    return Object.keys(TEN_HINH).filter(x => !(d.don && !x.startsWith("ve-")) && !/-to$/.test(x)).sort((a, b) => hang(a) - hang(b));
  }
  function chonHinh(at, p) {
    const s = slide(), cu = getAt(s, p) ?? "", y = chon, doi = (v, key) => sua(s => setAt(s, p, v), { y, key }), kho = khoHinh();
    pop(at, `<input type="search" id="hTim" placeholder="Tìm hình: máy tính, khoá, cô giáo" aria-label="Tìm hình" autocomplete="off"><div class="hl"></div><p class="ko"></p><div class="hc"><label>Chữ hoặc số<input id="hChu" maxlength="10" value="${esc(cu[0] === "=" ? cu.slice(1) : "")}" placeholder="VD: 1, if, A+" autocomplete="off"></label><button class="btn" data-x="anh">${ic("pic")}Ảnh của bạn</button><button class="btn" data-x="bo">Bỏ hình</button></div>`, { cls: "hinh", label: "Chọn hình", ready: (q, close) => {
      const tim = $("#hTim", q), ve = () => { const v = bare(tim.value.trim()), a = kho.filter(x => bare(TEN_HINH[x]).includes(v)); $(".hl", q).innerHTML = a.slice(0, 120).map(x => `<button data-h="${x}" title="${esc(TEN_HINH[x])}" aria-label="${esc(TEN_HINH[x])}"${x === cu.replace(/-to$/, "") ? ' class="on"' : ""}>${picSvg(x)}</button>`).join(""); $(".ko", q).textContent = !a.length ? "Không có hình nào khớp. Thử từ khác, hoặc dùng ảnh của bạn." : a.length > 120 ? `Còn ${a.length - 120} hình nữa. Gõ tên để tìm.` : ""; };
      ve(); tim.oninput = ve; tim.onkeydown = e => { if (e.key === "Enter") $("[data-h]", q)?.click(); };
      q.onclick = e => { const b = e.target.closest("button"); if (!b) return; close(); if (b.dataset.h) doi(b.dataset.h); else if (b.dataset.x === "bo") doi(""); else layAnh(p); }; $("#hChu", q).oninput = e => { const v = e.target.value.trim(); if (v) doi("=" + v, "chu" + p); }; $("#hChu", q).onkeydown = e => { if (e.key === "Enter") close(); }; if (matchMedia("(pointer:fine)").matches) tim.focus(); $(".on", q)?.scrollIntoView({ block: "center" });
    } });
  }
  vung.addEventListener("dragover", e => { if ([...e.dataTransfer.items].some(i => i.kind === "file")) { e.preventDefault(); vung.classList.add("tha"); } }); vung.addEventListener("dragleave", e => { if (!vung.contains(e.relatedTarget)) vung.classList.remove("tha"); });
  vung.addEventListener("drop", e => { vung.classList.remove("tha"); e.preventDefault(); const f = [...e.dataTransfer.files].find(f => f.type.startsWith("image/")), p = e.target.closest?.("[data-img-at]")?.dataset.imgAt || e.target.closest?.("[data-pic]")?.dataset.pic; if (f) nhanAnh(f, p); else if (e.dataTransfer.files.length) toast("Chỉ thả được tệp ảnh vào slide."); });

  /* ---- Bố cục, khối, màu, cỡ chữ ---- */
  function boCuc(at) {
    const s = slide(), kb = (s.b || []).findIndex(b => doiKhoi.items(b)), a = kb >= 0 ? doiKhoi.items(s.b[kb]) : null, kieu = a ? ["cards", "flow", "list", "vs", "table"].filter(x => !(x === "vs" && a.length > 3) || s.b[kb].k === "vs") : [""], TENB = { cards: "Thẻ có hình", flow: "Các bước", list: "Danh sách", vs: "So sánh", table: "Bảng", "": "Như hiện tại" };
    const bien = (x, fr) => { const c = copy(s); c.fr = fr; if (x && c.b[kb].k !== x) c.b[kb] = doiKhoi[x](copy(a)); return c; };
    pop(at, (d.don ? ["l"] : ["l", "t"]).map(fr => `${d.don ? "" : `<h3>${fr === "l" ? "Nền sáng" : "Nền màu"}</h3>`}<div class="luoi">${kieu.map(x => `<button class="ch${(d.don || s.fr === fr) && (!x || s.b[kb].k === x) ? " on" : ""}" data-b="${x}.${fr}"><div class="mini"></div><span>${TENB[x]}</span></button>`).join("")}</div>`).join(""), { cls: "bocuc", label: "Bố cục slide", ready: (q, close) => { $$("[data-b]", q).forEach(b => { const [x, fr] = b.dataset.b.split("."); hinhNho($(".mini", b), d, bien(x, fr), "ghost"); b.onclick = () => { close(); sua(s => Object.assign(s, bien(x, fr))); }; }); } });
  }
  function themKhoi(at) {
    const s = slide(); if (s.b.length > 4) return toast("Một slide chứa tối đa 5 khối. Hãy thêm một slide mới."); pop(at, `<div class="kl">${KHOI.map(([, t, p], i) => `<button data-i="${i}">${picSvg("ve-o-" + p)}<span>${t}</span></button>`).join("")}</div>`, { cls: "khois", label: "Thêm khối", ready: (q, close) => { q.onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; close(); const moi = KHOI[b.dataset.i][3](), j = s.b.length; if (moi.k === "code" && s.b.some(b => b.k === "code")) return toast("Mỗi slide chỉ có một khối mã. Hãy thêm một slide mới."); sua(s => s.b.push(moi), { y: /^(list|cards|flow|vs|table|img)$/.test(moi.k) ? `b.${j}.v.0` : "b." + j, f: /^(list|cards|flow|vs|table)$/.test(moi.k) ? `b.${j}.v.0.0` : /^(big|note)$/.test(moi.k) ? `b.${j}.v` : undefined }); if (moi.k === "code" || moi.k === "fix") $("textarea[data-src]", root)?.focus(); }; } });
  }
  function mau(at) { pop(at, `<div class="ml">${PAL.map(([c, t]) => `<button class="${c}${d.cls === c ? " on" : ""}" data-c="${c}"><i>${picSvg(slide().pic?.[0] !== "#" && slide().pic || "star")}</i><span>${t}</span></button>`).join("")}</div><div class="hai"><button class="btn" data-d="0" aria-pressed="${!d.dk}">Nền sáng</button><button class="btn" data-d="1" aria-pressed="${!!d.dk}">Nền tối</button></div>`, { cls: "mau", side: "end", label: "Màu của cả bài", ready: q => { q.onclick = e => { const b = e.target.closest("button"); if (!b) return; suaBai(d => b.dataset.c ? d.cls = b.dataset.c : d.dk = +b.dataset.d); $$("[data-c]", q).forEach(x => x.classList.toggle("on", x.dataset.c === d.cls)); $$("[data-d]", q).forEach(x => x.setAttribute("aria-pressed", +x.dataset.d === d.dk)); }; } }); }
  const coChu = () => { const e = $(".bd", root) || root, v = parseFloat(e.style.getPropertyValue("--k")) || 1; return { v, max: $(".code", root) ? 1.3 : $(".bd", root) ? 1.25 : 1 }; };
  function coChuDoi(x) { const s = slide(), z = s.z || 1, { v, max } = coChu(), that = v / max; if (x > 0 && that < z - .03) return toast("Chữ đã to hết mức slide này chứa được. Bớt chữ hoặc tách làm 2 slide thì chữ mới to hơn."); const f = document.activeElement?.dataset?.f, c = f && vung_(document.activeElement)[0], moi = clamp(.6, 1.6, Math.round((Math.min(z, that + .001) + x * .1) * 10) / 10); if (moi === z) return; const y = chon; sua(s => moi === 1 ? delete s.z : s.z = moi, { y, key: "co" }); if (f) vao(f, c); }
  function chat() { // báo khi chữ không vừa hoặc nhỏ quá, kèm cách sửa
    const box = $("#chat"), { v, max } = coChu(), t = root.classList.contains("tight"), nhoQua = !t && v / max < .58; box.hidden = !t && !nhoQua; if (box.hidden) return; $("span", box).textContent = t ? "Slide này nhiều chữ quá, phần cuối bị cắt." : "Chữ trên slide này khá nhỏ, ngồi cuối lớp khó đọc."; $("button", box).hidden = !tachDuoc(slide());
  }
  const phanTach = s => (s.b || []).findIndex(b => /^(list|cards|flow|table|img)$/.test(b.k) && b.v.length > (b.k === "table" ? 3 : 1)), tachDuoc = s => phanTach(s) >= 0 || s.b?.length > 1;
  function tach() {
    const s = slide(), kb = phanTach(s), b2 = { ...copy(s), id: uid(), t: s.t + (/\(tiếp\)$/.test(s.t) ? "" : " (tiếp)"), note: "" };
    if (kb >= 0) { const b = s.b[kb], a = b.k === "table" ? 1 : 0, giua = a + Math.ceil((b.v.length - a) / 2); b2.b[kb].v = [...(a ? [copy(b.v[0])] : []), ...copy(b.v.slice(giua))]; b2.b.splice(0, kb); suaBai(d => { d.s[n].b[kb].v.splice(giua); d.s[n].b.splice(kb + 1); d.s.splice(n + 1, 0, b2); }); } else { const m = Math.ceil(s.b.length / 2); b2.b.splice(0, m); suaBai(d => { d.s[n].b.splice(m); d.s.splice(n + 1, 0, b2); }); } toast("Đã tách làm 2 slide.", { act: "Hoàn tác", fn: hoan, cua: "soan" });
  }

  /* ---- Thêm slide ---- */
  async function themSlide() {
    const v = await dialog(`<header class="dh"><h2>Thêm slide</h2><button class="btn" type="button" data-v="dan">${ic("file")}Dán dàn ý</button><button class="tn" type="button" data-v="" aria-label="Đóng">${ic("x")}</button></header><div class="mk">${KIEU.map(([g, a], x) => `<h3>${g}</h3><div class="luoi">${a.map(([t], y) => `<button type="button" class="ch" data-v="${x}.${y}"><div class="mini"></div><span>${t}</span></button>`).join("")}</div>`).join("")}</div>`, { cls: "wide", ready: q => { const a = $$(".ch", q); let i = 0; const ve = () => { for (const t = performance.now(); i < a.length && performance.now() - t < 24; i++) { const [x, y] = a[i].dataset.v.split("."); hinhNho($(".mini", a[i]), { cls: d.cls, don: d.don, dk: d.dk, lop: "" }, { id: "", ...KIEU[x][1][y][1]() }, "ghost"); } if (i < a.length && q.open) requestAnimationFrame(ve); }; requestAnimationFrame(ve); } });
    if (!v) return; if (v === "dan") { const a = await hoiDanY("Thêm vào bài", { cls: d.cls, don: d.don }); if (a) themVao(a); return; } const [x, y] = v.split("."), s = { id: uid(), note: "", lead: "", ...KIEU[x][1][y][1]() }; themVao([s]);
    const ma = $("textarea[data-src]", root); if (plain(s.t)) { const f = $$("[data-f]", root).find(e => e.dataset.f !== "t" && e.dataset.f !== "lead"); if (f && !nho()) vao(f.dataset.f); } else if (!nho()) vao("t") || ma?.focus();
  }

  /* ---- Cả bài ---- */
  function nutBa() {
    if (!d) return; $("#sLui").disabled = !lui.length; $("#sToi").disabled = !toi.length; const s = slide(), f = khung.contains(document.activeElement) && document.activeElement.dataset.f !== undefined; $("#tBo").disabled = $("#tKhoi").disabled = s.k !== "std"; $("#tDam").disabled = !f; let [t, c] = Kho.get(d.id) ? Kho.tt : ["Bài mẫu, sửa là tự lưu", ""]; if (c === "ok" && Kho.thieuAnh(d.id)) t = "Đã lưu, riêng ảnh chỉ có trên máy này"; const e = $("#sTT"); if (e.textContent !== t) e.textContent = t; e.className = c; if (c === "bad" && nutBa.bao !== t) { nutBa.bao = t; toast(t, { bad: 1, ms: 12000 }); } // màn hình hẹp không có chỗ cho câu trạng thái
  }
  async function thongTin() {
    const h = Kho.ho, v = await dialog(`<h2>Thông tin trên trang bìa</h2><p>Tên giáo viên và tên trường dùng chung cho mọi bài, chỉ cần điền một lần.</p><label class="o">Giáo viên<input id="iGv" value="${esc(h.gv)}" autocomplete="name"></label><label class="o">Trường<input id="iTr" value="${esc(h.truong)}" autocomplete="organization"></label><label class="o">Lớp của bài này<input id="iLop" value="${esc(d.lop)}" autocomplete="off"></label><div class="btns"><button class="btn" type="button" data-v="">Thôi</button><button class="btn main" data-ok="1">Lưu</button></div>`, { cls: "small", ready: q => { q.lay = () => [$("#iGv", q).value.trim(), $("#iTr", q).value.trim(), $("#iLop", q).value.trim()]; q.addEventListener("close", () => q.kq = q.lay()); thongTin.q = q; } });
    if (!v) return; const [gv, truong, lop] = thongTin.q.kq; Kho.setHo({ gv, truong }); if (lop !== d.lop) suaBai(d => d.lop = lop); else veHet();
  }
  async function phongChu() { const p = Kho.ho.phong, v = await dialog(`<h2>Phông chữ trong tệp PowerPoint</h2><p>Chọn phông có sẵn trên máy sẽ mở tệp, để chữ không bị lệch.</p><div class="lc"><button class="btn" type="button" data-v="segoe" aria-pressed="${p !== "arial"}" style="font-family:'Segoe UI',system-ui">Segoe UI, có trên máy Windows</button><button class="btn" type="button" data-v="arial" aria-pressed="${p === "arial"}" style="font-family:Arial">Arial, máy nào cũng có</button></div>`, { cls: "small" }); if (v) { Kho.setHo({ phong: v }); toast("Tệp PowerPoint sẽ dùng phông " + (v === "arial" ? "Arial." : "Segoe UI.")); } }
  const phim_ = () => dialog(`<h2>Phím tắt</h2><dl class="pt">${[["Enter", "Thêm ý mới, hoặc sang ô kế"], ["Shift + Enter", "Xuống dòng trong cùng một ô"], ["Ctrl + B", "In đậm phần đang bôi"], ["Ctrl + Z, Ctrl + Y", "Hoàn tác, làm lại"], ["Ctrl + M", "Thêm slide"], ["Ctrl + D", "Nhân bản slide"], ["↑ ↓", "Sang slide khác, khi đang chọn ở dải slide"], ["Alt + ↑ ↓", "Đổi thứ tự slide"], ["F5", "Trình chiếu từ đầu"], ["Shift + F5", "Trình chiếu từ slide này"]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><div class="btns"><button class="btn main" type="button" data-v="1">Đóng</button></div>`, { cls: "small" });
  const menuBai = at => { const goc = d.src && slugOf(d.src) === d.id, sua_ = !!Kho.get(d.id); menu(at, [...(matchMedia("(max-width:620px)").matches ? [{ ic: "redo", t: "Làm lại", off: $("#sToi").disabled, fn: lam }, ...(d.don ? [] : [{ ic: "drop", t: "Màu của cả bài", fn: () => mau(at) }]), "-"] : []), { ic: "user", t: "Tên giáo viên, trường, lớp", fn: thongTin }, { ic: "big", t: "Phông chữ PowerPoint", d: Kho.ho.phong === "arial" ? "Arial" : "Segoe UI", fn: phongChu }, { ic: "file", t: "Tải tệp bài (.json)", d: "Để sao lưu hoặc gửi đồng nghiệp", fn: () => Tep.xuat([d]).then(ok => ok && toast("Đã tạo tệp bài. Người nhận bấm Mở tệp bài ở trang danh sách để mở.")) }, { ic: "dup", t: "Nhân bản cả bài", fn: () => App.nhanBai(d.id) }, { ic: "key", t: "Phím tắt", fn: phim_ }, "-", goc ? { ic: "undo", t: "Khôi phục bài mẫu gốc", off: !sua_, bad: 1, fn: () => App.khoiPhuc(d.id) } : { ic: "bin", t: "Xoá bài này", bad: 1, off: !sua_, fn: () => App.xoaBai(d.id) }], "end"); };
  const slugOf = id => { const L = lessons.find(L => L.id === id); return L ? slug(L) : ""; };
  const caoGhi = () => { const g = $("#sGhi"); g.style.height = ""; g.style.height = Math.min(document.activeElement === g ? 150 : 64, g.scrollHeight + 2) + "px"; };

  function mo(id, m = 0) {
    const r = baiCua(id); if (!r) return false; if (d && d.id !== id) dong(); d = Kho.get(id) || r; n = clamp(0, d.s.length - 1, m); lui = []; toi = []; dau = { k: "", t: 0 }; el.hidden = false; $("#meo").hidden = !!mini.get("biet", 0); $("#sMoi span").textContent = "Thêm slide"; veHet(); ds.children[n]?.scrollIntoView({ block: "nearest", inline: "nearest" }); document.title = (d.t || "Bài chưa đặt tên") + " | Slide Tin học 10"; return true;
  }
  function dong() { if (!d) return; clearTimeout(hNho); popNow?.close(); $$("#toasts [data-cua=soan]").forEach(t => t.remove()); for (const o of the.values()) io.unobserve(o.li); the.clear(); ds.innerHTML = khung.innerHTML = phu.innerHTML = ""; el.hidden = true; d = root = null; document.title = "Slide Tin học 10"; }

  $("#sVe").onclick = () => App.ve(); $("#sLui").onclick = hoan; $("#sToi").onclick = lam; $("#sMau").onclick = e => mau(e.currentTarget); $("#sKhac").onclick = e => menuBai(e.currentTarget); $("#sChieu").onclick = () => App.chieu(d.id, n); $("#sTai").onclick = e => { document.activeElement?.blur?.(); taiPptx(d, e.currentTarget); }; $("#sMoi").onclick = themSlide;
  $("#tBo").onclick = e => boCuc(e.currentTarget); $("#tKhoi").onclick = e => themKhoi(e.currentTarget); $("#tHinh").onclick = e => { chonY(""); chonHinh(e.currentTarget, "pic"); }; $("#tDam").onclick = dam; $("#tNho").onclick = () => coChuDoi(-1); $("#tTo").onclick = () => coChuDoi(1); $("#tNhan").onclick = nhanSlide; $("#tXoa").onclick = xoaSlide; $("#chat button").onclick = tach; $("#meo button").onclick = () => { mini.set("biet", 1); $("#meo").hidden = true; }; $("#sThu").onclick = () => { document.activeElement?.blur?.(); chonY(""); zoom = ""; co(); };
  $("#thanh").addEventListener("mousedown", e => e.preventDefault());
  $("#sTen").oninput = e => { truoc("ten"); const cu = d.t, s = d.s[0]; d.t = e.target.value; if (s.k === "cover" && (plain(s.t).replace(/\s+/g, " ").trim() === cu.trim() || !plain(s.t))) { s.t = d.t; if (!n) { root = null; ve(); } henNho(); } luu(); }; $("#sTen").onkeydown = e => { if (e.key === "Enter" || e.key === "Escape") e.target.blur(); };
  $("#sGhi").oninput = e => { truoc("ghi" + slide().id); slide().note = e.target.value; luu(); caoGhi(); }; $("#sGhi").onfocus = $("#sGhi").onblur = () => setTimeout(caoGhi);
  new ResizeObserver(() => { if (d) co(); }).observe(vung);
  const phongMoi = () => { if (!d) return; henFit(); for (const o of the.values()) { o.cu = true; if (o.thay) veNho(o); } }; document.fonts?.ready.then(phongMoi); document.fonts?.addEventListener?.("loadingdone", phongMoi);
  Kho.on((viec, id) => { if (!d) return; if (viec === "tt") nutBa(); else if (viec === "ho-so") { if (!khung.contains(document.activeElement) && slide().k === "cover") ve(); henNho(); } else if (viec === "bai" && id === d.id && Date.now() - goLuc > 4000) { const r = Kho.get(id); if (!r) return App.ve(); d = r; lui = []; toi = []; n = Math.min(n, d.s.length - 1); veHet(); toast("Bài này vừa được cập nhật từ nơi khác."); } });

  /* ---- Phím tắt ---- */
  addEventListener("keydown", e => {
    if (!d || el.hidden || $("dialog[open]") || !$("#chieu").hidden) return; const t = e.target, go = t.matches?.("input,textarea") || t.isContentEditable, c = e.key.toLowerCase();
    if (mod(e) && !e.altKey) { const q = { z: e.shiftKey ? lam : hoan, y: lam, m: themSlide, d: nhanSlide, b: go && t.dataset.f !== undefined ? dam : null, s: () => { Kho.xaHet(); toast("Trang tự lưu sau mỗi lần sửa, bạn không cần bấm lưu."); } }[c]; if (q && !(t.id && c === "z" && t.matches("input:not(#sTen)"))) { e.preventDefault(); q(); } else if (!go && !getSelection().toString() && c === "c") { chepSlide(); } return; }
    if (e.key === "F5") { e.preventDefault(); return App.chieu(d.id, e.shiftKey ? n : 0); }
    if (e.key === "Tab" && t.dataset?.f !== undefined) { const o = /^b\.(\d+)\.v\.(\d+)\.(\d+)$/.exec(t.dataset.f), b = o && slide().b[o[1]]; if (b?.k === "table" && !e.shiftKey && +o[2] === b.v.length - 1 && +o[3] === b.v[0].length - 1) { e.preventDefault(); if (themY(yCua(t))) vao(`b.${o[1]}.v.${+o[2] + 1}.0`); } else if (keO(t, e.shiftKey ? -1 : 1)) e.preventDefault(); return; }
    if (e.key === "Backspace" && t.dataset?.f !== undefined && !e.isComposing) { if (xoaRong(t)) e.preventDefault(); return; }
    if (e.key === "Escape") { if (go) t.blur(); else chonY(""); return; } if (go) return; const tr = t.closest?.(".th") || t === document.body;
    if (e.altKey && (c === "arrowup" || c === "arrowdown") && tr) { e.preventDefault(); return doiCho(n, n + (c === "arrowup" ? -1 : 1)); } if (/^(arrowup|arrowleft|pageup)$/.test(c) && tr) { e.preventDefault(); chonSlide(n - 1, { focus: true }); } else if (/^(arrowdown|arrowright|pagedown)$/.test(c) && tr) { e.preventDefault(); chonSlide(n + 1, { focus: true }); } else if (c === "home" && tr) chonSlide(0, { focus: true }); else if (c === "end" && tr) chonSlide(1e9, { focus: true });
    else if ((c === "delete" || c === "backspace") && tr) { e.preventDefault(); if (chon) { const o = thuoc(chon); o.ls ? xoaY(o) : xoaKhoi(o.kb); } else xoaSlide(); } else if (c === "enter" && t.closest?.(".th")) { e.preventDefault(); vao($("[data-f]", root)?.dataset.f); }
  });
  document.addEventListener("paste", e => { if (!d || el.hidden || $("dialog[open]") || !$("#chieu").hidden || e.target.closest?.("input,textarea") || khung.contains(e.target)) return; const f = [...e.clipboardData.files].find(f => f.type.startsWith("image/")); if (f) { e.preventDefault(); nhanAnh(f); } else if (mini.get("bo-nho", null)) { e.preventDefault(); danSlide(); } });

  return { mo, dong, get d() { return d; }, get n() { return n; }, sang: chonSlide, themSlide };
})();

/* ================= Dàn ý thành slide =================
   Dòng trống ngăn các slide, dòng đầu là tiêu đề, mỗi dòng sau là một ý. Nhận ra câu trắc nghiệm, các bước đánh số, "tên: giải thích", bảng và mã Python. */
function tuDanY(txt, moi) {
  const nhom = []; let g = [], ma = false; for (const r of txt.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").split("\n")) { if (/^\s*```/.test(r)) { ma = !ma; g.push("```"); continue; } if (!ma && g.length && (!r.trim() || /^\s*#{1,4}\s/.test(r))) { nhom.push(g); g = []; } if (ma || r.trim()) g.push(ma ? r : r.trim().replace(/^#{1,4}\s+/, "")); } if (g.length) nhom.push(g);
  const out = [], S = o => ({ id: uid(), note: "", ...o }), bo = x => x.replace(/^(?:[-•*–+]|\d{1,2}[.)]|bước\s+\d+\s*[:.)-])\s*/i, "").trim(), cap = x => /^([^:]{2,42}):\s+(\S[\s\S]*)$/.exec(x);
  nhom.forEach((a, i) => {
    const t = a[0].replace(/^(?:slide|trang)\s*\d*\s*[:.–-]\s*/i, "").replace(/:$/, "").trim(), sau = a.slice(1);
    if (!i && moi && PHAN.some(x => bare(t).startsWith(bare(x)))) out.push(S({ k: "cover", no: "", t: "", lead: "", pic: "ve-bia-moi", cd: "", cap: "" })); // dàn ý không ghi tên bài
    else if (!i && moi) { out.push(S({ k: "cover", no: "", t, lead: sau.map(bo).join(" "), pic: "ve-bia-moi", cd: "", cap: "" })); return; }
    const mo = PHAN.findIndex(x => bare(t).startsWith(bare(x))); if (mo >= 0) { out.push(S(phan(mo))); if (!sau.length) return; } // tên một phần của tiết học
    const c0 = a.indexOf("```"); if (c0 >= 0) { let c1 = a.indexOf("```", c0 + 1); if (c1 < 0) c1 = a.length; const src = a.slice(c0 + 1, c1).join("\n"), kh = [...a.slice(1, c0), ...a.slice(c1 + 1)]; out.push(S({ k: "std", fr: "l", tag: "", t: c0 ? t : "Đoạn mã", lead: kh.map(bo).join("\n"), pic: "", b: [{ k: "code", src, out: "", err: "", steps: [] }] })); return; }
    const op = a.map((x, j) => [/^(\*?)\s*([A-Fa-f])[.)]\s*(.+?)(\*?)$/.exec(x), j]).filter(x => x[0] && x[1]); if (op.length > 1) { const dap = a.map(x => /^(?:đáp án|đáp án đúng|đúng)\s*(?:là)?\s*:?\s*([A-F])\b/i.exec(x)).find(Boolean), sao = op.findIndex(([m]) => m[1] || m[4]), gt = a.map(x => /^giải thích\s*:?\s*(.+)/i.exec(x)).find(Boolean); out.push(S({ k: "quiz", t: a.slice(0, op[0][1]).join(" ").replace(/^câu(?:\s*hỏi)?\s*\d*\s*[:.)]\s*/i, ""), o: op.slice(0, 6).map(([m]) => m[3].trim()), a: clamp(0, op.length - 1, dap ? "ABCDEF".indexOf(dap[1].toUpperCase()) : Math.max(0, sao)), e: gt ? gt[1] : "", pic: "", tag: "" })); return; }
    if (!sau.length) { out.push(S({ k: "sec", t, lead: "", pic: "=" + (out.filter(s => s.k === "sec").length + 1) })); return; }
    const bang = sau.filter(x => !/^[|\s:-]+$/.test(x)); if (bang.length > 1 && bang.every(x => x.includes("\t") || x.includes("|"))) { const r = bang.map(x => (x.includes("\t") ? x.split("\t") : x.replace(/^\||\|$/g, "").split("|")).map(y => y.trim())), m = Math.min(8, Math.max(...r.map(x => x.length))); out.push(S({ k: "std", fr: "l", tag: "", t, lead: "", pic: "", b: [{ k: "table", v: r.slice(0, 20).map(x => Array.from({ length: m }, (_, j) => x[j] || "")) }] })); return; }
    const so = sau.length > 1 && sau.every(x => /^(?:\d{1,2}[.)]|bước\s+\d+)/i.test(x)), y = sau.map(bo).filter(Boolean), cp = y.map(cap); if (y.length === 1) { out.push(S({ k: "std", fr: "l", tag: "", t, lead: "", pic: "ve-o-loa", b: [{ k: "big", v: y[0] }] })); return; }
    const kieu = so ? "flow" : cp.every(Boolean) && y.length < 7 ? "cards" : "list", moi_ = kieu === "flow" ? 5 : 6, H = [...GOI, "ve-o-cup", "ve-o-sachmo"]; for (let j = 0; j < y.length; j += moi_) { const p = y.slice(j, j + moi_); out.push(S({ k: "std", fr: "l", tag: "", t: t + (j ? " (tiếp)" : ""), lead: "", pic: "", b: [{ k: kieu, v: p.map((x, q) => { const m = cap(x); return kieu === "list" ? [x, "=" + (j + q + 1)] : [m ? m[1] : x, m ? m[2] : "", kieu === "flow" ? "=" + (j + q + 1) : H[q]]; }) }] })); }
  }); return chiaPhan(out);
}
const VI_DU = `Khởi động

Vòng lặp trong đời sống
Lặp lại một việc: Đánh răng mỗi sáng, tưới cây mỗi chiều
Biết trước số lần: Chạy 5 vòng sân
Không biết trước: Rửa bát đến khi sạch

Các bước giải bài toán
1. Đọc đề, tìm dữ liệu vào và ra
2. Viết thuật toán
3. Viết chương trình và chạy thử

Luyện tập

Câu 1: range(1, 5) cho mấy số?
A. 3
B. 4
C. 5
Đáp án: B
Giải thích: Các số là 1, 2, 3, 4.`;
/* Hộp dán dàn ý: bên trái là chữ, bên cạnh là slide sẽ có. Trả về danh sách slide hoặc null. */
async function hoiDanY(nut, kieu, moi = false) {
  let kq = []; const v = await dialog(`<header class="dh"><h2>Dán dàn ý</h2><button class="tn" type="button" data-v="" aria-label="Đóng">${ic("x")}</button></header><p>Chép dàn ý từ Word hoặc giáo án rồi dán vào đây. Dòng trống ngăn các slide, dòng đầu là tiêu đề, mỗi dòng sau là một ý. Dòng chỉ ghi Khởi động, Luyện tập… thành trang mở phần đó.</p><div class="dy"><textarea id="yChu" spellcheck="false" aria-label="Dàn ý" placeholder="${esc(VI_DU)}"></textarea><div class="xt" aria-live="polite"><p class="ko">Slide sẽ hiện ở đây.</p></div></div><div class="btns"><button class="btn" type="button" id="yMau">Xem ví dụ</button><button class="btn main" data-ok="1" disabled>${esc(nut)}</button></div>`, { cls: "wide", ready: q => {
    const o = $("#yChu", q), xt = $(".xt", q), ok = $("[data-ok]", q); let h = 0; const ve = () => { kq = tuDanY(o.value, moi); ok.disabled = !kq.length; ok.textContent = kq.length ? `${nut} (${kq.length} slide)` : nut; xt.innerHTML = kq.length ? `<div class="luoi">${kq.map(() => `<div class="ch"><div class="mini"></div></div>`).join("")}</div>` : `<p class="ko">Slide sẽ hiện ở đây.</p>`; $$(".mini", xt).slice(0, 40).forEach((b, i) => hinhNho(b, { ...kieu, dk: 0, lop: "" }, kq[i])); };
    o.oninput = () => { clearTimeout(h); h = setTimeout(ve, 250); }; $("#yMau", q).onclick = () => { o.value = (moi ? "Câu lệnh lặp\n\n" : "") + VI_DU; ve(); }; o.focus();
  } }); return v ? kq : null;
}
