"""Đọc noi-dung/*.txt, chạy thật các đoạn Python để ghi vết, sinh data.js của trang web và hai bản gộp thành một tệp: ban-mot-tep/index.html, ban-claude/index.html."""
import sys, re, json, random, pathlib, zipfile, base64, html
R = pathlib.Path(__file__).parent
ANH = {f.stem: f for f in sorted((R.parent / "hinh").glob("*.webp"))}  # hình minh hoạ: tên hình là tên tệp
TOPICS = [  # tên chủ đề, bộ màu trong style.css
 ["Máy tính và xã hội tri thức", "tim"], ["Mạng máy tính và Internet", "xanh"], ["Đạo đức, pháp luật và văn hoá trong môi trường số", "hong"],
 ["Ứng dụng tin học", "cam"], ["Giải quyết vấn đề với sự trợ giúp của máy tính", "ngoc"], ["Hướng nghiệp với tin học", "vang"], ["Giáo dục trí tuệ nhân tạo", "man"]]

def trace(src, inputs):
    out, ev, it = [], [], iter(inputs)
    def pr(*a, sep=" ", end="\n"): out.append(sep.join(map(str, a)) + end)
    def inp(p=""):
        v = next(it); out.append(p + v + "\n"); return v
    g = {"print": pr, "input": inp, "__name__": "__main__"}
    def show(d): return {k: repr(v) for k, v in d.items() if not k.startswith("__") and not callable(v)}
    def tr(f, e, a):
        if f.f_code.co_filename != "<s>": return None
        if e == "line": ev.append([f.f_lineno, show(f.f_globals), "" if f.f_code.co_name == "<module>" else f.f_code.co_name,
                                   show(f.f_locals) if f.f_code.co_name != "<module>" else {}, len("".join(out))])
        return tr
    err = ""
    code = compile(src, "<s>", "exec")
    sys.settrace(tr)
    try: exec(code, g)
    except Exception as x:
        sys.settrace(None); err = f"{type(x).__name__}: {x}"
    finally: sys.settrace(None)
    text = "".join(out)
    ev.append([0, show(g), "", {}, len(text)])
    steps = [[ev[i][0], *ev[i + 1][1:]] for i in range(len(ev) - 1)]
    assert len(steps) <= 120, (len(steps), src)
    return {"k": "code", "src": src, "out": text, "err": err, "steps": steps, **({"in": inputs} if inputs else {})}

def pair(s):
    a, _, b = s.partition("::"); return [a.strip(), b.strip()]

# ---- Cách viết noi-dung/*.txt (mỗi dòng một ý, xem README) ----
def ok(p, where):  # tên hình: "disk", "nv-may+wifi+globe", "=chữ" hoặc "~BIT"
    assert p[0] == "=" and 1 < len(p) < 14 or p[0] == "~" and re.fullmatch("~[A-Z0-9]{1,3}", p) or all(x in ANH for x in p.split("+")), (where, p); return p
def hinh(s, where):  # "[hình] phần còn lại"
    m = re.match(r"\[(\S+?)\]\s*", s); assert m, (where, "thiếu [hình]", s); return ok(m[1], where), s[m.end():]
def coh(s, where): return hinh(s, where) if re.match(r"\[ve-", s) else ("", s)  # [ve-…] ở đầu là có hình, không có cũng được
def lien(s, h):  # nhãn ngắn dưới tranh: dính hai từ cuối bằng dấu cách cứng để không rớt một từ xuống dòng
    s = re.sub(r"^(\d+\.) ", "\\1\u00a0", s) if h.startswith("ve-") else s  # số thứ tự đi liền với chữ đầu
    w = s.split(" "); return " ".join(w[:-2]) + " " + "\u00a0".join(w[-2:]) if h.startswith("ve-") and len(w) > 2 and len(w[-1] + w[-2]) < 11 else s
