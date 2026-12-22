// t3：用本站核心导出 CSV / JSON，供 PapaParse 与 frictionless 读回。node t3_export.js
const P = require("../lib/core.js"), fs = require("fs");
fs.mkdirSync(__dirname + "/out", { recursive: true });
fs.writeFileSync(__dirname + "/out/prices.csv", P.toCSV());
fs.writeFileSync(__dirname + "/out/prices.json", JSON.stringify(P.ROWS, null, 1));
// 故意做坏的一份：第 3 行少一列、第 5 行多一列，看校验能不能发现
const L = P.toCSV().replace(/^\ufeff/, "").split("\r\n"); L[2] = L[2].split(",").slice(0, -1).join(","); L[4] = L[4] + ",多余";
fs.writeFileSync(__dirname + "/out/prices-broken.csv", L.join("\r\n"));
console.log("exported");
