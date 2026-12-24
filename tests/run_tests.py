#!/usr/bin/env python3
"""Check both validators against the sample files. Usage: python3 tests/run_tests.py

Valid samples must print OK. Each invalid sample must fail with the message its name promises:
the message is the name with hyphens as spaces, or the text in MESSAGE where that is not literal.
"""
import re, subprocess, sys
from pathlib import Path

T = Path(__file__).resolve().parent
ROOT = T.parent
MESSAGE = {
    "events": "is reserved", "category-unknown": "category 'Office", "article-type-unknown": "articleType 'opinion'",
    "seo-title-too-long": "seoTitle 61 > 60", "seo-description-too-long": "seoDescription 156 > 155",
    "relative-date-in-slug-this-week": "relative date in slug", "datafigure-too-long": "dataFigure 13 > 12",
    "publishat-must-have-0800": "publishAt must have +08:00", "too-many-sources": "6 sources, max 5",
    "chart-needs-2-6-bars": "chart needs 2-6 bars", "chart-label-too-long": "chart label must be", "chart-display-too-long": "chart display must be",
    "tag-not-allowed": "tag <h2> not allowed", "analysis-shorter-than-summary": "shorter than summary",
    "guide-analysis-too-short": "min 400", "analysis-needs-at-least-2-h3": "at least 2 <h3>", "guide-needs-at-least-3-h3": "at least 3 <h3>",
    "more-quotes-than-sources": "3 quotes but only 2 sources",
    "slug-without-year": "ending with the year", "file-name-must-be-slug": "file name must be <slug>.json", "tags-1-3-entries": "tags: 1-3 entries",
    "tag-too-long": "each tag must be 1-20", "startdate-is-not-yyyy-mm-dd": "startDate is not YYYY-MM-DD",
    "confirmed-needs-dates": "confirmed needs startDate", "event-longer-than-10-days": "event longer than 10 days",
    "tba-dates-must-be-null": "tba: startDate and endDate must be null", "startdate-year-2031": "startDate year 2030 does not match",
    "figure-source-is-an-aggregator": "visitors.sourceUrl is an aggregator", "sources-1-5-entries": "sources: 1-5 entries",
    "official-site-must-be-a-source": "official site must be one of the sources", "seotitle-too-long": "seoTitle 61 > 60",
    "seodescription-too-long": "seoDescription 156 > 155", "faqhtml-needs-2-4-questions": "faqHtml needs 2-4 questions",
    "disallowed-html": "has disallowed HTML", "missing-tags": "missing: tags",
    "type-live-training-is-for-own-cohorts": "type live-training is for own cohorts",
}


def run(script, folder):
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / script), str(T / folder)], capture_output=True, text=True)
    return r.returncode, r.stdout.strip().splitlines(), r.stderr


def main():
    failed = total = 0
    for script, good, bad in (("validate.py", "valid", "invalid"), ("validate_events.py", "events-valid", "events-invalid")):
        code, lines, err = run(script, good)
        n = len(list((T / good).rglob("*.json")))
        ok = code == 0 and len(lines) == n and all(re.search(r": OK$|^OK ", x) for x in lines)
        total += n
        if not ok:
            failed += 1
            print(f"FAIL {good}:", *lines, err, sep="\n  ")
        code, lines, err = run(script, bad)
        n = len(list((T / bad).rglob("*.json")))
        total += n
        if code != 1 or len(lines) != n:
            failed += 1
            print(f"FAIL {bad}: exit {code}, {len(lines)} lines for {n} files", err)
        for x in lines:
            stem = re.search(r"([^/\s]+)\.json", x).group(1)
            key = stem if stem in MESSAGE else re.sub(r"-2030$", "", stem)
            want = MESSAGE.get(key, key.replace("-", " "))
            if want.lower() not in x.lower().split(".json", 1)[1]:
                failed += 1
                print(f"FAIL {stem}: expected {want!r}\n  got {x}")
    print(f"{total} sample files, {failed} failures")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
