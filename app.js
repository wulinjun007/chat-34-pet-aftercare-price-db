(function () {
  "use strict";
  var P = window.PD, $ = function (s) { return document.querySelector(s); }, KEY = "pd34";
  var st = { asked: {}, lines: null };
  try { var s0 = JSON.parse(localStorage.getItem(KEY) || "null"); if (s0) st = Object.assign(st, s0); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function dl(name, data, type) { var b = new Blob([data], { type: type || "text/plain;charset=utf-8" }); var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function today() { var d = new Date(); return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }
  var tabs = ["a", "b", "c"];
  function show(k) { tabs.forEach(function (t) { var on = t === k; $("#tab-" + t).setAttribute("aria-selected", on); $("#tab-" + t).tabIndex = on ? 0 : -1; $("#pane-" + t).hidden = !on; }); }
  tabs.forEach(function (t, i) { var b = $("#tab-" + t); b.addEventListener("click", function () { show(t); }); b.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { var n = tabs[(i + d + 3) % 3]; show(n); $("#tab-" + n).focus(); } }); });
  P.CATS.forEach(function (c) { ["#d-cat", "#q-cat"].forEach(function (s) { var o = el("option", null, c.name); o.value = c.id; $(s).appendChild(o); }); });
  ["档位", "附加项", "地区参考", "类型"].forEach(function (k) { var o = el("option", null, k); o.value = k; $("#d-kind").appendChild(o); });
  /* 哈维球：按「对话是否给出可比较的数字区间」打分，0–4 */
  function harvey(r) { if (r.cur !== "¥") return 1; if (r.lo == null) return 0; if (r.hi == null) return 2; if (/可达数万|更高|不等/.test((r.note || "") + r.price)) return 3; return 4; }
  var HV = ["对话没给数字", "币种不同", "只有下限", "区间上限不固定", "有上下限"];
  function harveySVG(n) {
    var s = '<svg class="hv" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#fff" stroke="#1a1a1a" stroke-width="1.4"/>';
    if (n === 4) s += '<circle cx="10" cy="10" r="8.5" fill="#1a1a1a"/>';
    else if (n > 0) { var a = n * Math.PI / 2, x = 10 + 8.5 * Math.sin(a), y = 10 - 8.5 * Math.cos(a); s += '<path d="M10 10 L10 1.5 A8.5 8.5 0 ' + (n > 2 ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z" fill="#1a1a1a"/>'; }
    return s + "</svg>";
  }
  var cur = [];
  function renderDB() {
    var rows = P.filter({ cat: $("#d-cat").value, kind: $("#d-kind").value, q: $("#d-q").value }); cur = rows;
    var tb = $("#d-body"); tb.innerHTML = "";
    rows.forEach(function (r) {
      var tr = el("tr");
      [r.id, P.catName(r.cat), r.item, r.price, r.comp + (r.note ? "（" + r.note + "）" : "")].forEach(function (v, j) { var td = el("td", null, v); td.setAttribute("data-label", ["编号", "类别", "项目", "价格", "构成"][j]); if (j === 3) td.className = "price"; tr.appendChild(td); });
      var td = el("td", "hvcell"), h = harvey(r); var hw = el("span", "hvw"); hw.innerHTML = harveySVG(h); hw.appendChild(el("span", "hvt", HV[h])); td.appendChild(hw); td.setAttribute("data-label", "对照");
      var b = el("button", "lnk", "看这一类"); b.type = "button"; b.setAttribute("aria-label", "看「" + P.catName(r.cat) + "」的需求、范围和争议"); b.addEventListener("click", function () { showDetail(r.cat); }); td.appendChild(b);
      tr.appendChild(td); tb.appendChild(tr);
    });
    if (!rows.length) { var tr0 = el("tr"), td0 = el("td", "empty", "没有符合条件的记录。换个关键词或把筛选改回「全部」。"); td0.colSpan = 6; tr0.appendChild(td0); tb.appendChild(tr0); }
    $("#d-n").textContent = "共 " + P.ROWS.length + " 条价格记录" + (rows.length !== P.ROWS.length ? "，当前显示 " + rows.length + " 条" : "");
  }
  function showDetail(cat) {
    var d = $("#d-detail"); d.hidden = false; d.innerHTML = "";
    d.appendChild(el("h3", null, P.catName(cat)));
    d.appendChild(el("h4", null, "需求类型")); var u = el("ul"); P.NEEDS[cat].forEach(function (x) { u.appendChild(el("li", null, x)); }); d.appendChild(u);
    d.appendChild(el("h4", null, "服务范围")); d.appendChild(el("p", null, P.SCOPE[cat]));
    d.appendChild(el("h4", null, "常见争议")); var u2 = el("ul"); P.DISPUTES[cat].forEach(function (x) { u2.appendChild(el("li", null, x)); }); d.appendChild(u2);
    d.appendChild(el("p", "small", "来源：用户 Grok 对话，未独立核验"));
    d.scrollIntoView({ block: "nearest" });
  }
  ["#d-cat", "#d-kind"].forEach(function (s) { $(s).addEventListener("change", renderDB); });
  $("#d-q").addEventListener("input", renderDB);
  $("#b-csv").addEventListener("click", function () { dl("pet-memorial-prices-" + today() + ".csv", P.toCSV(cur), "text/csv;charset=utf-8"); });
  $("#b-json").addEventListener("click", function () { dl("pet-memorial-db-" + today() + ".json", JSON.stringify({ source: "来源：用户 Grok 对话，未独立核验", categories: P.CATS, prices: P.ROWS, needs: P.NEEDS, scope: P.SCOPE, disputes: P.DISPUTES }, null, 2), "application/json"); });
  /* 争议与提问清单 */
  var QUESTIONS = {
    "货不对板": "能否书面写明是单独火化还是集体处理，并允许我现场或通过视频确认？",
    "诱导消费": "套餐之外还有哪些可能收费的项目？请在签约前给完整价目。",
    "资质与合规": "是否持有动物无害化处理相关资质？可以出示吗？",
    "信息不透明": "价目表是否提前公示？现场加价的条件写在哪里？",
    "分成": "推荐来源是否有分成？",
    "情感剥削": "基础处理和仪式、纪念品分别多少钱？可以只选基础处理吗？",
    "AI 低价": "成品是 AI 生成还是人工绘制？可以改几次稿？",
    "溢价与质量": "成品用什么材料、多大尺寸？不满意怎么处理？",
    "交付周期": "预计多久交付？延期怎么办？",
    "情感敏感": "生成前能否先看样稿，确认场景合适？",
    "质量参差": "材质和打印方式是什么？有没有实物照片？",
    "情感价值与实物": "价格里设计和制作各占多少？",
    "永久保存": "「永久」具体指多久？之后是否收费、能否导出？",
    "成本与售价": "包含哪些工序和材料？",
    "真实性": "能否提供培育过程或来源的说明文件？",
    "过度物化": "可以只做基础留存、不买附加纪念品吗？",
    "捆绑": "套餐里每项单独的价格是多少？",
    "行业标准缺失": "平台和实际服务机构分别是谁？各自负责什么？",
    "效果主观": "这项服务具体做什么、多长时间、多少钱？",
    "持续性": "数据存在哪里？能否导出？停止运营时怎么处理？"
  };
  function question(dz) { for (var k in QUESTIONS) if (dz.indexOf(k) >= 0) return QUESTIONS[k]; return "这一项包含什么、多少钱、能否写进合同？"; }
  function renderAsk() {
    var cat = $("#q-cat").value || P.CATS[0].id, ul = $("#q-list"); ul.innerHTML = ""; var done = 0, list = P.DISPUTES[cat];
    list.forEach(function (dz, i) {
      var id = cat + "-" + i, li = el("li"), cb = el("input"); cb.type = "checkbox"; cb.id = "ask-" + id; cb.checked = !!st.asked[id]; if (cb.checked) done++;
      cb.addEventListener("change", function () { st.asked[id] = cb.checked; save(); renderAsk(); });
      var box = el("div", "askbox"), lb = el("label", null, dz); lb.htmlFor = cb.id; box.appendChild(lb); box.appendChild(el("p", "q", "可以问：" + question(dz)));
      li.appendChild(cb); li.appendChild(box); ul.appendChild(li);
    });
    $("#q-sum").textContent = P.catName(cat) + "：已确认 " + done + " / " + list.length;
  }
  $("#q-cat").addEventListener("change", renderAsk);
  $("#b-qreset").addEventListener("click", function () { st.asked = {}; save(); renderAsk(); });
  $("#b-qmd").addEventListener("click", function () {
    var L = ["# 宠物纪念服务 · 提问清单", "", "> 争议来自对话 34 的整理（来源：用户 Grok 对话，未独立核验）；提问是本站根据争议改写的，供沟通时参考。", ""];
    P.CATS.forEach(function (c) { L.push("## " + c.name, ""); P.DISPUTES[c.id].forEach(function (dz, i) { L.push("- [" + (st.asked[c.id + "-" + i] ? "x" : " ") + "] " + dz, "  - 可以问：" + question(dz)); }); L.push("", "**服务范围**：" + P.SCOPE[c.id], ""); });
    dl("pet-memorial-questions-" + today() + ".md", L.join("\n"), "text/markdown;charset=utf-8");
  });
  /* 报价对照 */
  var lines = Array.isArray(st.lines) && st.lines.length ? st.lines : [{ name: "", amount: "", rowId: "" }];
  function rowOptions(sel, v) { var o0 = el("option", null, "选择对应项目"); o0.value = ""; sel.appendChild(o0); P.CATS.forEach(function (c) { var g = document.createElement("optgroup"); g.label = c.name; P.ROWS.filter(function (r) { return r.cat === c.id; }).forEach(function (r) { var o = el("option", null, r.item + "（" + r.price + "）"); o.value = r.id; g.appendChild(o); }); sel.appendChild(g); }); sel.value = v || ""; }
  function renderLines() {
    var box = $("#q-lines"); box.innerHTML = "";
    lines.forEach(function (l, i) {
      var row = el("div", "qline");
      var n = el("input"); n.type = "text"; n.maxLength = 40; n.placeholder = "项目名，例如 单独火化"; n.value = l.name; n.setAttribute("aria-label", "第 " + (i + 1) + " 项名称"); n.addEventListener("input", function () { l.name = n.value; save(); });
      var a = el("input"); a.type = "number"; a.min = "0"; a.step = "0.01"; a.placeholder = "金额（元）"; a.value = l.amount; a.setAttribute("aria-label", "第 " + (i + 1) + " 项金额"); a.addEventListener("input", function () { l.amount = a.value; save(); });
      var s = el("select"); s.setAttribute("aria-label", "第 " + (i + 1) + " 项对应的对话项目"); rowOptions(s, l.rowId); s.addEventListener("change", function () { l.rowId = s.value; save(); });
      var d = el("button", null, "删除"); d.type = "button"; d.setAttribute("aria-label", "删除第 " + (i + 1) + " 项"); d.addEventListener("click", function () { lines.splice(i, 1); if (!lines.length) lines.push({ name: "", amount: "", rowId: "" }); st.lines = lines; save(); renderLines(); });
      row.appendChild(n); row.appendChild(a); row.appendChild(s); row.appendChild(d); box.appendChild(row);
    });
  }
  $("#b-add").addEventListener("click", function () { if (lines.length >= 20) return; lines.push({ name: "", amount: "", rowId: "" }); st.lines = lines; save(); renderLines(); });
  $("#b-qdemo").addEventListener("click", function () { lines = [{ name: "基础处理（虚构）", amount: "1200", rowId: "R01" }, { name: "告别仪式套餐（虚构）", amount: "4600", rowId: "R02" }, { name: "超度（虚构）", amount: "1888", rowId: "R04" }]; st.lines = lines; save(); renderLines(); compare(); });
  function compare() {
    var res = P.compareQuote(lines.filter(function (l) { return String(l.name).trim() || String(l.amount).trim() || l.rowId; })), out = $("#c-out"); out.innerHTML = "";
    if (!res.lines.length) { out.appendChild(el("p", "hint", "先填至少一项。")); return; }
    var tw = el("div", "tw"); tw.tabIndex = 0; tw.setAttribute("role", "region"); tw.setAttribute("aria-label", "报价对照结果");
    var t = el("table"), th = el("thead"), hr = el("tr"); ["项目", "金额（元）", "对话项目", "对话区间", "结果", "说明"].forEach(function (h) { hr.appendChild(el("th", null, h)); }); th.appendChild(hr); t.appendChild(th);
    var tb = el("tbody");
    res.lines.forEach(function (o) { var tr = el("tr"); [o.name || "—", isFinite(o.amount) ? String(o.amount) : "—", o.row || "—", o.ref || "—"].forEach(function (v, j) { var td = el("td", null, v); td.setAttribute("data-label", ["项目", "金额", "对话项目", "对话区间"][j]); tr.appendChild(td); }); var s = el("td", "res res-" + o.status, o.status); s.setAttribute("data-label", "结果"); tr.appendChild(s); var d = el("td", null, o.detail); d.setAttribute("data-label", "说明"); tr.appendChild(d); tb.appendChild(tr); });
    t.appendChild(tb); tw.appendChild(t); out.appendChild(tw);
    out.appendChild(el("p", "sum", "合计 " + res.total + " 元（" + res.counted + " 项有效金额）。"));
    var hi = res.lines.filter(function (o) { return o.status === "高于区间"; });
    if (hi.length) out.appendChild(el("p", "hint", "有 " + hi.length + " 项高于对话区间。可以问：这一项包含什么？为什么高于常见区间？能否去掉？"));
    out.appendChild(el("p", "small", "对话区间来源：用户 Grok 对话，未独立核验。地区、体重、机构不同，价格差别很大。"));
  }
  $("#b-cmp").addEventListener("click", compare);
  renderDB(); renderAsk(); renderLines();
})();
