/* chat-34 宠物纪念服务需求库 · 核心逻辑（浏览器与 Node 共用）
   数据全部来自用户 Grok 对话 34 的整理，来源：用户 Grok 对话，未独立核验。价格区间是对话给出的文字，本站只做解析与比较，不做估价。 */
(function (root) {
  "use strict";
  var CATS = [
    { id: "after", name: "宠物纪念与善后服务", short: "善后服务" },
    { id: "portrait", name: "纪念画像", short: "纪念画像" },
    { id: "album", name: "相册与相框类", short: "相册相框" },
    { id: "goods", name: "纪念用品", short: "纪念用品" },
    { id: "coord", name: "善后协调与情绪支持", short: "协调支持" }
  ];
  // lo/hi 单位：元；unit：计价单位；note：对话原文里的补充说明
  var ROWS = [
    { cat: "after", kind: "档位", item: "基础档", price: "200–1500元", lo: 200, hi: 1500, unit: "次", comp: "单独火化（按斤计费）+ 简易骨灰罐 / 袋 + 基础清洁" },
    { cat: "after", kind: "档位", item: "标准档", price: "1500–4000元", lo: 1500, hi: 4000, unit: "次", comp: "上门接送 + 告别仪式 + 仪容整理 + 爪印 / 毛发基础纪念品 + 短期寄存" },
    { cat: "after", kind: "档位", item: "高端档", price: "5000–10000+元，最高可达数万", lo: 5000, hi: 10000, unit: "次", comp: "豪华告别厅 + 专属顾问 + 高清摄影 / 视频 + 定制骨灰盒 + 多件纪念品 + 疗愈服务", note: "上限开放（10000+，可达数万）" },
    { cat: "after", kind: "附加项", item: "超度", price: "1888元起", lo: 1888, hi: null, unit: "次", comp: "停灵祭祀、牌位、陪葬品等易产生隐性加价" },
    { cat: "after", kind: "附加项", item: "墓地", price: "3000–2万元/年不等", lo: 3000, hi: 20000, unit: "年", comp: "墓地 / 安置" },
    { cat: "after", kind: "附加项", item: "祭祀品 / 停灵", price: "每日（对话未给金额）", lo: null, hi: null, unit: "日", comp: "停灵期间每日祭祀品加价" },
    { cat: "after", kind: "地区参考", item: "香港 · 集体处理", price: "约 HK$680–900 起", lo: 680, hi: 900, unit: "次", cur: "HK$", comp: "集体处理", note: "港币，不与人民币直接比较" },
    { cat: "after", kind: "地区参考", item: "香港 · 独立火化 / 水化", price: "HK$900 起，按重量递增", lo: 900, hi: null, unit: "次", cur: "HK$", comp: "独立火化 / 水化", note: "港币，不与人民币直接比较" },
    { cat: "portrait", kind: "类型", item: "AI / 数字转绘", price: "10–100元", lo: 10, hi: 100, unit: "件", comp: "低价多为纯 AI，改稿有限" },
    { cat: "portrait", kind: "类型", item: "数字肖像 + 打印 / 画布", price: "50–300元", lo: 50, hi: 300, unit: "件", comp: "数字文件 + 打印" },
    { cat: "portrait", kind: "类型", item: "手绘委托（头像 / 全身）", price: "50–400元起，复杂或大幅更高", lo: 50, hi: 400, unit: "件", comp: "手绘成品" },
    { cat: "portrait", kind: "类型", item: "专业宠物写真", price: "客单价约 1300–5200元/套", lo: 1300, hi: 5200, unit: "套", comp: "照片 / 视频交付" },
    { cat: "portrait", kind: "类型", item: "定制外景写真", price: "1万–2万元/天", lo: 10000, hi: 20000, unit: "天", comp: "外景拍摄" },
    { cat: "portrait", kind: "类型", item: "高端 3D / 毛毡 / 雕塑", price: "300–7500元", lo: 300, hi: 7500, unit: "件", comp: "3D 模型打印上色、毛毡、雕塑", note: "其中迷你毛毡 1300–2000 元，石膏雕塑可达万元级" },
    { cat: "album", kind: "类型", item: "基础木质 / 亚克力相框（6–7 寸，含打印）", price: "25–150元", lo: 25, hi: 150, unit: "件", comp: "照片打印与装裱" },
    { cat: "album", kind: "类型", item: "带毛发瓶 / 灯 / 刻字功能", price: "100–600元", lo: 100, hi: 600, unit: "件", comp: "毛发密封收纳、刻字" },
    { cat: "album", kind: "类型", item: "定制实体相册 / 写真册", price: "约 40–200元", lo: 40, hi: 200, unit: "件", comp: "页数与材质浮动" },
    { cat: "goods", kind: "类型", item: "爪印 / 毛发瓶 / 简易罐", price: "10–200元", lo: 10, hi: 200, unit: "件", comp: "基础留存" },
    { cat: "goods", kind: "类型", item: "吊坠 / 钥匙扣（封存毛发或骨灰）", price: "100–800元", lo: 100, hi: 800, unit: "件", comp: "随身纪念" },
    { cat: "goods", kind: "类型", item: "生命晶石", price: "数百至数千元", lo: null, hi: null, unit: "件", comp: "高端转化", note: "对话只给了量级，没有具体数字" },
    { cat: "goods", kind: "类型", item: "宠物生命钻石", price: "数千至数万元（0.25–1 克拉可达数万，境外更高）", lo: null, hi: null, unit: "件", comp: "需寄送样品", note: "对话只给了量级" },
    { cat: "goods", kind: "类型", item: "祭祀套餐 / 纸扎", price: "19–240元", lo: 19, hi: 240, unit: "套", comp: "基础到「风光大葬」豪华套" },
    { cat: "goods", kind: "类型", item: "雕塑 / 毛毡", price: "1300–18888元不等", lo: 1300, hi: 18888, unit: "件", comp: "定制" },
    { cat: "coord", kind: "类型", item: "沟通 / 疗愈类", price: "数百至数千元（如 30 分钟疗愈）", lo: null, hi: null, unit: "次", comp: "情绪安抚", note: "对话只给了量级" },
    { cat: "coord", kind: "类型", item: "数字生命 / 线上纪念馆", price: "年费或一次性数百至数千元", lo: null, hi: null, unit: "—", comp: "线上纪念空间", note: "对话只给了量级" }
  ];
  ROWS.forEach(function (r, i) { r.id = "R" + ("0" + (i + 1)).slice(-2); r.cur = r.cur || "¥"; });
  var NEEDS = {
    after: ["基础合规处理（单独 / 集体火化或水化，取回或安置骨灰）", "仪式感告别（告别室、仪容整理、摄影 / 视频、祈福）", "安置与长期纪念（骨灰寄存、树葬 / 壁葬、墓地）", "情绪安抚与协调（全程陪同、专属顾问）"],
    portrait: ["照片修复 / 打印与基础摆台", "数字 / AI 定制肖像（风格化、场景化）", "手绘 / 水彩 / 油画委托", "专业摄影写真（生前或纪念向）", "3D 手办 / 羊毛毡 / 石膏雕塑还原"],
    album: ["普通照片相框 / 摆台（含毛发收纳）", "定制纪念相册 / 写真册（数字或实体）", "带灯、刻字、项圈同框等功能款", "数字纪念馆 / 线上相册"],
    goods: ["基础留存：爪印拓印、毛发瓶、简易骨灰罐", "随身纪念：毛发 / 骨灰吊坠、手链、钥匙扣", "高端转化：生命晶石、培育钻石、定制雕塑", "祭祀与仪式耗材：宠物纸钱、纸扎用品、祭祀套餐"],
    coord: ["平台化一站式协调（接运、火化、纪念、验收）", "情绪安放（专属顾问、沟通师、数字纪念）", "合规与公益处理选项", "长期纪念空间（线上纪念馆）"]
  };
  var DISPUTES = {
    after: ["货不对板：承诺单独火化实际混烧、流程缩水、套餐内容未兑现", "诱导消费：火化后建议「过头七」停灵，每日祭祀品加价；安慰后推销高价纪念品", "资质与合规缺失：多数无动物无害化处理合格证，移动焚化炉 / 湿地墓园等灰色操作", "信息不透明与隐性费用：未提前公示价目，现场加价；宠物医院推荐存在分成", "情感剥削质疑：「消费悲伤」、高溢价与实际成本差距大"],
    portrait: ["AI 低价产品相似度差、表情不可改、被宣传为「手绘」", "溢价与质量不匹配：定制溢价高但做工一般、抄袭设计", "交付周期长（高端手作需预约数周至数月）", "情感敏感：不合适的 AI 场景或玩笑式处理易引发反感"],
    album: ["质量参差：低价款易碎、打印不清晰、灯具操作复杂", "情感价值与实物价值落差：客服暖心但产品本身普通", "数字服务「永久保存」实际为简单网页，长期费用争议"],
    goods: ["成本与售价差距极大（纸品成本极低、晶石溢价高）", "碳源 / 骨灰真实性无法常规鉴定（钻石与晶石被质疑「智商税」）", "「消费悲伤」与过度物化情感批评", "套餐捆绑与加价推销"],
    coord: ["行业标准缺失，平台与实体机构资质参差", "情绪服务效果主观，易被视为附加推销", "数据与「永久」承诺的实际持续性存疑"]
  };
  var SCOPE = {
    after: "遗体清洁 / 仪容、单独或集体火化 / 水化、骨灰处理与封装、告别仪式、上门接运、寄存、基础纪念品（爪印、毛发瓶）、摄影记录。高端含专属顾问、灵魂沟通类服务、定制雕塑等。",
    portrait: "照片上传生成数字文件、打印画布 / 相框、手绘成品、3D 模型打印上色、专业摄影交付照片 / 视频。部分含名字 / 生卒日期刻字。",
    album: "照片打印与装裱、毛发密封收纳、个性化刻字 / 文字卡片、数字相册生成。部分支持项圈等遗物同框。",
    goods: "现场或邮寄制作爪印、封存毛发 / 少量骨灰、定制首饰、纸扎代烧服务、晶石 / 钻石培育（需寄送样品）。",
    coord: "统一入口下单与流程跟踪、标准化安置包、样品寄回、情绪安抚、AI 数字复刻 / 纪念馆、公益无害化处理选项。"
  };
  /* 解析对话里的价格文字 → {lo, hi, open, unit}。支持 「1万」「2万」「10000+」「起」「/年」「/天」 */
  function num(s) { s = s.replace(/,/g, ""); var m = s.match(/^(\d+(?:\.\d+)?)(万)?/); if (!m) return null; return parseFloat(m[1]) * (m[2] ? 10000 : 1); }
  function parsePrice(t) {
    t = String(t || ""); var unit = /\/年|每年/.test(t) ? "年" : /\/天/.test(t) ? "天" : /\/套|\/套/.test(t) ? "套" : null;
    var body = t.replace(/^[^0-9]*/, "");
    var range = body.match(/^(\d[\d,.]*万?\+?)\s*[–\-~—]\s*(\d[\d,.]*万?\+?)/);
    var lo = null, hi = null, open = /\+|起|以上|更高|不等|数万/.test(t);
    if (range) { lo = num(range[1]); hi = num(range[2]); if (/\+/.test(range[2])) open = true; }
    else { var one = body.match(/^(\d[\d,.]*万?)/); if (one) lo = num(one[1]); }
    if (/数百至数千/.test(t) || /数千至数万/.test(t)) { lo = null; hi = null; }
    return { lo: lo, hi: hi, open: open, unit: unit };
  }
  function fmt(n) { if (n == null) return "—"; return n >= 10000 && n % 10000 === 0 ? (n / 10000) + " 万" : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function catName(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].name; return id; }
  /* 报价对照：lines = [{name, amount, rowId}]；只和对话区间比，区间来自对话、未独立核验 */
  function compareQuote(lines) {
    var out = [], total = 0, counted = 0;
    (lines || []).forEach(function (l) {
      var amt = Number(l.amount), r = ROWS.filter(function (x) { return x.id === l.rowId; })[0];
      var o = { name: l.name || (r ? r.item : ""), amount: amt, row: r ? r.item : "", ref: r ? r.price : "", status: "", detail: "" };
      if (!isFinite(amt) || amt < 0 || String(l.amount).trim() === "") { o.status = "金额无效"; o.detail = "请填不小于 0 的数字"; out.push(o); return; }
      total += amt; counted++;
      if (!r) { o.status = "未对照"; o.detail = "没有选对应的项目"; }
      else if (r.cur !== "¥") { o.status = "币种不同"; o.detail = "对话里的参考是港币，不直接比较"; }
      else if (r.lo == null) { o.status = "无数字区间"; o.detail = "对话只给了量级或没给金额，无法比较"; }
      else if (amt < r.lo) { o.status = "低于区间"; o.detail = "低于对话区间下限 " + fmt(r.lo) + " 元"; }
      else if (r.hi != null && amt > r.hi && !/可达数万|更高/.test(r.note || "")) { o.status = r.hi === r.lo ? "高于区间" : "高于区间"; o.detail = "高于对话区间上限 " + fmt(r.hi) + " 元" + (/起|不等/.test(r.price) ? "（原文写「起 / 不等」，上限本身不固定）" : ""); }
      else if (r.hi != null && amt > r.hi) { o.status = "高于区间"; o.detail = "高于对话写的 " + fmt(r.hi) + " 元，但原文说明上限可更高"; }
      else { o.status = "在区间内"; o.detail = r.hi == null ? "不低于对话写的起点 " + fmt(r.lo) + " 元" : "在 " + fmt(r.lo) + "–" + fmt(r.hi) + " 元之间"; }
      if (r && r.unit && r.unit !== "次" && r.unit !== "件" && r.unit !== "—") o.detail += "；对话按「每" + r.unit + "」计价，请确认你的金额是同一单位";
      out.push(o);
    });
    return { lines: out, total: Math.round(total * 100) / 100, counted: counted };
  }
  function csvCell(v) { v = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  var HEAD = ["编号", "类别", "类型", "项目", "价格（对话原文）", "下限", "上限", "币种", "计价单位", "构成 / 说明", "备注", "来源标注"];
  function toCSV(rows) {
    var L = [HEAD.map(csvCell).join(",")];
    (rows || ROWS).forEach(function (r) { L.push([r.id, catName(r.cat), r.kind, r.item, r.price, r.lo, r.hi, r.cur, r.unit, r.comp, r.note || "", "来源：用户 Grok 对话，未独立核验"].map(csvCell).join(",")); });
    return "\ufeff" + L.join("\r\n") + "\r\n";
  }
  function filter(opt) {
    opt = opt || {}; var q = String(opt.q || "").trim();
    return ROWS.filter(function (r) {
      if (opt.cat && r.cat !== opt.cat) return false;
      if (opt.kind && r.kind !== opt.kind) return false;
      if (q && (r.item + r.price + r.comp + (r.note || "") + catName(r.cat)).indexOf(q) < 0) return false;
      return true;
    });
  }
  function stats() {
    var by = {}; CATS.forEach(function (c) { by[c.id] = { rows: 0, needs: NEEDS[c.id].length, disputes: DISPUTES[c.id].length, priced: 0 }; });
    ROWS.forEach(function (r) { by[r.cat].rows++; if (r.lo != null && r.cur === "¥") by[r.cat].priced++; });
    return { rows: ROWS.length, needs: CATS.reduce(function (n, c) { return n + NEEDS[c.id].length; }, 0), disputes: CATS.reduce(function (n, c) { return n + DISPUTES[c.id].length; }, 0), by: by };
  }
  var API = { CATS: CATS, ROWS: ROWS, NEEDS: NEEDS, DISPUTES: DISPUTES, SCOPE: SCOPE, parsePrice: parsePrice, compareQuote: compareQuote, toCSV: toCSV, filter: filter, stats: stats, fmt: fmt, catName: catName, csvCell: csvCell };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.PD = API;
})(typeof window !== "undefined" ? window : globalThis);
