# t3：polars 读回本站 CSV，按类别汇总条数，并复算「有数字下限」的条数。
import json, pathlib, polars as pl
H = pathlib.Path(__file__).parent
df = pl.read_csv(H / "out/prices.csv", encoding="utf8")
rows = json.loads((H / "out/prices.json").read_text(encoding="utf-8"))
g = df.group_by("类别").agg(pl.len().alias("条数"), pl.col("下限").is_not_null().sum().alias("有下限")).sort("类别")
exp = {}
for r in rows: exp[r["cat"]] = exp.get(r["cat"], 0) + 1
out = {"polars": pl.__version__, "rows": df.height, "columns": df.width, "byCategory": g.to_dicts(),
       "pricedCNY": df.filter((pl.col("币种") == "¥") & pl.col("下限").is_not_null()).height,
       "minLo": df["下限"].min(), "maxHi": df["上限"].max()}
(H / "t3_polars.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(out, ensure_ascii=False))
