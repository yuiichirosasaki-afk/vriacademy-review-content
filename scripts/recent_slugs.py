#!/usr/bin/env python3
"""List articles from the last 30 days (to avoid repeating stories) and show how often each topic
and each country has been covered in the last 7 days (to pick this run's stories)."""
import json
from collections import Counter
from pathlib import Path
from datetime import datetime, timedelta, timezone

ROOT = Path(__file__).resolve().parent.parent
SGT = timezone(timedelta(hours=8))
now = datetime.now(SGT)
tax = json.loads((ROOT / "taxonomy.json").read_text(encoding="utf-8"))
rows, topics, countries = [], Counter(), Counter()
for p in (ROOT / "articles").glob("*/*.json"):
    a = json.loads(p.read_text(encoding="utf-8"))
    t = datetime.fromisoformat(a["publishAt"])
    if t >= now - timedelta(days=30):
        rows.append((a["publishAt"][:10], a["category"], ", ".join(a["countries"]) or "-", a["articleType"],
                     a["title"], ", ".join(a.get("tags", [])[:5])))
    if t >= now - timedelta(days=7):
        topics[a["category"]] += 1
        countries.update(a["countries"])
for r in sorted(rows, reverse=True):
    print(" | ".join(r))
print(f"({len(rows)} articles in the last 30 days)\n")
for title, items, n in (("Topic", tax["topics"], topics), ("Country", tax["countries"], countries)):
    print(f"{title} coverage, last 7 days (fewest first):")
    print("  " + ", ".join(f"{x['name']} {n[x['name']]}" for x in sorted(items, key=lambda x: n[x["name"]])))
