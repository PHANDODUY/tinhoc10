"""Đọc noi-dung/*.txt, chạy thật các đoạn Python để ghi vết, sinh data.js của trang web và hai bản gộp thành một tệp: ban-mot-tep/index.html, ban-claude/index.html."""
import sys, re, json, random, pathlib, zipfile, base64, html
from icons import ICONS, FONT
R = pathlib.Path(__file__).parent
TOPICS = [
 ["Máy tính và xã hội tri thức", "xanh"], ["Mạng máy tính và Internet", "ngoc"],
 ["Đạo đức, pháp luật và văn hoá trong môi trường số", "hong"], ["Ứng dụng tin học", "cam"],
 ["Giải quyết vấn đề với sự trợ giúp của máy tính", "vang"], ["Hướng nghiệp với tin học", "man"],
 ["Giáo dục trí tuệ nhân tạo", "do"]]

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

lessons = []
for f in sorted((R / "noi-dung").glob("*.txt")):
    t = int(f.stem); L = S = Q = None; lines = f.read_text("utf8").split("\n"); i = 0
    while i < len(lines):
        ln = lines[i]; i += 1
        if not ln.strip(): continue
        c, rest = ln[0], ln[1:].strip()
        def block(k, v):
            b = S["b"]
            if b and b[-1]["k"] == k: b[-1]["v"].append(v)
            else: b.append({"k": k, "v": [v]})
        if ln.startswith("```"):
            src = []
            while lines[i] != "```": src.append(lines[i]); i += 1
            i += 1; ins = [x[2:] for x in src if x.startswith("<<")]; src = [x for x in src if not x.startswith("<<")]
            S["b"].append(trace("\n".join(src), ins))
        elif ln.startswith("== "): S = {"t": ln[3:], "b": []}; L["s"].append(S)
        elif c == "#":
            n, ti, _, hook = rest.split("|")
            L = {"id": n, "topic": t - 1, "t": ti, "g": "", "hook": hook, "goals": [], "s": [], "recap": []}; lessons.append(L)
        elif c == "G": L["goals"].append(rest)
        elif c == "R": L["recap"].append(rest)
        elif c == "?": Q = {"q": rest, "o": [], "e": ""}; L["s"].append({"quiz": Q})
        elif c == "a" and Q and ln[1] == " ": Q["o"].append(rest)
        elif c == "E": Q["e"] = rest
        elif c == ">": S["b"].append({"k": "lead", "v": rest})
        elif c == "N": S["b"].append({"k": "note", "v": rest})
        elif c == "@": S["b"].append({"k": "demo", "v": rest})
        elif c == "!": S["b"].append({"k": "big", "v": rest})
        elif c == "*": block("cards", pair(rest))
        elif c == "+": block("flow", pair(rest))
        elif c == "<": h, b = pair(rest); block("vs", [h, [x.strip() for x in b.split(";;")]])
        elif c == "|": block("table", [x.strip() for x in rest.split("|")])
        else: raise SystemExit(f"{f.name}:{i}: {ln}")
# gán hình theo hinh.txt, kiểm tra đủ số lượng từng nhóm ý
hinh = {}
for ln in (R / "hinh.txt").read_text("utf8").split("\n"):
    if ln and ln[0] != "#": a, b, c = [x.strip() for x in (ln + " ").split(" | " if ln.count(" | ") == 2 else " |", 2)]; hinh[a] = (b, [g.split() for g in c.split(" / ")] if c else [])
def ok(p): assert all(x in FONT for x in p[1:]) if p[0] == "=" else all(x in ICONS for x in p.split("+")), p; return p
for L in lessons:
    L["g"], groups = ok(hinh[L["id"]][0]), list(hinh[L["id"]][1])
    for s in L["s"]:
        for b in s.get("b", []):
            if b["k"] in ("cards", "flow", "vs"):
                g = groups.pop(0); assert len(g) == len(b["v"]), (L["id"], s["t"], g)
                for v, p in zip(b["v"], g): v.append(ok(p))
    assert not groups, (L["id"], groups)
rnd = random.Random(10)
nq = 0
for L in lessons:
    assert L["goals"] and L["recap"], L["id"]
    for s in L["s"]:
        if "quiz" in s:
            q = s["quiz"]; nq += 1; assert len(q["o"]) == 4 and q["e"] and len(set(q["o"])) == 4, q
            right = q["o"][0]; rnd.shuffle(q["o"]); q["a"] = q["o"].index(right)
        for b in s.get("b", []):
            if b["k"] == "table": assert len({len(r) for r in b["v"]}) == 1, b
            if b["k"] == "code" and "-v" in sys.argv: print(L["id"], "|", b["out"].replace("\n", " / "), b["err"], len(b["steps"]))
assert [l["id"] for l in lessons] == [str(i) for i in range(1, 35)] + [f"AI{i}" for i in range(1, 7)]
site = R.parent  # trang web nằm ngoài cùng kho mã, GitHub Pages đọc thẳng
JS = ["data.js", "core.js", "demos.js", "slide.js", "store.js", "python.js", "pptx.js", "present.js", "edit.js", "home.js"]
data = "window.DATA=" + json.dumps({"topics": TOPICS, "icons": {k: "".join(v) for k, v in ICONS.items()}, "font": FONT, "lessons": lessons}, ensure_ascii=False).replace("},{", "},\n{").replace("</", "<\\/") + ";\n"
(site / "data.js").write_text(data, "utf8")
h = (site / "index.html").read_text("utf8")
for css in ["style.css", "app.css"]:
    h = h.replace(f'<link rel="stylesheet" href="{css}">', "<style>\n" + (site / css).read_text("utf8") + "</style>")
for js in JS:
    t = (site / js).read_text("utf8"); assert "</script" not in t.lower(), js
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
