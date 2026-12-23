"use strict";
/* Lưu bài.
   Bản chính nằm trong trình duyệt (IndexedDB "tin10"). Khi trang chạy trên claude.ai và người dùng đã đăng nhập, mỗi bài còn có một bản riêng tư trong tài khoản để mở được trên máy khác: bản nào sửa sau thì thắng.
   Ảnh nằm riêng, bài chỉ giữ mã ảnh. Đoạn mã giống hệt bài mẫu thì không lưu lại vết chạy, vì trang đã có sẵn. */

/* ---- Làm sạch dữ liệu đọc từ ngoài vào ----
   Tệp nhập, bản trên tài khoản và bản cũ trong máy đều đi qua đây, nên phần dựng slide không bao giờ gặp thứ lạ. */
const sach = (() => {
  const chu = (v, n = 4000) => typeof v === "string" ? v.replace(/\r\n?/g, "\n").slice(0, n) : typeof v === "number" ? String(v) : "";
  const mang = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], hinh = v => typeof v === "string" && v.length < 90 && (/^#[\w-]{4,40}$/.test(v) || hopLe(v)) ? v : "", so = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== "" ? clamp(a, b, +v) : d;
  const khoi = {
    list: b => ({ v: mang(b.v, 14).map(x => [chu(x?.[0]), hinh(x?.[1])]), ph: chu(b.ph, 90) }), cards: b => ({ v: mang(b.v, 8).map(x => [chu(x?.[0]), chu(x?.[1]), hinh(x?.[2])]), ph: chu(b.ph, 90) }), flow: b => ({ v: mang(b.v, 8).map(x => [chu(x?.[0]), chu(x?.[1]), hinh(x?.[2])]) }),
    vs: b => ({ v: mang(b.v, 3).map(x => [chu(x?.[0]), mang(x?.[1], 12).map(y => chu(y)), hinh(x?.[2])]) }), table: b => { const r = mang(b.v, 24).filter(Array.isArray), n = clamp(1, 8, Math.max(1, ...r.map(x => x.length))); return { v: r.map(x => Array.from({ length: n }, (_, i) => chu(x[i]))) }; },
    big: b => ({ v: chu(b.v), ph: chu(b.ph, 90), ...(b.an ? { an: 1 } : {}) }), note: b => ({ v: chu(b.v), ph: chu(b.ph, 90), ...(typeof b.pic === "string" ? { pic: hinh(b.pic) } : {}) }),
    code: b => ({ src: chu(b.src, 20000), out: chu(b.out, 40000), err: chu(b.err, 1000), steps: mang(b.steps, 500).filter(s => Array.isArray(s) && s.length === 5).map(s => [+s[0] || 0, vars(s[1]), chu(s[2], 80), vars(s[3]), +s[4] || 0]), ...(b.in?.length ? { in: mang(b.in, 60).map(x => chu(x, 400)) } : {}) }),
    fix: b => ({ v: [chu(b.v?.[0], 8000), chu(b.v?.[1], 8000)] }), demo: b => ({ v: TEN_DEMO[b.v] ? b.v : "bin" }), img: b => ({ v: mang(b.v, 3).map(x => [/^[\w-]{4,40}$/.test(x?.[0]) ? x[0] : "", chu(x?.[1]), ...(x?.[2] ? [1] : [])]) }),
    chart: b => ({ kind: CHART[b.kind] ? b.kind : "lap", v: Array.from({ length: 6 }, (_, i) => chu(b.v?.[i], 300)) }), time: b => ({ v: Math.round(so(b.v, 1, 90, 5)) })
  }, vars = o => o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).slice(0, 60).map(([k, v]) => [k.slice(0, 60), chu(v, 400)])) : {};
  const mot = b => { if (!b || !khoi[b.k]) return null; const r = { k: b.k, ...khoi[b.k](b) }; if (!r.ph) delete r.ph; if (b.k === "code" && b.mau) { const t = TRACE.get(tkey(r)); if (t) Object.assign(r, { out: t.out, err: t.err, steps: t.steps }); } return Array.isArray(r.v) && !r.v.length ? null : r; };
  const slide = s => { if (!s || typeof s !== "object") return null; const c = { id: chu(s.id, 60) || uid(), k: "std", t: chu(s.t), note: chu(s.note, 8000), ...(/^(cover|sec)$/.test(s.k) ? {} : { tag: chu(s.tag, 80) }), ...(Number.isInteger(s.ph) && PHAN[s.ph] ? { ph: s.ph } : {}) }, z = so(s.z, .6, 1.6, 1); if (z !== 1) c.z = z;
    if (s.k === "cover" || s.k === "sec") return { ...c, k: s.k, ...(s.k === "cover" ? { cd: chu(s.cd, 300), no: chu(s.no), cap: chu(s.cap, 600) } : s.phut ? { phut: Math.round(so(s.phut, 1, 90, 5)) } : {}), lead: chu(s.lead), pic: hinh(s.pic) };
    if (s.k === "quiz") { const o = mang(s.o, 6).map(x => chu(x)); while (o.length < 2) o.push(""); return { ...c, k: "quiz", o, ...(Array.isArray(s.oh) ? { oh: o.map((_, i) => hinh(s.oh[i])) } : {}), a: Math.round(so(s.a, 0, o.length - 1, 0)), e: chu(s.e), pic: hinh(s.pic) }; }
    if (s.k === "tf") { const v = mang(s.v, 6).map(x => [chu(x?.[0]), x?.[1] ? 1 : 0, ...(hinh(x?.[2]) ? [hinh(x[2])] : [])]); return { ...c, k: "tf", v: v.length ? v : [["", 1]], e: chu(s.e), pic: hinh(s.pic) }; }
    return { ...c, fr: s.fr === "t" ? "t" : "l", lead: chu(s.lead), pic: hinh(s.pic), b: mang(s.b, 5).map(mot).filter(Boolean) }; };
  return d => { if (!d || typeof d !== "object") return null; const s = mang(d.s, 200).map(slide).filter(Boolean); if (!s.length) return null; const seen = new Set(); for (const x of s) { while (seen.has(x.id)) x.id = uid(); seen.add(x.id); }
    return { id: /^[\w.~:@+-]{2,60}$/.test(d.id) ? d.id : "b-" + uid(), src: lessons.some(L => L.id === d.src) ? d.src : "", t: chu(d.t, 300), cls: PAL.some(p => p[0] === d.cls) ? d.cls : "tim", dk: d.dk ? 1 : 0, ...(d.don ? { don: 1 } : {}), lop: chu(d.lop, 60), u: so(d.u, 0, 9e15, 0), s }; };
})();
/* Gói bài để lưu: bỏ kết quả chạy của những đoạn mã trùng bài mẫu */
const goi = d => { const c = copy(d); for (const s of c.s) for (const b of s.b || []) if (b.k === "code") { const t = TRACE.get(tkey(b)); if (t && t.out === b.out && t.err === b.err) { delete b.out; delete b.err; delete b.steps; b.mau = 1; } } return c; };
const anhCua = d => { const a = new Set(), p = v => { if (v?.[0] === "#") a.add(v.slice(1)); }; for (const s of d.s) { p(s.pic); s.oh?.forEach(p); if (s.k === "tf") s.v.forEach(x => p(x[2])); for (const b of s.b || []) { if (b.k === "img") b.v.forEach(x => x[0] && a.add(x[0])); else if (b.k === "note") p(b.pic); else if (b.k === "list") b.v.forEach(x => p(x[1])); else if (/^(cards|flow|vs)$/.test(b.k)) b.v.forEach(x => p(x[2])); } } return a; };

