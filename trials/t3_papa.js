// t3：PapaParse 读回本站 CSV，与 JSON 逐格比对。node t3_papa.js
const Papa = require("papaparse"), fs = require("fs");
const csv = fs.readFileSync(__dirname + "/out/prices.csv", "utf8"), rows = JSON.parse(fs.readFileSync(__dirname + "/out/prices.json", "utf8"));
const r = Papa.parse(csv, { header: true, skipEmptyLines: true });
let cells = 0, diff = 0;
const keys = ["编号", "项目", "价格（对话原文）", "下限", "上限", "币种"];
r.data.forEach((d, i) => { keys.forEach(k => { cells++; const v = { "编号": rows[i].id, "项目": rows[i].item, "价格（对话原文）": rows[i].price, "下限": rows[i].lo, "上限": rows[i].hi, "币种": rows[i].cur }[k]; if (String(v == null ? "" : v) !== d[k]) diff++; }); });
const bom = csv.charCodeAt(0) === 0xfeff;
const out = { papaparse: JSON.parse(fs.readFileSync(require.resolve("papaparse/package.json"), "utf8")).version, rows: r.data.length, columns: r.meta.fields.length, bomDetected: !r.meta.fields[0].startsWith("\ufeff"), bomPresent: bom, errors: r.errors.length, cellsCompared: cells, cellsDifferent: diff };
fs.writeFileSync(__dirname + "/t3_papa.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
