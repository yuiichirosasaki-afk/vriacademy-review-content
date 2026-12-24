#!/usr/bin/env python3
"""Build events.json (read by Wix every hour) from events/*.json."""
import datetime
import glob
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SGT = datetime.timezone(datetime.timedelta(hours=8))


def status(e, today):
    if e["dateStatus"] in ("tba", "cancelled"):
        return e["dateStatus"]
    start = datetime.date.fromisoformat(e["startDate"])
    end = datetime.date.fromisoformat(e["endDate"])
    if today < start:
        return "upcoming"
    if today <= end:
        return "ongoing"
    return "past"


def main():
    today = datetime.datetime.now(SGT).date()
    items = []
    for f in sorted(glob.glob(str(ROOT / "events" / "*.json"))):
        e = json.loads(Path(f).read_text())
        e["status"] = status(e, today)
        items.append(e)
    # upcoming/ongoing by date, then tba (A first), then past (newest first), cancelled last
    order = {"ongoing": 0, "upcoming": 0, "tba": 1, "past": 2, "cancelled": 3}
    items.sort(key=lambda e: (
        order[e["status"]],
        (e["startDate"] or "9999") if e["status"] in ("ongoing", "upcoming") else "",
        e["relevance"] if e["status"] == "tba" else "",
        "" if e["status"] != "past" else "".join(chr(255 - ord(c)) for c in e["startDate"]),
        e["name"],
    ))
    feed = {"generatedAt": datetime.datetime.now(SGT).isoformat(timespec="seconds"), "events": items}
    (ROOT / "events.json").write_text(json.dumps(feed, ensure_ascii=False, indent=1) + "\n")
    print(f"events.json: {len(items)} entries")


if __name__ == "__main__":
    main()