/* ---- Kho trong trình duyệt ---- */
const Db = (() => {
  let p = null, chet = false; const nho = { decks: new Map(), imgs: new Map(), meta: new Map() }; // khi trình duyệt không cho lưu thì giữ tạm trong bộ nhớ
  const open = () => p ||= new Promise((res, rej) => { const h = setTimeout(() => rej(new Error("chờ lâu")), 4000); try { const r = indexedDB.open("tin10", 1); r.onupgradeneeded = () => { for (const n of ["decks", "imgs", "meta"]) r.result.createObjectStore(n); }; r.onsuccess = () => { clearTimeout(h); r.result.onversionchange = () => r.result.close(); res(r.result); }; r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  const run = async (st, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(st, mode), q = fn(t.objectStore(st)); t.oncomplete = () => res(q?.result); t.onerror = t.onabort = () => rej(t.error || new Error("huỷ")); }); };
  return {
    get ok() { return !chet; },
    async all(st) { try { const [k, v] = [await run(st, "readonly", s => s.getAllKeys()), await run(st, "readonly", s => s.getAll())]; return k.map((x, i) => [x, v[i]]); } catch { chet = true; return [...nho[st]]; } },
    async get(st, k) { if (!chet) try { return await run(st, "readonly", s => s.get(k)); } catch { chet = true; } return nho[st].get(k); },
    async put(st, k, v) { if (chet) { nho[st].set(k, v); throw new Error("không lưu được"); } try { await run(st, "readwrite", s => s.put(v, k)); } catch (e) { nho[st].set(k, v); throw e; } },
    async del(st, k) { nho[st].delete(k); if (!chet) await run(st, "readwrite", s => s.delete(k)); }
  };
})();

/* ---- Ảnh của người dùng ---- */
const Img = (() => {
  const co = new Map(), may = new Map(), cho = new Map(), MAX = 1680; // co: mã ảnh → { blob, w, h, a, url }; may: mã ảnh → mã tệp trên tài khoản
  const bam = async b => { const u = new Uint8Array(await b.arrayBuffer()); let x = 0xdeadbeef ^ u.length, y = 0x41c6ce57 ^ u.length; for (let i = 0; i < u.length; i++) { x = Math.imul(x ^ u[i], 2654435761); y = Math.imul(y ^ u[i], 1597334677); } return "a" + (x >>> 0).toString(36) + (y >>> 0).toString(36); };
  const nap = blob => new Promise((res, rej) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { res(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.")); }; i.src = u; });
  const ra = (cv, t, q) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error("Không xử lí được ảnh này.")), t, q));
  async function add(file) {
    if (file.size > 40e6) throw new Error("Ảnh nặng quá 40 MB. Hãy chọn ảnh nhỏ hơn."); const i = await nap(file); let w = i.naturalWidth || 1200, h = i.naturalHeight || 900, blob = file; const k = Math.min(1, MAX / Math.max(w, h)), svg = /svg/.test(file.type);
    if (!(k === 1 && /png|gif/.test(file.type) && file.size < 1.5e6)) { const z = svg ? MAX / Math.max(w, h) : k, cv = document.createElement("canvas"); w = cv.width = Math.max(1, Math.round(w * z)); h = cv.height = Math.max(1, Math.round(h * z)); const x = cv.getContext("2d"); x.drawImage(i, 0, 0, w, h); let trong = false; if (!/jpe?g/.test(file.type)) { const t = document.createElement("canvas"); t.width = t.height = 48; const c = t.getContext("2d"); c.drawImage(cv, 0, 0, 48, 48); const p = c.getImageData(0, 0, 48, 48).data; for (let j = 3; j < p.length; j += 4) if (p[j] < 250) { trong = true; break; } } blob = await ra(cv, trong ? "image/png" : "image/jpeg", .88); }
    return luu({ blob: new Blob([blob], { type: blob.type || "image/png" }), w, h });
  }
  async function luu(r, id) { id ||= await bam(r.blob); if (!co.has(id)) { co.set(id, { ...r, url: URL.createObjectURL(r.blob) }); cho.delete(id); await Db.put("imgs", id, { blob: r.blob, w: r.w, h: r.h, a: r.a }).catch(() => {}); } return id; }
  function get(id) {
    if (co.has(id)) return Promise.resolve(co.get(id)); if (cho.has(id)) return cho.get(id);
    const p = (async () => { let r = await Db.get("imgs", id); if (!r?.blob && may.has(id)) try { const q = await fetch("/_blob/" + encodeURIComponent(may.get(id))); if (q.ok) { const blob = await q.blob(), i = await nap(blob); r = { blob, w: i.naturalWidth, h: i.naturalHeight, a: may.get(id) }; Db.put("imgs", id, r).catch(() => {}); } } catch {} if (!r?.blob) { cho.delete(id); return null; } co.set(id, { ...r, url: URL.createObjectURL(r.blob) }); cho.delete(id); return co.get(id); })();
    cho.set(id, p); return p;
  }
  return { add, get, luu, may, co, into(i) { const id = i.dataset.img, c = co.get(id); const co_ = r => { i.closest(".mat")?.classList.remove("mat"); if (i.src !== r.url) i.src = r.url; }; if (c) { co_(c); return Promise.resolve(); } return get(id).then(r => { if (r) co_(r); else { i.closest(".fr,.ip,.pic")?.classList.add("mat"); i.alt = "Không tìm thấy ảnh"; } }); } };
})();

/* ---- Các bài đã sửa hoặc tự tạo ---- */
const Kho = (() => {
  const bai = new Map(), nghe = new Set(), hen = {}, ho = { gv: "", truong: "", phong: "segoe", hieu: 1, u: 0 }; let may = "khong", col = null, taisan = null, daDoc = false, loi = "", dangGhi = 0, bc = null; // may: khong | cho | ok | ban | loi
  const mayU = new Map(), ban = new Set(), bao = (k, id) => nghe.forEach(f => f(k, id));
  try { bc = new BroadcastChannel("tin10"); bc.onmessage = async e => { const { id } = e.data || {}; if (!id) return; if (id === "ho-so") { Object.assign(ho, await Db.get("meta", "ho-so")); return bao("ho-so"); } const r = await Db.get("decks", id); if (r && r.u > (bai.get(id)?.u || 0)) { nhanVao(r); bao("bai", id); } }; } catch {}
  const nhanVao = r => { if (r.x) { bai.set(r.id, { id: r.id, x: 1, u: r.u }); return true; } const d = sach(r); if (!d) return false; if (r.a) for (const [i, a] of Object.entries(r.a)) if (typeof a === "string") Img.may.set(i, a); bai.set(d.id, d); return true; };
  const san = (async () => { const [ds, h] = [await Db.all("decks"), await Db.get("meta", "ho-so")]; for (const [, r] of ds) if (r) nhanVao(r); if (h) Object.assign(ho, h); noiMay(); })();

  /* ghi vào trình duyệt, gộp các lần sửa sát nhau */
  function ghi(id, ngay) {
    clearTimeout(hen[id]); dangGhi = 1; bao("tt");
    const lam = async () => { delete hen[id]; const d = bai.get(id); if (!d) return; try { await Db.put("decks", id, d.x ? d : goi(d)); loi = ""; bc?.postMessage({ id }); } catch { loi = "may"; } dangGhi = Object.keys(hen).length; bao("tt"); };
    if (ngay) return lam(); hen[id] = setTimeout(lam, 350);
  }
  const luu = (d, ngay) => { d.u = Math.max(Date.now(), d.u + 1); const moi = !bai.has(d.id) || bai.get(d.id).x; bai.set(d.id, d); ghi(d.id, ngay); henMay(d.id, ngay ? 0 : 2500); if (moi) { bao("ds"); try { navigator.storage?.persist?.().catch?.(() => {}); } catch {} } };
  const xoa = id => { const d = bai.get(id); if (!d) return; bai.set(id, { id, x: 1, u: Math.max(Date.now(), d.u + 1) }); ghi(id, true); henMay(id, 0); bao("ds"); return () => { luu(d, true); bao("ds"); }; };
  const setHo = o => { Object.assign(ho, o); ho.u = Date.now(); Db.put("meta", "ho-so", { ...ho }).then(() => bc?.postMessage({ id: "ho-so" })).catch(() => {}); henMay("ho-so", 1500); bao("ho-so"); };

  /* tài khoản claude.ai */
  let ghiMay = true, daLen = false; // ghiMay: người này được lưu vào tài khoản; daLen: đã lưu lên được ít nhất một lần
  const henM = {}, henMay = (id, ms) => { if (!col || !daDoc || !ghiMay) return; clearTimeout(henM[id]); henM[id] = setTimeout(() => { delete henM[id]; dayLen(id); }, ms); bao("tt"); };
  async function noiMay() {
    const use = window.claude?.use; if (typeof use !== "function") return; may = "cho"; bao("tt"); let db = null, user = null, uid_ = null;
    try { [db, user, taisan] = await Promise.all([use("db"), use("user"), use("assets").catch(() => null)]); uid_ = db && user ? await user.id() : null; if (uid_ && await user.can("data.write") === false) ghiMay = false; } catch {}
    if (!uid_) { may = "khong"; return bao("tt"); } col = db.collection("data/users/" + uid_);
    try { col.onSnapshot(snap => { let doi = false; for (const q of snap.docs) doi = nhan(q.id, q.data()) || doi; if (doi) bao("ds"); if (!snap.metadata?.fromCache && !daDoc) { daDoc = true; may = ghiMay ? "ok" : "khong"; for (const id of [...bai.keys(), "ho-so"]) henMay(id, 300); } bao("tt"); }, () => { may = daDoc ? "loi" : "khong"; bao("tt"); }); } catch { may = "khong"; bao("tt"); }
  }
  function nhan(id, r) { if (!r || typeof r.u !== "number") return false; mayU.set(id, r.u);
    if (id === "ho-so") { if (r.u > ho.u) { for (const k of ["gv", "truong", "phong"]) if (typeof r[k] === "string") ho[k] = r[k].slice(0, 200); ho.u = r.u; Db.put("meta", "ho-so", { ...ho }).catch(() => {}); bao("ho-so"); } return false; }
    if (r.a) for (const [i, a] of Object.entries(r.a)) if (typeof a === "string") Img.may.set(i, a);
    if ((bai.get(id)?.u || 0) >= r.u) return false; try { const d = r.x ? { id, x: 1, u: r.u } : { ...JSON.parse(r.j), id, u: r.u, a: r.a }; if (!nhanVao(d)) return false; Db.put("decks", id, r.x ? d : goi(bai.get(id))).catch(() => {}); bao("bai", id); return true; } catch { return false; } }
  async function dayLen(id) {
    if (!col || !daDoc) return; const la = id === "ho-so", d = la ? ho : bai.get(id); if (!d || !d.u || ((mayU.get(id) || 0) >= d.u && !anhCho.delete(id))) return bao("tt"); if (ban.has(id)) return henMay(id, 1200); ban.add(id); may = "ban"; bao("tt"); const u = d.u;
    try { if (la) await col.doc(id).set({ v: 1, u, gv: ho.gv, truong: ho.truong, phong: ho.phong }); else if (d.x) await col.doc(id).set({ v: 1, u, x: 1 });
      else { const a = await dayAnh(d); let g = goi(d), j = JSON.stringify(g); if (new Blob([j]).size > 235e3) { for (const s of g.s) for (const b of s.b || []) if (b.k === "code") b.steps = []; j = JSON.stringify(g); } if (new Blob([j]).size > 250e3) throw { code: "to" }; await col.doc(id).set({ v: 1, u, t: plain(d.t).slice(0, 200), j, a }); if (taisan && [...anhCua(d)].some(i => !a[i] && Img.co.has(i)) && (lanAnh[id] = (lanAnh[id] || 0) + 1) <= 3) { anhCho.add(id); henMay(id, 15000); } }
      daLen = true; mayU.set(id, Math.max(u, mayU.get(id) || 0)); may = "ok"; loi = loi === "may" ? loi : ""; if ((la ? ho : bai.get(id))?.u > u) henMay(id, 1500);
    } catch (e) { const m = String(e?.code), tuChoi = /^(invalid_argument|not_granted|revoked|capability_)/.test(m);
      if (tuChoi && (!daLen || m === "revoked")) { ghiMay = false; may = "khong"; for (const k in henM) { clearTimeout(henM[k]); delete henM[k]; } } // chỉ được xem trang thì claude.ai không cho lưu: bài vẫn nằm trên máy này
      else { may = "loi"; loi = m === "to" ? "to" : m === "quota_exceeded" ? "day" : tuChoi ? "hong" : "mang"; if (loi === "mang") henMay(id, 20000); } }
    ban.delete(id); bao("tt");
  }
  const anhCho = new Set(), lanAnh = {}; // bài có ảnh chưa đưa được lên tài khoản
  async function dayAnh(d) { const a = {}; for (const i of anhCua(d)) { let m = Img.may.get(i); if (!m && taisan) try { const r = await Img.get(i); if (r) { m = r.a || (await taisan.upload(r.blob)).id; r.a = m; Img.may.set(i, m); Db.put("imgs", i, { blob: r.blob, w: r.w, h: r.h, a: m }).catch(() => {}); } } catch {} if (m) a[i] = m; } return a; }
  const xaHet = () => { for (const id of Object.keys(hen)) ghi(id, true); for (const id of Object.keys(henM)) { clearTimeout(henM[id]); delete henM[id]; dayLen(id); } };
  addEventListener("pagehide", xaHet); document.addEventListener("visibilitychange", () => { if (document.hidden) xaHet(); });

  return { san, ho, setHo, luu, xoa, xaHet, on: f => { nghe.add(f); return () => nghe.delete(f); }, get: id => { const d = bai.get(id); return d && !d.x ? d : null; }, all: () => [...bai.values()].filter(d => !d.x).sort((a, b) => b.u - a.u),
    /* bài đã lên tài khoản mà ảnh thì chưa: claude.ai chỉ cho chủ trang và người sửa trang tải ảnh lên */
    thieuAnh: id => { const d = bai.get(id); return may === "ok" && !!d && !d.x && [...anhCua(d)].some(i => !Img.may.has(i)); },
    /* câu trạng thái cho người dùng: [chữ, kiểu] */
    get tt() { if (loi === "may" || !Db.ok) return ["Trình duyệt này không cho lưu. Hãy tải tệp bài về máy.", "bad"]; if (loi === "to") return ["Bài quá dài để lưu lên tài khoản, vẫn còn trên máy này", "bad"]; if (loi === "hong") return ["Bài này chưa lên được tài khoản, vẫn còn trên máy này", "bad"]; if (loi === "day") return ["Tài khoản đã hết chỗ lưu, bài vẫn còn trên máy này", "bad"]; if (loi === "mang") return ["Đã lưu trên máy này, đang chờ mạng để lưu lên tài khoản", ""]; if (dangGhi || ban.size || Object.keys(henM).length) return ["Đang lưu…", ""]; return may === "ok" ? ["Đã lưu vào tài khoản", "ok"] : ["Đã lưu trên máy này", "ok"]; } };
})();

/* ---- Tệp bài: xuất để sao lưu hay gửi đồng nghiệp, nhập lại, và nhận tệp của trang cũ ---- */
const Tep = (() => {
  const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, tuB64 = (s, type) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type }); };
  let dl; const nut = () => dl ??= typeof window.claude?.use === "function" ? window.claude.use("downloads").catch(() => null) : Promise.resolve(0); // 0: trang thường, tải bằng <a download>
  /* Trả về true nếu tệp đã được đưa cho người dùng */
  async function luu(blob, ten) {
    const d = await nut();
    if (d) try { await d.save({ filename: ten, data: blob }); return true; } catch (e) { if (e?.code === "declined") return false; toast(e?.code === "rate_limited" ? "Tải nhiều tệp quá nhanh. Hãy đợi một chút rồi thử lại." : "Chưa tải được tệp. Hãy thử lại.", { bad: true }); return false; }
    const web = document.documentElement.dataset.web || ""; // địa chỉ trang web riêng, build.py ghi vào bản trên claude.ai
    if (d === null) { await dialog(`<h2>Chưa tải tệp được ở đây</h2><p>claude.ai chỉ cho tải tệp khi chủ trang mời bạn vào với quyền chỉnh sửa. Mở bằng liên kết công khai thì bạn vẫn sửa và trình chiếu được, nhưng không tải về được.</p><p>${web ? `Trang <a href="${esc(web)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\/|\/$/g, ""))}</a> có đủ các bài này và ai cũng tải được. Bài bạn vừa sửa ở đây không tự chuyển sang đó.` : "Hãy xin chủ trang bản trang web riêng, ở đó ai cũng tải được."}</p><div class="btns"><button class="btn main" type="button" data-v="1">Đã hiểu</button></div>`, { cls: "small" }); return false; }
    const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); return true;
  }
  async function xuat(ds) { const anh = {}; for (const d of ds) for (const i of anhCua(d)) if (!anh[i]) { const r = await Img.get(i); if (r) anh[i] = { t: r.blob.type, w: r.w, h: r.h, d: await b64(r.blob) }; } return luu(new Blob([JSON.stringify({ dinhdang: "tin10", v: 1, bai: ds.map(goi), anh })], { type: "application/json" }), ds.length === 1 ? Pptx.ten(ds[0]).replace(/pptx$/, "json") : `TinHoc10_sao-luu-${ds.length}-bai.json`); }
  async function nhap(files) { // trả về các bài đã thêm
    const them = []; for (const f of files) { let o; try { o = JSON.parse(await f.text()); } catch { throw new Error(`Tệp “${f.name}” không phải tệp bài của trang này. Hãy chọn tệp có đuôi .json.`); }
      if (o?.dinhdang === "tin10" && Array.isArray(o.bai)) { for (const [i, r] of Object.entries(o.anh || {})) if (/^[\w-]{4,40}$/.test(i) && /^image\/(png|jpeg|gif|webp)$/.test(r?.t)) await Img.luu({ blob: tuB64(r.d, r.t), w: +r.w || 1, h: +r.h || 1 }, i); for (const x of o.bai) { const d = sach(x); if (d) them.push(d); } }
      else for (const x of Array.isArray(o) ? o : Array.isArray(o?.lessons) ? o.lessons : [o]) if (Array.isArray(x?.slides)) { const d = sach(await trangCu(x)); if (d) them.push(d); } }
    if (!them.length) throw new Error("Tệp này không có bài nào đọc được."); for (const d of them) { if (Kho.get(d.id) || d.src) { d.id = "b-" + uid(); } Kho.luu(d, true); } return them;
  }
  /* Tệp xuất từ trang tinhoc-slides cũ */
  async function trangCu(o) {
    const T = v => typeof v === "string" ? v.trim() : "", anh = async i => { const m = /^data:(image\/[\w.+-]+);base64,(.+)$/s.exec(i?.src || ""); if (!m) return ""; try { return await Img.add(tuB64(m[2], m[1])); } catch { return ""; } }, phut = v => clamp(1, 90, parseInt(/\d+/.exec(T(v))?.[0] || 5)), dong = v => T(v).split(/\n+/).map(x => x.replace(/^[-•*]\s*/, "").trim()).filter(Boolean), y = (a, p) => (Array.isArray(a) ? a : []).map(T).filter(Boolean).map((x, i) => [x, p || "=" + (i + 1)]), s = [];
    const note = n => typeof n === "string" ? n : [T(n?.intro), n?.time && "Thời gian: " + T(n.time), n?.question && "Câu hỏi: " + T(n.question)].filter(Boolean).join("\n"), S = (x, k) => ({ id: uid(), note: note(x.notes), t: T(x.title), ...k }), std_ = (x, pic, b, k = {}) => S(x, { k: "std", fr: "l", lead: "", pic, b: b.filter(Boolean), ...k });
    const G = { cover: async x => { const i = await anh(x.image); return S(x, { k: "cover", no: T(o.topic), lead: T(o.goals), pic: i ? "#" + i : "book" }); }, objectives: x => std_(x, "target", [{ k: "list", v: [["Kiến thức", x.knowledge, "bulb"], ["Kĩ năng", x.skill, "hand"], ["Phẩm chất", x.quality, "heart"]].filter(r => T(r[1])).map(r => [r[0] + ": " + T(r[1]), r[2]]) }]), agenda: x => std_(x, "list", [{ k: "list", v: y(x.items) }]), bullets: x => std_(x, "list", [{ k: "list", v: y(x.items, "check") }]), summary: x => std_(x, "star", [{ k: "list", v: y(x.items, "check") }]), process: x => std_(x, "arrow", [{ k: "flow", v: y(x.items).map(([t, p]) => [t, "", p]) }]),
      warmup: x => std_(x, "bolt", [{ k: "big", v: T(x.prompt) }, { k: "time", v: phut(x.duration) }]), section: x => S(x, { k: "sec", lead: "", pic: "=" + (T(x.number).replace(/^0+/, "") || "1") }), concept: x => std_(x, "book", [{ k: "big", v: T(x.definition) }, T(x.example) && { k: "note", v: T(x.example) }]), code: x => std_(x, "snake", [{ k: "code", src: x.code || "", out: x.output || "", err: "", steps: [] }]), table: x => std_(x, "grid", [{ k: "table", v: x.rows }], { fr: "t" }), comparison: x => std_(x, "scale", [{ k: "vs", v: [[T(x.leftTitle), dong(x.left), "box"], [T(x.rightTitle), dong(x.right), "layers"]] }]),
      "image-text": async x => std_(x, "image", [{ k: "img", v: [[await anh(x.image), T(x.caption || x.text)]] }]), flowchart: x => std_(x, "loop", [{ k: "chart", kind: "lap", v: [x.start, x.init, x.condition, x.body, x.output, x.end].map(T) }]), debug: x => std_(x, "bug", [{ k: "fix", v: [x.code || "", x.solution || ""] }, T(x.reason) && { k: "note", v: T(x.reason) }], { fr: "t", lead: T(x.hint) }), practice: x => std_(x, "keys", [{ k: "flow", v: y(x.items).map(([t, p]) => [t, "", p]) }, T(x.criteria) && { k: "note", v: T(x.criteria) }], { lead: T(x.task) }),
      quiz: x => S({ ...x, notes: [T(x.title), note(x.notes)].filter(Boolean).join("\n"), title: x.prompt }, { k: "quiz", o: (x.choices || []).map(T), a: x.correct, e: T(x.reason), pic: "ask" }), "group-activity": x => std_(x, "users", [{ k: "big", v: T(x.task) }, T(x.product) && { k: "note", v: T(x.product) }, { k: "time", v: phut(x.duration) }]), homework: x => std_(x, "house", [{ k: "list", v: [[T(x.task), "pen"]] }, T(x.reminder) && { k: "note", v: T(x.reminder) }]) }; G["code-output"] = G.code;
    for (const x of o.slides) s.push(await (G[x.type] || (z => std_(z, "bulb", [{ k: "big", v: T(z.prompt || z.text || z.title) }])))(x)); if (!Kho.ho.gv && (T(o.teacher) || T(o.school))) Kho.setHo({ gv: T(o.teacher), truong: T(o.school) });
    return { id: "b-" + uid(), src: "", t: T(o.title) || "Bài chưa đặt tên", cls: "xanh", dk: 0, lop: "", u: 0, s };
  }
  nut(); return { luu, xuat, nhap };
})();

