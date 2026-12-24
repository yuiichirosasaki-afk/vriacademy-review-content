#!/usr/bin/env python3
"""Rebuild feed.json from articles/ (last 30 days by publishAt, newest first).

FEED_DAYS=120 python3 scripts/build_feed.py widens the window once, so that a change to older
articles (e.g. a new hero image) reaches Wix. The next daily run goes back to 30 days.
"""
import json
import os
from pathlib import Path
from datetime import datetime, timedelta, timezone

ROOT = Path(__file__).resolve().parent.parent
SGT = timezone(timedelta(hours=8))
DAYS = int(os.environ.get("FEED_DAYS", "30"))

now = datetime.now(SGT)
items = []
for p in (ROOT / "articles").glob("*/*.json"):
    a = json.loads(p.read_text(encoding="utf-8"))
    if datetime.fromisoformat(a["publishAt"]) >= now - timedelta(days=DAYS):
        items.append(a)
items.sort(key=lambda a: a["publishAt"], reverse=True)
feed = {"generatedAt": now.isoformat(timespec="seconds"), "site": "VRIAcademy Review", "articles": items}
(ROOT / "feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"feed.json: {len(items)} articles")