def dam(s): return re.sub(r"\*\*(\S(?:.*?\S)??)\*\*", "\ue000\\1\ue001", s)  # **đậm**
lessons = []
for f in sorted((R / "noi-dung").glob("*.txt")):
    t = int(f.stem); L = S = None; lines = f.read_text("utf8").split("\n"); i = 0
    while i < len(lines):
        ln = lines[i]; i += 1; o = f"{f.name}:{i}"
        if not ln.strip(): continue
        c, rest = ln[0], dam(ln[1:].strip())
        def block(k, v):
            b = S["b"]
            if b and b[-1]["k"] == k: b[-1]["v"].append(v)
            else: b.append({"k": k, "v": [v]})
        if ln == "```fix":  # mã có lỗi, dòng ---, mã đã sửa
            src = []
            while lines[i] != "```": src.append(lines[i]); i += 1
            i += 1; S["b"].append({"k": "fix", "v": "\n".join(src).split("\n---\n")}); assert len(S["b"][-1]["v"]) == 2, o; compile(S["b"][-1]["v"][1], o, "exec")
        elif ln.startswith("```"):
            src = []
            while lines[i] != "```": src.append(lines[i]); i += 1
            i += 1; ins = [x[2:] for x in src if x.startswith("<<")]; src = [x for x in src if not x.startswith("<<")]
            S["b"].append(trace("\n".join(src), ins))
        elif ln.startswith("=== "):  # === Tên phần|số phút|câu dẫn: mở một phần của tiết dạy
            n, ph, dan = dam(ln[4:]).split("|"); S = {"sec": n, "phut": int(ph), "lead": dan}; L["s"].append(S)
        elif ln.startswith("== "):  # == [Nhãn] Tiêu đề {hình}
            m = re.fullmatch(r"== (?:\[(.+?)\] )?(.+?)(?: \{(\S+)\})?", dam(ln)); S = {"t": m[2], "b": []}; L["s"].append(S)
            if m[1]: S["tag"] = m[1]
            if m[3]: S["pic"] = ok(m[3], o)
        elif c == "#":  # # số|tên|hình|hình lớn trên bìa|câu mở đầu
            n, ti, g, canh, hook = rest.split("|")
            L = {"id": n, "topic": t - 1, "t": ti, "g": ok(g, o), "canh": ok(canh, o), "hook": hook, "goals": [], "s": [], "recap": []}; lessons.append(L)
        elif c in "GR":  # G mục tiêu, R điều cần nhớ, kiểu đơn giản có thêm [hình]
            h, x = coh(rest, o); k = "goals" if c == "G" else "recap"; L[k].append(lien(x, h))
            if h: L.setdefault(k + "H", []).append(h)
        elif ln.startswith("?? "): S = {"tf": {"q": dam(ln[3:]), "v": [], "e": ""}}; L["s"].append(S)
        elif c == "?":  # ? câu hỏi {hình}
            m = re.fullmatch(r"(.+?)(?: \{(\S+)\})?", rest); S = {"quiz": {"q": m[1], "o": [], "e": ""}, **({"pic": ok(m[2], o)} if m[2] else {})}; L["s"].append(S)
        elif "quiz" in S and c == "a": h, x = coh(rest, o); S["quiz"]["o"].append(x); h and S["quiz"].setdefault("oh", []).append(h)
        elif "tf" in S and c in "ds": h, x = coh(rest, o); S["tf"]["v"].append([x, int(c == "d")] + ([h] if h else []))
        elif c == "E": (S.get("quiz") or S["tf"])["e"] = rest
        elif c == "%": S["note"] = (S["note"] + "\n" if "note" in S else "") + rest
        elif c == ">": S["b"].append({"k": "lead", "v": rest})
        elif c == "N":  # N [hình] ghi chú, không ghi hình thì là bóng đèn
            h, x = hinh(rest, o) if rest[0] == "[" else ("", rest); S["b"].append({"k": "note", "v": x, **({"pic": h} if h else {})})
        elif c == "@": S["b"].append({"k": "demo", "v": rest})
        elif c == "!": S["b"].append({"k": "big", "v": rest})
        elif c == "=": S["b"].append({"k": "big", "an": 1, "v": rest})
        elif c == ":": S["b"].append({"k": "time", "v": int(rest)})
        elif c == "-": h, x = hinh(rest, o); block("list", [x, h])
        elif c == "*": h, x = hinh(rest, o); a, b = pair(x); block("cards", [lien(a, h), b, h])
        elif c == "+": h, x = hinh(rest, o); a, b = pair(x); block("flow", [lien(a, h), b, h])
        elif c == "<": h, x = hinh(rest, o); a, b = pair(x); block("vs", [a, [y.strip() for y in b.split(";;")], h])
        elif c == "|": block("table", [x.strip() for x in rest.split("|")])
        elif c == "~": k, *v = [x.strip() for x in rest.split("|")]; assert k in ("lap", "re") and len(v) == 6, o; S["b"].append({"k": "chart", "kind": k, "v": v})
        else: raise SystemExit(f"{o}: {ln}")