/* Bài theo mã: bản người dùng đã sửa nếu có, không thì bài mẫu */
const mauGoc = id => { const L = lessons.find(L => slug(L) === id); return L ? fromLesson(L) : null; };
const baiCua = id => Kho.get(id) || mauGoc(id);

/* Tạo tệp PowerPoint rồi đưa cho người dùng. nut là nút vừa bấm, chữ trên nút cho biết đang tới slide nào. */
async function taiPptx(d, nut) {
  if (nut?.disabled) return; const chu = nut && ($("span", nut) || nut), cu = chu?.textContent; if (nut) nut.disabled = true;
  try {
    const f = await Pptx.make(d, Kho.ho, { phong: Kho.ho.phong, tick: (a, b) => { if (chu) chu.textContent = `Đang tạo ${a}/${b}`; } }); if (!await Tep.luu(f, Pptx.ten(d))) return;
    const thieu = d.s.map((s, i) => s.b?.some(b => b.k === "code" && b.src.trim() && !b.out && !b.err) ? i + 1 : 0).filter(Boolean);
    toast(thieu.length ? `Đã tạo tệp PowerPoint. Slide ${thieu.join(", ")} có mã chưa chạy thử nên ô Màn hình còn trống.` : "Đã tạo tệp PowerPoint. Chữ, bảng và hình trong tệp đều sửa tiếp được.", { ms: 6000 });
  } catch (e) { console.error(e); toast("Chưa tạo được tệp PowerPoint. Hãy thử lại; nếu vẫn lỗi, tải lại trang rồi bấm lần nữa.", { bad: true, ms: 7000 }); }
  finally { if (nut) { nut.disabled = false; chu.textContent = cu; } }
}
/* Mở hộp chọn tệp của máy */
const chonTep = (accept, multiple = false) => new Promise(res => { const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.multiple = multiple; i.style.display = "none"; document.body.append(i); i.onchange = () => { res([...i.files]); i.remove(); }; i.oncancel = () => { res([]); i.remove(); }; i.click(); });
