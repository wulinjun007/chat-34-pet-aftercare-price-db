// t5：页面与「宠物纪念服务需求库」检查。node t5_page.mjs <baseUrl> <out.json> [shotDir]
import { chromium } from "playwright-core"; import fs from "node:fs";
const base = process.argv[2] || "http://127.0.0.1:47134/"; const outF = process.argv[3] || "t5_result.json"; const shots = process.argv[4];
const browser = await chromium.launch({ executablePath: "/opt/google/chrome/chrome" });
const checks = []; const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail: detail === undefined ? "" : String(detail) });
const host = new URL(base).host;
async function open(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, locale: "zh-CN", timezoneId: "Asia/Shanghai" }); const p = await ctx.newPage();
  const errs = [], ext = [], bad = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("request", q => { const u = new URL(q.url()); if (!["data:", "blob:"].includes(u.protocol) && u.host !== host) ext.push(q.url()); });
  p.on("response", r => { if (r.status() >= 400 && !r.url().endsWith("favicon.ico")) bad.push(r.status() + " " + r.url()); });
  await p.goto(base, { waitUntil: "networkidle" }); await p.waitForSelector("#d-body tr");
  return { ctx, p, errs, ext, bad };
}
async function down(p, sel) { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), p.click(sel)]); const buf = fs.readFileSync(await d.path()); return { name: d.suggestedFilename(), text: buf.toString("utf8") }; }
const nrows = p => p.$$eval("#d-body tr", t => t.filter(x => !x.querySelector(".empty")).length);
const A = await open(1280, 900); const p = A.p;
try {
ok("需求库默认列出 25 条", (await nrows(p)) === 25, await nrows(p));
ok("每行都有哈维球", (await p.$$("#d-body svg.hv")).length === 25);
await p.selectOption("#d-cat", "portrait"); ok("按类别筛「纪念画像」剩 6 条", (await nrows(p)) === 6, await nrows(p));
await p.selectOption("#d-cat", ""); await p.selectOption("#d-kind", "附加项"); ok("按类型筛「附加项」剩 3 条", (await nrows(p)) === 3, await nrows(p));
await p.selectOption("#d-kind", ""); await p.fill("#d-q", "毛毡"); const nm = await nrows(p); ok("搜索「毛毡」有结果且少于全部", nm >= 2 && nm < 25, nm);
await p.fill("#d-q", "不存在的词xyz"); ok("搜不到时显示空状态", (await nrows(p)) === 0 && (await p.textContent("#d-body")).includes("没有符合条件"));
await p.fill("#d-q", "");
const csv = await down(p, "#b-csv"); ok("下载 CSV：BOM + 25 行 + 来源标注", csv.text.charCodeAt(0) === 0xfeff && csv.text.trim().split(/\r?\n/).length === 26 && csv.text.includes("来源：用户 Grok 对话，未独立核验"), csv.name);
await p.selectOption("#d-cat", "goods"); const csv2 = await down(p, "#b-csv"); ok("筛选后导出的 CSV 只含筛选结果（6 条）", csv2.text.trim().split(/\r?\n/).length === 7, csv2.text.trim().split(/\r?\n/).length);
await p.selectOption("#d-cat", "");
const js = await down(p, "#b-json"); const jo = JSON.parse(js.text); ok("下载 JSON：25 条价格、5 类", jo.prices.length === 25 && jo.categories.length === 5, js.name);
await p.click("#d-body tr:first-child button.lnk"); ok("「看这一类」展开需求、范围和争议", await p.isVisible("#d-detail") && (await p.textContent("#d-detail")).includes("常见争议"));
await p.click("#tab-b"); const q0 = (await p.$$("#q-list li")).length; ok("提问清单：善后服务 5 条争议，每条配一个问题", q0 === 5 && (await p.$$("#q-list p.q")).length === 5, q0);
await p.check("#q-list li:first-child input"); ok("勾选后进度变为 1 / 5", (await p.textContent("#q-sum")).includes("1 / 5"), await p.textContent("#q-sum"));
await p.selectOption("#q-cat", "album"); ok("切到相册类：3 条争议", (await p.$$("#q-list li")).length === 3);
const qmd = await down(p, "#b-qmd"); ok("下载提问清单：5 个类别标题，已勾选项为 [x]", (qmd.text.match(/^## /gm) || []).length === 5 && qmd.text.includes("- [x]"), qmd.name);
await p.reload({ waitUntil: "networkidle" }); await p.click("#tab-b"); ok("刷新后勾选还在（只存本机）", (await p.textContent("#q-sum")).includes("1 / 5"), await p.textContent("#q-sum"));
await p.click("#b-qreset"); ok("清空勾选后回到 0", (await p.textContent("#q-sum")).includes("0 / 5"));
await p.click("#tab-c"); await p.click("#b-cmp"); ok("对照页为空时提示先填一项", (await p.textContent("#c-out")).includes("先填至少一项"));
await p.click("#b-qdemo"); const res = await p.$$eval("#c-out td.res", e => e.map(x => x.textContent));
ok("示例报价：在区间内 / 高于区间 / 在区间内", res.join(",") === "在区间内,高于区间,在区间内", res.join(","));
ok("合计 7688 元", (await p.textContent("#c-out")).includes("合计 7688 元"), (await p.textContent("#c-out .sum")));
ok("高于区间时给出可以问的问题", (await p.textContent("#c-out")).includes("可以问"));
await p.click("#b-add"); ok("加一项后有 4 行", (await p.$$("#q-lines .qline")).length === 4);
const last = "#q-lines .qline:last-child"; await p.fill(last + " input[type=number]", "-3"); await p.selectOption(last + " select", "R01"); await p.click("#b-cmp");
ok("负金额标「金额无效」且不计入合计", (await p.$$eval("#c-out td.res", e => e.map(x => x.textContent))).includes("金额无效") && (await p.textContent("#c-out")).includes("合计 7688 元"));
await p.click(last + " button"); ok("删除一项后剩 3 行", (await p.$$("#q-lines .qline")).length === 3);
const hk = await p.$$eval("#q-lines .qline:first-child select option", os => os.map(o => [o.value, o.textContent]).find(x => x[1].includes("香港")));
await p.selectOption("#q-lines .qline:first-child select", hk[0]); await p.click("#b-cmp"); ok("选港币参考项时标「币种不同」", (await p.$$eval("#c-out td.res", e => e.map(x => x.textContent)))[0] === "币种不同");
await p.focus("#tab-c"); await p.keyboard.press("ArrowRight"); ok("方向键能切换标签页（循环回第一页）", await p.isVisible("#pane-a") && (await p.evaluate(() => document.activeElement.id)) === "tab-a");
} catch (e) { ok("交互流程未中断", false, e.message.split("\n")[0]); }
const secs = await p.$$eval("main > section", s => s.map(x => x.id)); ok("验证只在最后一节 #verify", secs[secs.length - 1] === "verify" && secs.filter(x => x === "verify").length === 1 && secs.length === 10, secs.join(","));
const body = await p.textContent("body"); ok("页面标注「AI 生成」和「来源：用户 Grok 对话，未独立核验」", (body.match(/AI 生成/g) || []).length >= 2 && body.includes("来源：用户 Grok 对话，未独立核验"));
if (shots) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: shots + "/01-top.png" }); await p.locator("#tool").screenshot({ path: shots + "/02-tool.png" }); await p.locator("#s03").screenshot({ path: shots + "/03-repos.png" }); await p.click("#tab-c"); await p.locator("#tool").screenshot({ path: shots + "/06-compare.png" }); await p.click("#tab-b"); await p.locator("#tool").screenshot({ path: shots + "/07-ask.png" }); await p.click("#tab-a"); }
await p.evaluate(() => { document.querySelectorAll("img").forEach(i => i.loading = "eager"); window.scrollTo(0, document.body.scrollHeight); }); await p.waitForTimeout(1500);
const badImg = await p.$$eval("img", els => els.filter(e => !e.complete || e.naturalWidth === 0).map(e => e.getAttribute("src")));
ok("全部图片加载成功", badImg.length === 0, (await p.$$("img")).length + " 张" + (badImg.length ? "，失败：" + badImg.join(",") : ""));
await p.addScriptTag({ path: new URL("./node_modules/axe-core/axe.min.js", import.meta.url).pathname });
const ax = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } }); return { v: r.violations.map(v => v.id + "(" + v.nodes.length + ")"), d: r.violations.flatMap(v => v.nodes.slice(0, 3).map(n => n.target.join(" ") + " " + (n.any[0]?.message || "").slice(0, 90))), passes: r.passes.length }; });
ok("axe（WCAG 2.1 AA）0 项违规", ax.v.length === 0, ax.v.length ? ax.v.join(",") + " :: " + ax.d.join(" || ") : "通过 " + ax.passes + " 条规则");
ok("没有 JS 报错", A.errs.length === 0, A.errs.join(" | "));
ok("不请求外部资源", A.ext.length === 0, A.ext.slice(0, 3).join(" "));
ok("没有 4xx/5xx", A.bad.length === 0, A.bad.slice(0, 3).join(" "));
const M = await open(390, 844); const ov = await M.p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
ok("手机宽 390px 无横向溢出", ov <= 0, ov + "px");
if (shots) { await M.p.screenshot({ path: shots + "/04-mobile.png" }); await M.p.locator("#tool").screenshot({ path: shots + "/05-mobile-tool.png" }); }
await browser.close();
const passed = checks.filter(c => c.ok).length;
fs.writeFileSync(outF, JSON.stringify({ base, at: new Date().toISOString(), passed, total: checks.length, checks }, null, 1));
console.log(passed + "/" + checks.length); checks.filter(c => !c.ok).forEach(c => console.log("FAIL", c.name, c.detail));