TEN = {}  # tên đọc lên của từng tranh "ve-…" lấy từ chữ đi kèm lần đầu tiên; tên viết tay trong TEN_HINH (core.js) được ưu tiên
def dat(h, x):
    if h and h.startswith("ve-"): TEN.setdefault(h[3:], re.sub(r"^\d+\. |^Câu \d+\. |[\ue000\ue001\u00ad]", "", x).replace("\u00a0", " ").rstrip(".?!"))
for L in lessons:
    dat(L["canh"], "Tranh bìa " + L["t"])
    for k in ("goals", "recap"): [dat(*x) for x in zip(L.get(k + "H", []), L[k])]
    for s in L["s"]:
        for b in s.get("b", []):
            if b["k"] in ("cards", "flow", "vs"): [dat(x[2], x[0]) for x in b["v"]]
        if "tf" in s: [dat(x[2], x[0]) for x in s["tf"]["v"] if len(x) > 2]
        if "quiz" in s: [dat(*x) for x in zip(s["quiz"].get("oh", []), s["quiz"]["o"])]
for L in lessons:
    for s in L["s"]: dat(s.get("pic"), s["quiz"]["q"] if "quiz" in s else s.get("t", ""))
rnd = random.Random(10)
nq = 0
for L in lessons:
    assert L["goals"] and L["recap"], L["id"]
    for k in ("goals", "recap"): assert len(L.get(k + "H", L[k])) == len(L[k]), (L["id"], k)
    for s in L["s"]:
        if "tf" in s: nq += 1; assert len(s["tf"]["v"]) >= 3 and s["tf"]["e"], s
        if "quiz" in s:
            q = s["quiz"]; nq += 1; assert len(q["o"]) == 4 and q["e"] and len(set(q["o"])) == 4, q
            right = q["o"][0]; tt = dict(zip(q["o"], q.get("oh", []))); rnd.shuffle(q["o"]); q["a"] = q["o"].index(right)
            if tt: assert len(tt) == 4, q; q["oh"] = [tt[x] for x in q["o"]]
        for b in s.get("b", []):
            if b["k"] == "table": assert len({len(r) for r in b["v"]}) == 1, b
            if b["k"] == "code" and "-v" in sys.argv: print(L["id"], "|", b["out"].replace("\n", " / "), b["err"], len(b["steps"]))
assert [l["id"] for l in lessons] == [str(i) for i in range(1, 35)] + [f"AI{i}" for i in range(1, 7)]
site = R.parent  # trang web nằm ngoài cùng kho mã, GitHub Pages đọc thẳng
JS = ["data.js", "core.js", "demos.js", "slide.js", "store.js", "python.js", "pptx.js", "present.js", "edit.js", "home.js"]
def ti(f):  # rộng chia cao của một tệp webp có nền trong
    b = f.read_bytes()
    if b[12:16] == b"VP8L": n = int.from_bytes(b[21:25], "little"); return round(((n & 16383) + 1) / ((n >> 14 & 16383) + 1), 3)  # nén không mất nét
    assert b[12:16] == b"VP8X", f; return round((int.from_bytes(b[24:27], "little") + 1) / (int.from_bytes(b[27:30], "little") + 1), 3)
data = "window.DATA=" + json.dumps({"topics": TOPICS, "nv": {k[3:]: ti(f) for k, f in ANH.items() if k.startswith("nv-")}, "ve": {k[3:]: ti(f) for k, f in ANH.items() if k.startswith("ve-")}, "ten": TEN, "lessons": lessons}, ensure_ascii=False).replace("}, {", "},\n{").replace("</", "<\\/") + ";\n"
(site / "data.js").write_text(data, "utf8")
h = (site / "index.html").read_text("utf8")
for css in ["style.css", "app.css"]:
    h = h.replace(f'<link rel="stylesheet" href="{css}">', "<style>\n" + (site / css).read_text("utf8") + "</style>")
