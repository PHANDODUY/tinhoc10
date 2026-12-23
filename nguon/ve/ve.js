// node nguon/ve/ve.js [tên hình…]: vẽ các tranh trong nguon/ve/ thành hinh/ve-*.webp, không ghi tên thì vẽ hết.
// Cài một lần, ở ngoài kho mã: npm i react@18 react-dom@18 @opeepsfun/open-peeps playwright, rồi đặt NODE_PATH tới node_modules đó.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { tranh } = require("./thu-vien.js");
const RA = path.join(__dirname, "../../hinh"), chon = process.argv.slice(2);
const T = require("./tat-ca.js");
(async () => {
  const b = await chromium.launch(), viec = Object.entries(T).filter(([ten]) => !chon.length || chon.some(c => c === ten || c.endsWith("-") && ten.startsWith(c) || c === "thieu" && !fs.existsSync(path.join(RA, `ve-${ten}.webp`)))); let n = 0; // "7-" là mọi tranh của Bài 7, "thieu" là tranh chưa có tệp
  await Promise.all([1, 2, 3, 4].map(async () => { // bốn trang vẽ cùng lúc
  const pg = await b.newPage({ viewport: { width: 1600, height: 1300 } });
  await pg.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@700&family=JetBrains+Mono:wght@700&display=swap"><style>body{margin:0;background:transparent}svg{display:block}</style><b style="font:700 20px 'Be Vietnam Pro'">Đọc mã ₫ ấ</b><b style="font:700 20px 'JetBrains Mono'">print("Xin chào")</b><div id="a"></div>`);
  if (!await pg.evaluate(async () => { await Promise.all(["Be Vietnam Pro", "JetBrains Mono"].map(f => document.fonts.load(`700 20px '${f}'`, "Đọc mã ₫ ấ"))); await document.fonts.ready; return [...document.fonts].some(f => f.status === "loaded"); })) throw Error("Chưa tải được phông Be Vietnam Pro");
  for (let x; x = viec.shift();) {
    const [ten, [w, h, trong]] = x;
    await pg.evaluate(([s, r]) => { const a = document.querySelector("#a"); a.innerHTML = s; a.style.width = r + "px"; }, [tranh(w, h, trong), w * (w > 400 ? 2 : 2.5)]);
    /* chất lượng 1 là nén không mất nét: màu phẳng không bị nhiễu, tệp PowerPoint nhẹ */ const png = (await (await pg.$("#a > svg")).screenshot({ omitBackground: true })).toString("base64");
    const u = await pg.evaluate(async x => { const i = new Image; i.src = "data:image/png;base64," + x; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x2 = c.getContext("2d"); x2.drawImage(i, 0, 0);
      const d = x2.getImageData(0, 0, c.width, c.height), u = new Uint32Array(d.data.buffer), dem = new Map(); for (const v of u) dem.set(v, (dem.get(v) || 0) + 1); // giữ 64 màu hay gặp nhất, màu khác đổi sang màu gần nhất: tệp nhỏ đi một nửa mà mắt không thấy khác
      const m = [...dem].sort((a, b) => b[1] - a[1]).slice(0, 64).map(q => q[0]), b4 = v => [v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24], M = m.map(b4), doi = new Map(m.map(v => [v, v]));
      for (let n = 0; n < u.length; n++) { let r = doi.get(u[n]); if (r === undefined) { const a = b4(u[n]); let t = 1e9; M.forEach((b, j) => { const k = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2; if (k < t) { t = k; r = m[j]; } }); doi.set(u[n], r); } u[n] = r; }
      x2.putImageData(d, 0, 0); return c.toDataURL("image/webp", 1); }, png);
    fs.writeFileSync(path.join(RA, `ve-${ten}.webp`), Buffer.from(u.split(",")[1], "base64")); n++;
  }
  }));
  await b.close(); console.log(n, "hình");
})();
