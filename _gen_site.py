# -*- coding: utf-8 -*-
import sys, pathlib, json, math
HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / "_w3334"))
import build as B
from build import E, wrap, img_svg
from _content import *
from _rounds import ROUNDS, VERIFY_EXTRA
PAPER, INK, MUT, RULE, ORANGE, GREEN, RED = "#fdfcf8", "#1a1a1a", "#55514c", "#d9d5cc", "#e8731a", "#2e7d4f", "#b3261e"
SANS = "Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif"
SERIF = "Noto Serif CJK SC, Source Han Serif SC, Songti SC, serif"
MONO = "DejaVu Sans Mono, Menlo, Consolas, monospace"
def harvey(cx, cy, r, n, fill=INK):
    s = '<circle cx="%g" cy="%g" r="%g" fill="#fff" stroke="%s" stroke-width="1.6"/>' % (cx, cy, r, INK)
    if n >= 4: return s + '<circle cx="%g" cy="%g" r="%g" fill="%s"/>' % (cx, cy, r, fill)
    if n <= 0: return s
    a = n * math.pi / 2; x = cx + r * math.sin(a); y = cy - r * math.cos(a)
    return s + '<path d="M%g %g L%g %g A%g %g 0 %d 1 %.2f %.2f Z" fill="%s"/>' % (cx, cy, cx, cy - r, r, r, 1 if n > 2 else 0, x, y, fill)
def repo_svg(r):
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 300" width="560" height="300" role="img" aria-label="%s">' % E("%s 卡片：总分 %d，%s" % (r["name"], r["score"], r["status"])), '<title>%s</title>' % E(r["name"]),
         '<rect width="560" height="300" fill="%s"/>' % PAPER, '<rect x="0" y="0" width="560" height="10" fill="%s"/>' % ORANGE,
         '<text x="24" y="40" font-family="%s" font-size="12" fill="%s">测评表 · 第 %02d 号 · %s · %s</text>' % (MONO, MUT, r["rank"], E(r["sha"] or ""), E((r["date"] or "")[:10])),
         '<line x1="24" y1="50" x2="536" y2="50" stroke="%s" stroke-width="2.5"/>' % INK,
         '<text x="24" y="82" font-family="%s" font-size="20" font-weight="700" fill="%s">%s</text>' % (SERIF, INK, E(r["name"])),
         '<text x="24" y="104" font-family="%s" font-size="12" fill="%s">%s · ★ %s · %s</text>' % (SANS, MUT, E(r["status"]), r["stars"], E(r["lic"][:26])),
         harvey(500, 78, 24, 4 if r["score"] >= 85 else 3 if r["score"] >= 75 else 2 if r["score"] >= 65 else 1),
         '<text x="500" y="122" text-anchor="middle" font-family="%s" font-size="13" font-weight="700" fill="%s">总分 %d</text>' % (MONO, INK, r["score"])]
    for i, ln in enumerate(wrap(r["mech"], 32)[:2]): o.append('<text x="24" y="%d" font-family="%s" font-size="15" fill="%s">%s</text>' % (136 + i * 21, SANS, INK, E(ln)))
    o.append('<line x1="24" y1="176" x2="536" y2="176" stroke="%s"/>' % INK)
    for i, (k, v, mx) in enumerate([("适配", r["fit"], 40), ("协同", r["col"], 30), ("追踪", r["run"], 20), ("维护", r["mt"], 10)]):
        x = 24 + i * 128
        o.append(harvey(x + 12, 200, 10, round(4 * v / mx)) + '<text x="%d" y="205" font-family="%s" font-size="12.5" fill="%s">%s %d/%d</text>' % (x + 30, SANS, INK, k, v, mx))
    o.append('<line x1="24" y1="222" x2="536" y2="222" stroke="%s" stroke-width="0.8"/>' % RULE)
    for i, ln in enumerate(wrap(r["desc"], 60)[:1]): o.append('<text x="24" y="244" font-family="%s" font-size="11.5" fill="%s">%s</text>' % (SANS, MUT, E(ln)))
    o.append('<text x="24" y="266" font-family="%s" font-size="11.5" fill="%s">%s</text>' % (SANS, MUT, E(r["note"][:44])))
    o.append('<line x1="24" y1="280" x2="536" y2="280" stroke="%s" stroke-width="2.5"/>' % INK)
    o.append("</svg>"); return "".join(o)