for js in JS:
    t = (site / js).read_text("utf8"); assert "</script" not in t.lower(), js
    if js == "data.js": t += "DATA.anh=" + json.dumps({k: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for k, f in ANH.items()}) + ";\n"  # bản một tệp mang theo mọi hình
    h = h.replace(f'<script src="{js}"></script>', "<script>\n" + t + "</script>")
assert 'href="app.css"' not in h and '<script src="' not in h

# ---- Pyodide 0.27.7 (gói npm pyodide, giấy phép MPL 2.0) ----
# Thư viện chuẩn (py/python_stdlib.zip) viết ra thành chữ, mỗi mô đun một dòng, vì claude.ai không nhận tệp nén.
# Bỏ các phần không dùng trong bài học: thư điện tử, XML, mạng, công cụ gỡ lỗi, bảng mã hiếm.
BO = set("email xml multiprocessing unittest http xmlrpc wsgiref pydoc.py pydoc_data doctest.py tarfile.py pickletools.py mailbox.py mailcap.py imaplib.py smtplib.py nntplib.py ftplib.py telnetlib.py poplib.py cgi.py cgitb.py aifc.py sunau.py sndhdr.py imghdr.py chunk.py pdb.py bdb.py trace.py pstats.py profile.py cProfile.py modulefinder.py compileall.py optparse.py socketserver.py webbrowser.py plistlib.py netrc.py uu.py xdrlib.py".split())
MA = set("__init__ aliases ascii charmap cp437 cp1252 cp1258 idna latin_1 mbcs punycode raw_unicode_escape undefined unicode_escape utf_16 utf_16_be utf_16_le utf_32 utf_8 utf_8_sig".split())
with zipfile.ZipFile(R / "py/python_stdlib.zip") as z:
    m = [[i.filename, z.read(i).decode("utf8")] for i in z.infolist() if not i.is_dir() and i.filename.split("/")[0] not in BO and not (i.filename.startswith("encodings/") and i.filename[10:-3] not in MA)]
(site / "py/stdlib.json").write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in m) + "\n]\n", "utf8")
# Tệp đính kèm trên claude.ai không nhận .wasm: viết nó thành JSON, mỗi dòng 3/4 MB dạng base64
w = (site / "py/pyodide.asm.wasm").read_bytes(); K = 3 << 18
(R / "py/wasm.json").write_text("[\n" + ",\n".join(json.dumps(base64.b64encode(w[i:i + K]).decode()) for i in range(0, len(w), K)) + "\n]\n", "utf8")

WEB = re.search(r'og:url" content="([^"]+)"', h)[1]  # địa chỉ trang web, ghi trong index.html
def bo(x, ten): y = re.sub(rf"<!--{ten}-->.*?<!--/{ten}-->\n?", "", x, flags=re.S); assert y != x, ten; return y  # bỏ phần chỉ dành cho một bản
def mot_tep(thu_muc, goi, claude=False):  # goi: tệp của Pyodide lấy ở đâu, xem GOI trong python.js
    a = html.escape(json.dumps(goi, separators=(",", ":"))); w = f' data-web="{WEB}"' if claude and "DIA-CHI" not in WEB else ""
    x = bo(h, "web").replace('<html lang="vi">', f'<html lang="vi" data-py="{a}"{w}>'); assert " data-py=" in x
    if claude: x = bo(x, "rieng")
    (site / thu_muc).mkdir(exist_ok=True); (site / thu_muc / "index.html").write_text(x, "utf8")
CO = {t: (site / "py" / t).stat().st_size for t in ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "pyodide-lock.json"]} | {"python_stdlib.zip": (R / "py/python_stdlib.zip").stat().st_size}
mot_tep("ban-mot-tep", {t: [f"https://cdn.jsdelivr.net/npm/pyodide@0.27.7/{t}", n] for t, n in CO.items()})  # mở thẳng từ máy hay đặt lên trang riêng
if (R / "py/dinh-kem.json").exists():  # địa chỉ tệp đính kèm sau khi đã đưa lên claude.ai
    mot_tep("ban-claude", json.loads((R / "py/dinh-kem.json").read_text("utf8")), True)
print(len(lessons), "bài,", sum(len(l["s"]) + 3 for l in lessons), "slide,", nq, "câu hỏi,", len(h) // 1024, "KB")
