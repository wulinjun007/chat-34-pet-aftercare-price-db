# t3：frictionless 校验本站 CSV 的结构（列数一致、无重复表头），并对故意做坏的一份检查能否发现。
import json, pathlib
from frictionless import Resource, Schema, Field
from frictionless import fields as FF
H = pathlib.Path(__file__).parent
HEAD = ["编号", "类别", "类型", "项目", "价格（对话原文）", "下限", "上限", "币种", "计价单位", "构成 / 说明", "备注", "来源标注"]
schema = Schema(fields=[(FF.NumberField if h in ("下限", "上限") else FF.StringField)(name=h) for h in HEAD])
def check(name):
    rep = Resource("out/" + name, schema=schema).validate()  # 相对路径；绝对路径会被 frictionless 判为不安全.validate()
    errs = [{"type": e.type, "row": getattr(e, "row_number", None)} for t in rep.tasks for e in t.errors]
    return {"valid": rep.valid, "errors": errs}
good, bad = check("prices.csv"), check("prices-broken.csv")
import importlib.metadata as md
out = {"frictionless": md.version("frictionless"), "good": good, "broken": bad, "brokenDetected": not bad["valid"]}
(H / "t3_frictionless.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(out, ensure_ascii=False))
