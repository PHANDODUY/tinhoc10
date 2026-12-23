"use strict";
/* Trang danh sách bài, và phần chuyển qua lại giữa ba màn hình: danh sách, soạn bài, trình chiếu. */

const App = (() => {
  const nha = $("#nha"), dsMau = $("#list"), cua = $("#cuaToi"); let man = "nha", cuon = 0, day = 0, tuDau = "nha"; // day: số bước lịch sử trang này đã thêm vào

  /* ---- Chuyển màn hình ---- */
  const nav = (how, u) => { try { history[how + "State"](null, "", u); return true; } catch { return false; } }, goc = () => location.pathname + location.search;
  const dat = (how, h) => { if (location.hash === h) return; if (nav(how, h) && how === "push") day++; };
  function doc() { // địa chỉ dạng #bai-16-4 hoặc #chieu-bai-16-4
    let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} const chieu = h.startsWith("chieu-"); if (chieu) h = h.slice(6); if (!h) return null; if (baiCua(h)) return { id: h, n: 0, chieu }; const m = /^(.+)-(\d+)$/.exec(h); return m && baiCua(m[1]) ? { id: m[1], n: m[2] - 1, chieu } : null;
  }
  function hien(m, id, n) {
    popNow?.close(); if (man === "nha" && m !== "nha") cuon = scrollY; const truoc = man; if (m !== "chieu") Chieu.dong();
    if (m === "soan") { nha.hidden = true; if (truoc === "chieu" && Soan.d?.id === id) Soan.sang(n, { focus: true }); else if (!Soan.d || Soan.d.id !== id) { if (!Soan.mo(id, n)) return hien("nha"); } else Soan.sang(n); man = m; }
    else if (m === "chieu") { const b = Soan.d?.id === id ? Soan.d : baiCua(id); if (truoc !== "chieu") tuDau = truoc; man = m; nha.hidden = true; Chieu.mo(b, n, { sau: thoatChieu, toanMan: true }); }
    else { Soan.dong(); man = m; nha.hidden = false; ve(); if (truoc !== "nha") scrollTo(0, cuon); }
  }
  /* Lùi bằng lịch sử của trình duyệt để nút Back hoạt động đúng; nếu lệnh lùi không tới nơi (trang nằm trong khung) thì tự chuyển */
  function lui(xong) { if (day > 0) { day--; let da = false; const f = () => { if (!da) { da = true; removeEventListener("popstate", f); xong(); } }; tam = f; addEventListener("popstate", f); history.back(); setTimeout(f, 350); } else xong(); }
  let tam = null;
  function thoatChieu(n) { const m = tuDau; lui(() => { tam = null; if (m === "soan" && Soan.d) { hien("soan", Soan.d.id, n); nav("replace", "#" + Soan.d.id + (n ? "-" + (n + 1) : "")); } else { hien("nha"); nav("replace", goc()); } }); }
  const veNha = () => lui(() => { tam = null; hien("nha"); if (location.hash) nav("replace", goc()); });
  const mo = (id, n = 0) => { const b = baiCua(id); if (!b) return; dat("push", "#" + id + (n ? "-" + (n + 1) : "")); hien("soan", id, n); };
  const chieu = (id, n = 0) => { const b = Soan.d?.id === id ? Soan.d : baiCua(id); if (!b) return; popNow?.close(); try { document.documentElement.requestFullscreen?.()?.catch(() => {}); } catch {} dat("push", "#chieu-" + id + (n ? "-" + (n + 1) : "")); hien("chieu", id, n); };
  function route() { if (tam) return; const r = doc(); if (!r) { if (man !== "nha") hien("nha"); return; } if (r.chieu) { if (man !== "chieu") hien("chieu", r.id, r.n); } else if (man !== "soan" || Soan.d?.id !== r.id || Soan.n !== r.n) hien("soan", r.id, r.n); }
  addEventListener("popstate", () => { if (!tam) { day = Math.max(0, day - 1); route(); } }); addEventListener("hashchange", () => { if (!tam) route(); });

  /* ---- Danh sách bài ---- */
  /* Tìm theo đầu từ. Gõ có dấu thì so cả dấu (hàm khác phạm), gõ không dấu thì bỏ dấu cả hai bên. */
  const tu = x => " " + plain(x).normalize("NFC").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim(), khop = (chu, q) => { const v = tu(q), kd = bare(v); return v.trim() === kd.trim() ? bare(chu).includes(kd) : chu.includes(v); };
  const hay = new Map(lessons.map(L => [slug(L), tu([label(L), L.t, L.hook, ...L.goals, ...L.recap, ...L.s.flatMap(s => [s.t || (s.quiz || s.tf)?.q, s.note]), ...L.s.flatMap(s => s.b || []).flatMap(b => /^(cards|flow|vs|list|table)$/.test(b.k) ? b.v.flat(2) : [])].filter(x => x && typeof x === "string" && !/^ve-/.test(x)).join(" "))])), nho = L => isAI(L) ? "Bài " + L.id.slice(2) : "Bài " + L.id;
  const HINH_CD = ["chip", "cau", "can", "chumau", "conran", "mutn", "robot"].map(x => "ve-o-" + x), soSlide = new Map(lessons.map(L => [slug(L), L.s.length + 3]));
  dsMau.innerHTML = topics.map(([t], i) => { const g = lessons.filter(L => L.topic === i); if (!g.length) return ""; const a = g[0].id, b = g[g.length - 1].id; return `<section class="topic" id="cd${i + 1}"><h2>${picSvg(HINH_CD[i])}<span>${t}<small>${i === 6 ? "Khung nội dung 2422, 6 bài" : `Chủ đề ${i + 1}, ` + (a === b ? "bài " + a : `bài ${a} đến ${b}`)}</small></span></h2><div class="grid">${g.map(L => `<article class="les" data-l="${slug(L)}"><div class="hinh" aria-hidden="true">${picSvg(L.canh, { kin: 1 })}</div><div class="tx"><span class="nh">${nho(L)}<i></i></span><button class="mo"><b>${esc(L.t)}</b></button></div>${nut2()}</article>`).join("")}</div></section>`; }).join("");
  function nut2() { return `<div class="vl"><button class="tn" data-v="chieu">${ic("play")}Chiếu</button><button class="tn" data-v="pptx">${ic("down")}<span>PowerPoint</span></button></div>`; }
  $("#chips").innerHTML = topics.map((_, i) => `<button data-cd="${i + 1}">${["Máy tính, xã hội", "Mạng, Internet", "Đạo đức, pháp luật", "Đồ hoạ", "Lập trình Python", "Hướng nghiệp", "Trí tuệ nhân tạo"][i]}</button>`).join("");
  $("#chips").onclick = e => { const b = e.target.closest("[data-cd]"); if (b) { if ($("#find").value) { $("#find").value = ""; tim(); } $("#cd" + b.dataset.cd).scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" }); } };
  nha.addEventListener("click", e => { const a = e.target.closest("[data-l]"), b = e.target.closest("[data-v]"); if (!a) return; const id = a.dataset.l; if (b?.dataset.v === "chieu") chieu(id); else if (b?.dataset.v === "pptx") taiPptx(baiCua(id), b); else if (b?.dataset.v === "khac") menuBai(b, id); else mo(id); });
  const menuBai = (at, id) => { const d = Kho.get(id), mau = !!mauGoc(id); if (d) menu(at, [{ ic: "pen", t: "Mở để sửa", fn: () => mo(id) }, { ic: "dup", t: "Nhân bản cả bài", fn: () => nhanBai(id) }, { ic: "file", t: "Tải tệp bài (.json)", d: "Để sao lưu hoặc gửi đồng nghiệp", fn: () => Tep.xuat([d]) }, "-", mau ? { ic: "undo", t: "Khôi phục bài mẫu gốc", bad: 1, fn: () => khoiPhuc(id) } : { ic: "bin", t: "Xoá bài này", bad: 1, fn: () => xoaBai(id) }], "end"); };
  const the = new Map();
  function ve() { // các bài đã sửa hoặc tự tạo, mới nhất ở đầu
    if (man !== "nha") return; const a = Kho.all(), q = $("#find").value.trim(); cua.hidden = !a.length; const luoi = $(".grid", cua), co = new Set(a.map(d => d.id)); for (const [id, e] of the) if (!co.has(id)) { e.remove(); the.delete(id); }
    a.forEach((d, i) => { let e = the.get(d.id); if (!e) { e = document.createElement("article"); e.className = "les cua"; e.dataset.l = d.id; e.innerHTML = `<div class="mini"></div><div class="tx"><span class="nh"></span><button class="mo"><b></b></button></div>${nut2()}`; $(".vl", e).insertAdjacentHTML("beforeend", `<button class="tn" data-v="khac" aria-label="Việc khác với bài này">${ic("more")}</button>`); the.set(d.id, e); } if (luoi.children[i] !== e) luoi.insertBefore(e, luoi.children[i] || null);
      const L = d.src && lessons.find(L => L.id === d.src); $(".nh", e).textContent = [L ? nho(L) : `${d.s.length} slide`, d.lop, "sửa " + ago(d.u)].filter(Boolean).join(", "); $("b", e).textContent = d.t || "Bài chưa đặt tên"; if (e.u !== d.u) { e.u = d.u; hinhNho($(".mini", e), d, d.s[0]); } e.hidden = !!q && !khop(tu(d.t + " " + d.lop + " " + d.s.map(s => plain(s.t)).join(" ")), q); });
    for (const b of $$(".les", dsMau)) $("i", b).textContent = Kho.get(b.dataset.l) ? "Đã sửa" : soSlide.get(b.dataset.l) + " slide"; cua.hidden = !a.length || [...luoi.children].every(e => e.hidden);
  }
  function tim() { const q = $("#find").value.trim(); let c = 0; $$(".topic", dsMau).forEach(s => { let k = 0; $$(".les", s).forEach(b => { const y = !q || khop(hay.get(b.dataset.l), q); b.hidden = !y; k += y; }); s.hidden = !k; c += k; }); $("#count").textContent = !q ? "" : c ? c + " bài mẫu" : "Không có bài mẫu nào khớp. Thử từ ngắn hơn."; ve(); }
  $("#find").oninput = tim;

  /* ---- Việc với cả bài ---- */
  function nhanBai(id) { const d = copy(baiCua(id)); d.id = "b-" + uid(); d.t = d.t + " (bản 2)"; for (const s of d.s) s.id = uid(); if (d.s[0].k === "cover") d.s[0].t = d.t; Kho.luu(d, true); toast("Đã nhân bản bài."); man === "soan" ? hien("soan", d.id, 0) : ve(); if (man === "soan") nav("replace", "#" + d.id); }
  async function xoaBai(id) { const d = Kho.get(id); if (!d || !await sure("Xoá bài này?", `Bài “${d.t || "chưa đặt tên"}” và ${d.s.length} slide sẽ bị xoá khỏi danh sách.`, "Xoá bài")) return; const lai = Kho.xoa(id); if (man === "soan") veNha(); else ve(); toast("Đã xoá bài.", { act: "Hoàn tác", fn: () => { lai(); ve(); } }); }
  async function khoiPhuc(id) { const d = Kho.get(id); if (!d || !await sure("Khôi phục bài mẫu gốc?", "Mọi chỗ bạn đã sửa trong bài này sẽ mất, bài trở về như lúc đầu.", "Khôi phục")) return; const lai = Kho.xoa(id), dang = man; if (dang === "soan") { Soan.dong(); hien("soan", id, 0); nav("replace", "#" + id); } else ve(); toast("Đã khôi phục bài mẫu.", { act: "Hoàn tác", fn: () => { lai(); if (man === "soan") { Soan.dong(); hien("soan", id, 0); } else ve(); } }); }
  /* Bài mới đủ năm phần của tiết học, mỗi phần có sẵn một vài slide để điền */
  const KHUNG = ["Trang bìa", "Kiểm tra bài cũ", "Câu hỏi có đáp án ẩn", "Khởi động", "Câu hỏi mở đầu", "Mục tiêu bài học", "Hình thành kiến thức", "Khái niệm", "Ba ý có hình", "Các bước", "Điều cần nhớ", "Luyện tập", "Trắc nghiệm", "Đúng hay sai", "Vận dụng", "Thực hành", "Việc về nhà"], kieu = t => KIEU.flatMap(g => g[1]).find(k => k[0] === t)[1]();
  async function taoBai() {
    let ten = ""; const v = await dialog(`<header class="dh"><h2>Tạo bài mới</h2><button class="tn" type="button" data-v="" aria-label="Đóng">${ic("x")}</button></header><label class="o">Tên bài<input id="nTen" placeholder="VD: Ôn tập giữa kì 1" autocomplete="off"></label><h3>Bắt đầu từ</h3><div class="lc ba">${[["khung", "ve-p-kien-thuc", "Khung đủ các phần", `${KHUNG.length} slide trống, từ kiểm tra bài cũ đến vận dụng`], ["dan", "ve-o-butchi", "Dán dàn ý", "Chép từ Word hoặc giáo án, trang tự chia slide"], ["trong", "ve-bia-moi", "Chỉ trang bìa", "Tự thêm từng slide"]].map(([v, p, a, b]) => `<button type="button" class="btn" data-v="${v}">${picSvg(p)}<span><b>${a}</b>${b}</span></button>`).join("")}</div>`, { ready: q => { const i = $("#nTen", q); i.oninput = () => ten = i.value.trim(); i.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("[data-v=khung]", q).focus(); } }; i.focus(); } });
    if (!v) return; let s; if (v === "dan") { s = await hoiDanY("Tạo bài", { cls: "xanh", don: 1 }, !ten); if (!s) return; if (ten) s.unshift({ id: uid(), note: "", ...kieu("Trang bìa"), t: ten }); else ten = plain(s[0].t); } else s = (v === "khung" ? KHUNG : KHUNG.slice(0, 1)).map(t => ({ id: uid(), note: "", lead: "", ...kieu(t) })); chiaPhan(s);
    if (s[0].k === "cover") s[0].t = ten; const d = { id: "b-" + uid(), src: "", t: ten, cls: "xanh", don: 1, dk: 0, lop: "", u: 0, s }; Kho.luu(d, true); mo(d.id, v === "khung" && ten ? 1 : 0);
  }
  async function moTep(files) { if (!files.length) return; try { const a = await Tep.nhap(files); toast(a.length > 1 ? `Đã mở ${a.length} bài, xem ở phần Bài của tôi.` : "Đã mở bài."); if (a.length === 1) mo(a[0].id); else { ve(); cua.scrollIntoView({ behavior: "smooth" }); } } catch (e) { toast(e.message, { bad: true, ms: 7000 }); } }
  $("#hMoi").onclick = taoBai; $("#hMo").onclick = async () => moTep(await chonTep(".json,application/json", true)); $("#hSao").onclick = () => Tep.xuat(Kho.all());
  addEventListener("dragover", e => { if (man === "nha" && [...e.dataTransfer.items].some(i => i.kind === "file")) e.preventDefault(); }); addEventListener("drop", e => { if (man !== "nha" || !e.dataTransfer.files.length) return; e.preventDefault(); moTep([...e.dataTransfer.files]); });
  /* Cả 40 bài trong một tệp zip, bài nào đã sửa thì lấy bản đã sửa */
  $("#hBo").onclick = async e => {
    const b = e.currentTarget, chu = $("span", b), cu = chu.textContent; if (b.disabled) return; b.disabled = true; try { const f = []; for (const [i, L] of lessons.entries()) { chu.textContent = `Đang tạo bài ${i + 1}/${lessons.length}`; const d = baiCua(slug(L)); f.push([`${i < 34 ? topics[L.topic][0].replace(/[^\p{L}\d ,]/gu, "") : "Trí tuệ nhân tạo"}/${Pptx.ten(d).replace(/_(bai|tri)/, (m, x) => "_" + String(i + 1).padStart(2, "0") + "_" + x)}`, await Pptx.make(d, Kho.ho, { phong: Kho.ho.phong })]); } chu.textContent = "Đang gói lại"; const z = await Pptx.zip(f, "application/zip"); chu.textContent = cu; b.disabled = false; if (await dialog(`<h2>Bộ 40 bài đã sẵn sàng</h2><p>Tệp nặng ${(z.size / 1048576).toFixed(1).replace(".", ",")} MB, chia theo từng chủ đề. Tải về rồi giải nén để dùng.</p><div class="btns"><button class="btn" type="button" data-v="">Thôi</button><button class="btn main" data-ok="1">Tải tệp zip</button></div>`, { cls: "small" })) await Tep.luu(z, "TinHoc10_40-bai-PowerPoint.zip"); }
    catch (x) { console.error(x); toast("Chưa tạo được bộ tệp. Hãy thử lại, hoặc tải từng bài.", { bad: true }); } finally { b.disabled = false; chu.textContent = cu; }
  };

  Kho.on(k => { if (k === "ds" || k === "bai" || k === "ho-so") ve(); });
  $("#oCua").innerHTML = picSvg("ve-trang-chu");
  /* Trên claude.ai trang tự tải lại khi có bản mới: giữ nguyên chỗ đang xem */
  const hot = window.claude?.hot; hot?.snapshot?.(() => { Kho.xaHet(); return { q: $("#find").value, h: location.hash, y: scrollY }; }); let lai = null; hot?.ready?.(x => { if (!x) return; lai = x; if (daMo) khoi(); });
  let daMo = false; const khoi = () => { if (!lai) return; if (lai.q) { $("#find").value = lai.q; tim(); } if (lai.h && lai.h !== location.hash) nav("replace", lai.h); route(); if (man === "nha" && lai.y) scrollTo(0, lai.y); lai = null; };
  Kho.san.then(() => { daMo = true; ve(); route(); khoi(); });
  const thuLai = () => { if (document.fonts) ["400 1em 'JetBrains Mono'", "700 1em 'JetBrains Mono'", "700 1em 'Be Vietnam Pro'", "600 1em 'Be Vietnam Pro'", "500 1em 'Be Vietnam Pro'"].forEach(f => document.fonts.load(f, "aăạế").catch(() => {})); }; setTimeout(thuLai, 600);

  return { hash: h => { if (man === "soan") dat("replace", h); }, hashChieu: (id, n) => { if (man === "chieu") dat("replace", "#chieu-" + id + (n ? "-" + (n + 1) : "")); }, mo, ve: veNha, chieu, nhanBai, xoaBai, khoiPhuc, get man() { return man; } };
})();
