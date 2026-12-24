#!/usr/bin/env python3
"""Draw the four hero cases of make_images.py into preview/sample-images/. Usage: python3 tests/render_samples.py"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import make_images as m

OUT = ROOT / "preview" / "sample-images"
a = json.loads((ROOT / "tests/valid/sample-analysis.json").read_text())
g = json.loads((ROOT / "tests/valid/sample-guide.json").read_text())
picture = ROOT / "images/house/online-training.jpg"
m.render_card(a, OUT / "number.png")
m.render_card({**a, "chart": None, "countries": ["Malaysia", "Vietnam"], "dataFigure": "1 Jan 2030"}, OUT / "number-no-bars.png")
m.render_title(g, OUT / "title.png")
if picture.exists():
    m.render_illustrated(a, OUT / "illustration-number.jpg", picture)
    m.render_illustrated(g, OUT / "illustration.jpg", picture)
print(*sorted(p.name for p in OUT.iterdir()))
