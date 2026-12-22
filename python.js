"use strict";
/* Chạy thử mã Python ngay trong trình duyệt bằng Pyodide 0.27.7 (Python 3.12 biên dịch sang WebAssembly, giấy phép MPL 2.0).
   Chỉ nạp khi có người bấm Chạy thử lần đầu. Mã chạy trong một luồng riêng: lặp vô hạn thì luồng đó bị tắt, trang không treo. */
const Py = (() => {
  const GIAY = 10;
  /* Năm tệp của Pyodide: { tên: [địa chỉ, số byte] }. Bình thường nằm trong thư mục py/ cạnh trang.
     build.py ghi địa chỉ khác vào <html data-py="…">: kho jsdelivr cho bản một tệp, tệp đính kèm /_blob/… cho bản trên claude.ai. */
  const GOI = JSON.parse(document.documentElement.dataset.py || "null") || { "pyodide.js": ["py/pyodide.js", 14913], "pyodide.asm.js": ["py/pyodide.asm.js", 1255688], "pyodide.asm.wasm": ["py/pyodide.asm.wasm", 10105545], "python_stdlib.zip": ["py/stdlib.json", 5063298], "pyodide-lock.json": ["py/pyodide-lock.json", 112205] };
  const giaiMa = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  let kho = null; // tệp đã tải: giữ lại để lần bật sau (khi vừa phải tắt vì lặp vô hạn) không tải nữa
  async function taiTep(tt) {
    const tong = Object.values(GOI).reduce((n, x) => n + x[1], 0), dung = new AbortController(); let da = 0, cu = 0, hen = 0;
    const con = () => { clearTimeout(hen); hen = setTimeout(() => dung.abort(), 45000); }; con(); // 45 giây không nhận thêm byte nào thì coi như mất mạng
    const mot = async ([ten, [url]]) => {
      const r = await fetch(new URL(url, document.baseURI), { signal: dung.signal }), phan = []; if (!r.ok) throw new Error(ten + " " + r.status);
      for (const doc = r.body.getReader(); ;) { const { done, value } = await doc.read(); if (done) break; phan.push(value); da += value.length; con(); const p = Math.min(95, Math.floor(da / tong * 20) * 5); if (p > cu) tt?.("nap", cu = p); }
      const chu = phan[0]?.[0] === 91 && !/lock/.test(ten) ? JSON.parse(await new Blob(phan).text()) : null; // 91 là dấu [: nơi chỉ nhận tệp chữ thì hai tệp nhị phân được viết thành JSON
      if (chu && ten.endsWith(".zip")) return [ten, await Pptx.zip(chu, "application/zip", true)];
      return [ten, new Blob(chu ? chu.map(giaiMa) : phan, { type: ten.endsWith(".wasm") ? "application/wasm" : ten.endsWith(".js") ? "text/javascript" : "application/octet-stream" })];
    };
    try { return Object.fromEntries(await Promise.all(Object.entries(GOI).map(mot))); } finally { clearTimeout(hen); }
  }
  let w = null, san = null, cho = null, xep = Promise.resolve();

  /* Cùng cách ghi vết với build.py: mỗi bước là [số dòng, biến toàn cục, tên hàm, biến cục bộ, số chữ đã in] */
  const MA = `
import sys, json, builtins
class _Thieu(BaseException): pass
class _Dai(BaseException): pass
def _chay(src, vao):
    out, n, ev, it, thieu, err = [], [0], [], iter(json.loads(vao)), False, ""
    def ghi(s):
        out.append(s); n[0] += len(s)
        if n[0] > 20000: raise _Dai()
    class Ra:
        def write(self, s): ghi(str(s)); return len(s)
        def flush(self): pass
    def nhap(p=""):
        try: v = next(it)
        except StopIteration:
            ghi(str(p)); raise _Thieu() from None
        ghi(str(p) + v + "\\n"); return v
    g = {"__name__": "__main__", "__builtins__": {**vars(builtins), "input": nhap}}
    def show(d):
        r = {}
        for k, v in list(d.items()):
            if k.startswith("__") or callable(v) or type(v).__name__ == "module": continue
            try: t = repr(v)
            except Exception: t = "…"
            r[k] = t if len(t) <= 160 else t[:157] + "…"
        return r
    def tr(f, e, a):
        if f.f_code.co_filename != "<s>": return None
        if e == "line" and len(ev) < 400:
            ham = f.f_code.co_name; trong = ham != "<module>"
            ev.append([f.f_lineno, show(f.f_globals), ham if trong else "", show(f.f_locals) if trong else {}, n[0]])
        return tr
    so = sys.stdout; sys.stdout = Ra()
    try:
        code = compile(src, "<s>", "exec")
        sys.settrace(tr); exec(code, g)
    except _Thieu: thieu = True
    except _Dai: err = "Chương trình in ra quá nhiều chữ nên đã bị dừng."
    except SystemExit: pass
    except SyntaxError as x: sys.settrace(None); err = f"{type(x).__name__}: {x.msg}" + (f" (dòng {x.lineno})" if x.lineno else "")
    except BaseException as x: sys.settrace(None); err = f"{type(x).__name__}: {x}"
    finally: sys.settrace(None); sys.stdout = so
    text = "".join(out)
    ev.append([0, show(g), "", {}, len(text)])
    return json.dumps({"out": text, "err": err, "thieu": thieu, "steps": [[ev[i][0], *ev[i + 1][1:]] for i in range(len(ev) - 1)]}, ensure_ascii=False)
`;
  function trongLuong() { // hàm này được gửi sang luồng riêng dưới dạng chữ
    let py;
    onmessage = async ({ data: m }) => {
      try {
        if (m.tep) { // Pyodide tưởng mình đọc năm tệp ở địa chỉ G; thật ra lấy từ các tệp trang đã tải sẵn
          const G = "https://pyodide.invalid/", co = {}, tai = self.fetch, nhap = self.importScripts, doi = u => co[u.href || u] || u; for (const t in m.tep) co[G + t] = URL.createObjectURL(m.tep[t]);
          self.fetch = (u, o) => tai.call(self, doi(u), o); self.importScripts = (...u) => nhap.apply(self, u.map(doi));
          importScripts(G + "pyodide.js"); py = await loadPyodide({ indexURL: G }); py.runPython(m.ma); for (const t in co) URL.revokeObjectURL(co[t]); return postMessage({ san: 1 });
        }
        postMessage({ kq: py.globals.get("_chay")(m.src, m.vao) });
      } catch (e) { postMessage({ hong: String((e && e.message) || e).slice(-300) }); }
    };
  }
  const tat = () => { w?.terminate(); w = san = null; };
  const nap = tt => san ||= new Promise((res, rej) => {
    const hong = () => { tat(); rej(new Error("Chưa nạp được Python. Hãy kiểm tra mạng rồi bấm lại, hoặc gõ thẳng kết quả vào ô Màn hình.")); };
    try { w = new Worker(URL.createObjectURL(new Blob([`(${trongLuong})()`], { type: "text/javascript" }))); } catch { return hong(); }
    let h = 0; w.onerror = e => { e.preventDefault?.(); clearTimeout(h); cho ? cho({ hong: 1 }) : hong(); };
    w.onmessage = ({ data: m }) => { if (m.san) { clearTimeout(h); return res(); } if (cho) return cho(m); if (m.hong) { clearTimeout(h); hong(); } };
    (kho ||= taiTep(tt)).then(tep => { h = setTimeout(hong, 60000); w.postMessage({ tep, ma: MA }); }).catch(() => { kho = null; hong(); });
  });
  async function mot(src, vao, tt) {
    if (!san) tt?.("nap", 0); await nap(tt); tt?.("chay");
    const m = await new Promise(res => { const h = setTimeout(() => { cho = null; tat(); res({ lau: 1 }); }, GIAY * 1000); cho = x => { cho = null; clearTimeout(h); res(x); }; w.postMessage({ src: src.replace(/\u00a0/g, " "), vao: JSON.stringify(vao) }); });
    if (m.lau) return { out: "", err: `Chương trình chạy quá ${GIAY} giây nên đã bị dừng. Có thể vòng lặp không bao giờ kết thúc.`, steps: [], thieu: false };
    if (m.hong) { tat(); throw new Error("Python gặp trục trặc. Hãy bấm lại lần nữa."); } return JSON.parse(m.kq);
  }
  /* Trả về { out, err, steps, thieu }. thieu là true khi chương trình còn đợi người dùng nhập thêm. */
  return { chu: (x, p) => x === "nap" ? `Đang nạp Python${p ? ` ${p}%` : ""}, chỉ lâu ở lần đầu…` : "Đang chạy…", run(src, vao = [], tt) { const p = xep.then(() => mot(src, vao, tt)); xep = p.catch(() => {}); return p; } };
})();