def branch_svg(Bd):
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 430" width="900" height="430" role="img" aria-label="%s"><title>三分支图</title>' % E(BRANCH_ALT), '<rect width="900" height="430" fill="%s"/>' % PAPER, '<rect x="0" y="0" width="900" height="8" fill="%s"/>' % ORANGE]
    o.append('<rect x="270" y="26" width="360" height="44" fill="#fff" stroke="%s" stroke-width="2"/><text x="450" y="54" text-anchor="middle" font-family="%s" font-size="16" font-weight="700" fill="%s">%s</text>' % (INK, SANS, INK, E(Bd["start"])))
    for (name, steps, col, x, hv) in [("正常", Bd["normal"], GREEN, 30, 4), ("超时", Bd["timeout"], ORANGE, 320, 2), ("人工退回", Bd["manual"], RED, 610, 1)]:
        o.append('<path d="M450 70 C450 96 %d 92 %d 112" fill="none" stroke="%s" stroke-width="2"/>' % (x + 130, x + 130, col))
        o.append('<rect x="%d" y="112" width="260" height="36" fill="%s"/>' % (x, col) + harvey(x + 22, 130, 9, hv, "#fff").replace('fill="#fff" stroke="%s"' % INK, 'fill="none" stroke="#fff"').replace('fill="%s"/>' % INK, 'fill="#fff"/>'))
        o.append('<text x="%d" y="136" text-anchor="middle" font-family="%s" font-size="15" font-weight="700" fill="#fff">%s</text>' % (x + 136, SANS, name))
        for i, s in enumerate(steps):
            y = 160 + i * 62; ls = wrap(s, 18)[:2]
            o.append('<rect x="%d" y="%d" width="260" height="48" fill="#fff" stroke="%s"/>' % (x, y, col))
            for j, ln in enumerate(ls): o.append('<text x="%d" y="%d" text-anchor="middle" font-family="%s" font-size="13.5" fill="%s">%s</text>' % (x + 130, y + (29 if len(ls) == 1 else 21 + j * 17), SANS, INK, E(ln)))
            if i < len(steps) - 1: o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.5"/>' % (x + 130, y + 48, x + 130, y + 62, col))
    o.append("</svg>"); return "".join(o)
def sec(id_, no, kicker, title, body):
    return '<section id="%s" class="mag" aria-labelledby="h-%s"><div class="mh" aria-hidden="true"><span>宠物纪念服务需求库</span><span>对话 34 · %s</span></div><p class="kick">%s</p><h2 id="h-%s">%s</h2>%s</section>' % (id_, id_, no, E(kicker), id_, E(title), body)
def cover(C):
    return ('<header class="cover mag"><div class="mast"><span class="mast-t">消费测评 · 资料库</span><span>对话 34 · 资产 61</span></div>'
            '<div class="cv"><div><h1>宠物纪念服务<br>需求库</h1><p class="sub">把对话 34 整理的 5 类需求、25 条价格记录、服务范围和常见争议放进一张可筛选、可导出的表；把争议改写成可以问机构的问题；把你拿到的报价逐项和对话里的区间对照。不做营销，不采集联系方式。</p>'
            '<div class="legend" aria-hidden="true">' + "".join('<span>%s%s</span>' % (harvey_html(n), t) for n, t in [(0, "对话没给数字"), (2, "只有下限"), (3, "上限不固定"), (4, "有上下限")]) + '</div>'
            '<dl class="kpis"><div><dt>类别</dt><dd>5</dd></div><div><dt>价格记录</dt><dd>25</dd></div><div><dt>需求类型</dt><dd>21</dd></div><div><dt>常见争议</dt><dd>19</dd></div></dl></div>'
            '<figure><img src="media/hero-ai.svg" alt="AI 生成图：木桌上的爪印陶片、皮质项圈、木盒，以及一张字迹模糊的纸、铅笔和计算器" width="1200" height="675"><figcaption class="cap">AI 生成 · 页面配图</figcaption></figure></div></header>')
def harvey_html(n):
    return '<svg class="hv" viewBox="0 0 20 20" width="18" height="18">' + harvey(10, 10, 8.5, n) + '</svg>'
