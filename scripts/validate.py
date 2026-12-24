#!/usr/bin/env python3
"""Validate article JSON files against the publishing rules.

Usage: python3 scripts/validate.py articles/2027-01-05 [more dirs or files]
Prints OK or a list of problems per file. Exit code 1 if any file fails.
"""
import json, re, sys, html
from pathlib import Path
from datetime import datetime

ROOT = Path(__file__).resolve().parent.parent
TAX = json.loads((ROOT / "taxonomy.json").read_text(encoding="utf-8"))
CATEGORIES = {t["name"] for t in TAX["topics"]}
COUNTRIES = {c["name"] for c in TAX["countries"]}
RESERVED = set(TAX["reservedSlugs"])
COUNTRY_TOPICS = {"Labour Law", "Pay & Benefits"}
TYPES = {"analysis", "news", "explainer", "guide"}
REQUIRED = ["slug", "title", "category", "articleType", "dek", "summaryHtml", "analysisHtml",
            "actionHtml", "seoTitle", "seoDescription", "publishAt", "language"]
ALLOWED_TAGS = {"p", "ul", "ol", "li", "h3", "strong", "em", "a", "b", "i", "br"}
RELATIVE = re.compile(r"\b(today|tomorrow|yesterday|this week|next week|last week)\b", re.I)


def text(h):
    return html.unescape(re.sub(r"<[^>]+>", " ", h or "")).strip()


def words(h):
    return len(text(h).split())


def used_slugs(path, batch):
    """Slugs of all other articles: those in articles/ and those checked in the same run."""
    files = {p.resolve() for p in (ROOT / "articles").glob("*/*.json")} | {p.resolve() for p in batch}
    return {p.stem for p in files - {path.resolve()}}


def check(path, batch=()):
    errs = []
    try:
        a = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:
        return [f"invalid JSON: {e}"]
    guide = a.get("articleType") == "guide"
    for k in REQUIRED + ([] if guide else ["dataFigure", "dataLabel", "dataSource"]):
        if not a.get(k):
            errs.append(f"missing {k}")
    for k in ("countries", "sources"):  # may be empty, but must be there
        if k not in a:
            errs.append(f"missing {k}")
    if errs:
        return errs
    if a["slug"] != path.stem:
        errs.append("slug must equal file name")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a["slug"]) or len(a["slug"]) > 80:
        errs.append("slug format")
    if a["slug"] in RESERVED:
        errs.append(f"slug {a['slug']!r} is reserved")
    if a["slug"] in used_slugs(path, batch):
        errs.append("slug already used")
    if a["category"] not in CATEGORIES:
        errs.append(f"category {a['category']!r}")
    if a["articleType"] not in TYPES:
        errs.append(f"articleType {a['articleType']!r}")
    cs = a["countries"]
    if not isinstance(cs, list):
        errs.append("countries must be an array")
    else:
        bad = [c for c in cs if c not in COUNTRIES]
        if bad:
            errs.append(f"unknown countries: {bad}")
        if len(set(map(str, cs))) != len(cs):
            errs.append("countries repeated")
        if not cs and not guide and a["category"] in COUNTRY_TOPICS:
            errs.append(f"{a['category']} article must name at least one country")
    if a["language"] != "en":
        errs.append("language must be en")
    if len(a["seoTitle"]) > 60:
        errs.append(f"seoTitle {len(a['seoTitle'])} > 60")
    if len(a["seoDescription"]) > 155:
        errs.append(f"seoDescription {len(a['seoDescription'])} > 155")
    if not (30 <= len(a["title"]) <= 130):
        errs.append(f"title length {len(a['title'])}")
    for k in ("title", "seoTitle", "dek", "slug"):
        m = RELATIVE.search(a[k].replace("-", " "))
        if m:
            errs.append(f"relative date in {k}: {m.group(0)!r}")
    if "<" in a["dek"] or "&" in a["dek"]:
        errs.append("dek must be plain text")
    if len(a.get("dataFigure") or "") > 12:
        errs.append(f"dataFigure {len(a['dataFigure'])} > 12")
    try:
        dt = datetime.fromisoformat(a["publishAt"])
        if dt.utcoffset() is None or dt.utcoffset().total_seconds() != 8 * 3600:
            errs.append("publishAt must have +08:00")
    except Exception:
        errs.append("publishAt not ISO")
    src = a["sources"]
    if not isinstance(src, list) or (len(src) < 2 and not guide):
        errs.append("need at least 2 sources")
    elif len(src) > 5:
        errs.append(f"{len(src)} sources, max 5")
    if isinstance(src, list):
        for s in src:
            for k in ("name", "title", "url", "date"):
                if not s.get(k):
                    errs.append(f"source missing {k}")
            if s.get("url") and not s["url"].startswith("http"):
                errs.append("source url")
    if a.get("chart") is not None:
        bars = a["chart"].get("bars") if isinstance(a["chart"], dict) else None
        if not isinstance(bars, list) or not 2 <= len(bars) <= 6:
            errs.append("chart needs 2-6 bars")
        else:
            for b in bars:
                if isinstance(b.get("value"), bool) or not isinstance(b.get("value"), (int, float)):
                    errs.append("chart value must be a number")
                if not b.get("label") or len(b["label"]) > 12:
                    errs.append("chart label must be 1-12 characters")
                if not b.get("display") or len(b["display"]) > 10:
                    errs.append("chart display must be 1-10 characters")
    body = " ".join(a.get(k, "") for k in ("summaryHtml", "analysisHtml", "actionHtml", "faqHtml"))
    for tag in re.findall(r"<\s*/?\s*([a-zA-Z0-9]+)", body):
        if tag.lower() not in ALLOWED_TAGS:
            errs.append(f"tag <{tag}> not allowed")
            break
    if "style=" in body:
        errs.append("inline style not allowed")
    own = words(a["analysisHtml"]) + words(a["actionHtml"]) + words(a.get("faqHtml", ""))
    summ = words(a["summaryHtml"])
    if own < summ:
        errs.append(f"original analysis ({own} words) shorter than summary ({summ})")
    min_words, min_h3 = (400, 3) if guide else (200, 2)
    if words(a["analysisHtml"]) < min_words:
        errs.append(f"analysis too short ({words(a['analysisHtml'])} words, min {min_words})")
    if len(a["analysisHtml"].lower().split("<h3")) - 1 < min_h3:
        errs.append(f"analysis needs at least {min_h3} <h3> sections")
    if not guide:  # a guide's quotation marks hold the writer's own examples
        quotes = re.findall(r"[\"“]([^\"”]{3,})[\"”]", text(body))
        for q in quotes:
            if len(q.split()) >= 15:
                errs.append(f"quote too long ({len(q.split())} words)")
        if len(quotes) > len(src):
            errs.append(f"{len(quotes)} quotes but only {len(src)} sources")
    if "vriacademy" in body.lower():
        errs.append("do not mention VRIAcademy in body")
    return errs


def main():
    files = []
    for arg in sys.argv[1:] or ["articles"]:
        p = Path(arg)
        files += sorted(p.rglob("*.json")) if p.is_dir() else [p]
    bad = 0
    for f in files:
        e = check(f, files)
        print(f"{f}: {'OK' if not e else '; '.join(e)}")
        bad += bool(e)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