C = dict(repo=REPO, htitle="宠物纪念服务需求库 · 对话 34", desc="对话 34：宠物纪念、纪念画像、相册、纪念用品和善后协调的需求类型、价格构成、服务范围和常见争议，整理成可筛选、可导出的需求库，附提问清单和报价对照。", style=STYLE, style_desc=STYLE_DESC,
 sec=sec, cover=cover, toolname=TOOLNAME,
 need=dict(experts=EXPERTS, rewrite=REWRITE, claims_note=CLAIMS_NOTE, claims=CLAIMS),
 tiers=TIERS, repo_intro=REPO_INTRO, repo_foot=REPO_FOOT, top3=TOP3, port=PORT, branches=BRANCHES, branch_alt=BRANCH_ALT, fp=FP, actions=ACTIONS,
 tool_intro=TOOL_INTRO, tool_html=(HERE / "_tool.html").read_text(encoding="utf-8"),
 tool_after='<figure class="wide desk"><img src="media/desk-ai.svg" alt="AI 生成图：放大镜压在一张灰色表格上，旁边是毛发瓶、装有毛发的吊坠、猫的相框和爪印石膏" width="1152" height="864" loading="lazy"><figcaption class="cap">AI 生成 · 表格上的灰条不是真实数据</figcaption></figure>',
 x100=X100, risks=RISKS, models=MODELS, extra=EXTRA, rounds=ROUNDS, asks=ASKS,
 repo_svg=repo_svg, branch_svg=branch_svg, extra_scripts="",
 footer='本站文字与代码由 w3334 为对话 34 制作，MIT 许可。价格、需求与争议均来自对话整理，「%s」；本站不估价、不推荐机构、不采集联系方式。两张配图为 AI 生成。' % SRC,
 readme_extra="核心代码：lib/core.js（25 条价格记录、解析器、报价对照、导出）；t3：trials/t3_export.js、t3_papa.js、t3_frictionless.py、t3_polars.py，生成的 CSV 在本地 trials/out/。",
 license=(HERE.parent / "33-industry-material-templates" / "LICENSE").read_text(encoding="utf-8"))
def load(p):
    f = HERE / p
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None
t1, tp, tf, tl, t5, t5l = load("trials/t1_result.json"), load("trials/t3_papa.json"), load("trials/t3_frictionless.json"), load("trials/t3_polars.json"), load("trials/t5_result.json"), load("trials/t5_live_result.json")
V = []
if t1: V.append(("t1 核心单元测试（node）", "%d/%d 通过" % (t1["passed"], t1["total"]), "trials/t1_result.json"))
if tp: V.append(("t3 PapaParse %s 读回 CSV" % tp["papaparse"], "%d 行 × %d 列，解析错误 %d 个；比对 %d 格，不同 %d 格" % (tp["rows"], tp["columns"], tp["errors"], tp["cellsCompared"], tp["cellsDifferent"]), "trials/t3_papa.json"))
if tf: V.append(("t3 frictionless %s 结构校验" % tf["frictionless"], "本站 CSV %s；故意做坏的一份%s（%s）" % ("通过" if tf["good"]["valid"] else "不通过", "被发现" if tf["brokenDetected"] else "没发现", "、".join("%s 第 %s 行" % (e["type"], e["row"]) for e in tf["broken"]["errors"])), "trials/t3_frictionless.json"))
if tl: V.append(("t3 polars %s 汇总" % tl["polars"], "%d 行 × %d 列；各类条数 %s；人民币且有下限 %d 条" % (tl["rows"], tl["columns"], "、".join("%s %d" % (x["类别"], x["条数"]) for x in tl["byCategory"]), tl["pricedCNY"]), "trials/t3_polars.json"))
if t5: V.append(("t5 页面与工具（本地，Chromium）", "%d/%d 通过" % (t5["passed"], t5["total"]), "trials/t5_result.json"))
if t5l: V.append(("t5 页面与工具（线上地址）", "%d/%d 通过" % (t5l["passed"], t5l["total"]), "trials/t5_live_result.json"))
hc = HERE / "trials/head_check.txt"
if hc.exists(): V.append(("curl -sI 线上全部文件", hc.read_text(encoding="utf-8").strip().splitlines()[-1], "trials/head_check.txt"))
V += VERIFY_EXTRA
C["verify"] = V
C["build_md"] = "- 交互工具「%s」：需求库（筛选、搜索、类别详情、CSV / JSON 导出）、争议与提问清单（勾选进度、导出 Markdown）、报价对照（逐项与对话区间比较、合计）。\n- 视觉风格：%s（%s）。\n- 图片：media/hero-ai.svg、media/desk-ai.svg 为 GenerateImage 生成（AI 生成，已标注）。\n- 发布：main 与 gh-pages 同步，Pages 只从 gh-pages 提供，有 .nojekyll，不用 Actions。" % (TOOLNAME, STYLE, STYLE_DESC)
rows = B.ranked(REPOS, LIC_FIX)
for k, alt in [("hero", "AI 生成图：木桌上的爪印陶片、项圈、木盒、纸和计算器"), ("desk", "AI 生成图：放大镜、表格、毛发瓶、吊坠、相框和爪印石膏")]:
    img_svg(HERE / ("media/%s-ai.jpg" % k), HERE / ("media/%s-ai.svg" % k), alt)
B.write_all(C, HERE, rows)
print("ok", len(rows), "repos; V", len(V))
