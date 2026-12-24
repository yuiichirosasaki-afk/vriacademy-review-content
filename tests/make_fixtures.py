#!/usr/bin/env python3
"""Write the sample files for the validators: tests/valid, tests/invalid, tests/events-valid, tests/events-invalid.

Every sample is invented and is never published: build_feed.py and build_events_feed.py read only articles/ and events/.
An invalid file is a valid one with a single rule broken; its name says which message it must produce (tests/run_tests.py).
"""
import copy, json, shutil
from pathlib import Path

T = Path(__file__).resolve().parent
SENT = "This sample sentence exists only to give the validator enough words to count in a test file. "


def sections(n, reps):
    return "".join(f"<h3>Sample heading {i + 1}</h3><p>{(SENT * reps).strip()}</p>" for i in range(n))


BASE = {
    "slug": "", "title": "Sampleland Sets a Sample Rate of 4.5% From 1 January 2030", "category": "Pay & Benefits",
    "countries": ["Malaysia"], "articleType": "analysis",
    "dek": "A sample lead paragraph for the validator. It is not a real article.",
    "summaryHtml": "<ul><li>First sample fact.</li><li>Second sample fact.</li><li>Third sample fact.</li></ul>",
    "analysisHtml": sections(3, 5), "actionHtml": "<h3>For HR Directors</h3><ol><li>Read the sample.</li><li>Check the sample.</li></ol>",
    "faqHtml": "<h3>Is this real?</h3><p>No, it is a test file.</p><h3>Is it published?</h3><p>No.</p>",
    "dataFigure": "4.5%", "dataLabel": "sample rate from 1 January 2030", "dataSource": "Sample Office, 1 December 2029",
    "chart": {"bars": [{"label": "2029", "value": 4, "display": "4%"}, {"label": "2030", "value": 4.5, "display": "4.5%"}]},
    "audience": ["HR Director", "Payroll Lead"], "tags": ["Sample", "Test", "Rate"],
    "sources": [{"name": "Sample Office", "title": "Sample notice", "url": "https://example.org/a", "date": "2029-12-01"},
                {"name": "Sample News", "title": "Sample report", "url": "https://example.org/b", "date": "2029-12-02"}],
    "seoTitle": "Sampleland Sample Rate 2030", "seoDescription": "A sample description for the validator.",
    "publishAt": "2029-12-03T07:00:00+08:00", "language": "en",
}
GUIDE = {**BASE, "articleType": "guide", "category": "Managers", "countries": [], "sources": [],
         "title": "A Sample Guide That Shows the Format of a Guide", "seoTitle": "Sample Guide",
         "analysisHtml": sections(4, 7) + '<p>Example: "Please send me the sample report by noon on Friday, with the conclusion in the first line and the numbers below it."</p>'}
for k in ("dataFigure", "dataLabel", "dataSource", "chart"):
    GUIDE.pop(k)


def put(folder, name, obj):
    p = T / folder / f"{name}.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def bad(name, base=BASE, drop=(), **kw):
    a = {**copy.deepcopy(base), "slug": name, **kw}
    for k in drop:
        a.pop(k)
    put("invalid", name, a)


SRC = BASE["sources"]
LONG = "word " * 40


def articles():
    put("valid", "sample-analysis", {**BASE, "slug": "sample-analysis"})
    put("valid", "sample-news", {**BASE, "slug": "sample-news", "articleType": "news", "category": "Hiring & Retention", "countries": []})
    put("valid", "sample-explainer", {**BASE, "slug": "sample-explainer", "articleType": "explainer", "category": "Labour Law", "countries": ["Thailand", "Vietnam"]})
    put("valid", "sample-guide", {**GUIDE, "slug": "sample-guide"})
    (T / "invalid").mkdir(parents=True, exist_ok=True)
    (T / "invalid" / "invalid-json.json").write_text("{ not json\n")
    bad("missing-dek", dek="")
    bad("missing-countries", drop=["countries"])
    bad("missing-sources", base=GUIDE, drop=["sources"])
    bad("missing-datafigure", drop=["dataFigure"])
    bad("missing-datalabel", drop=["dataLabel"])
    bad("missing-datasource", drop=["dataSource"])
    bad("slug-must-equal-file-name", slug="another-slug")
    bad("slug-format", slug="Slug_Format")
    bad("events", slug="events")
    for d in ("a", "b"):
        put(f"invalid/slug-already-used-{d}", "slug-already-used", {**BASE, "slug": "slug-already-used"})
    bad("category-unknown", category="Office Snacks")
    bad("article-type-unknown", articleType="opinion")
    bad("unknown-countries", countries=["Japan"])
    bad("countries-repeated", countries=["Malaysia", "Malaysia"])
    bad("countries-must-be-an-array", countries="Malaysia")
    bad("must-name-at-least-one-country", countries=[])
    bad("language-must-be-en", language="id")
    bad("seo-title-too-long", seoTitle="x" * 61)
    bad("seo-description-too-long", seoDescription="x" * 156)
    bad("title-length", title="Too short")
    bad("relative-date-in-title", title="Sampleland Sample Rate of 4.5% Is Due Today")
    bad("relative-date-in-seotitle", seoTitle="Sample Rate Changes Next Week")
    bad("relative-date-in-dek", dek="The sample rate changed yesterday.")
    bad("relative-date-in-slug-this-week")
    bad("dek-must-be-plain-text", dek="A <b>bold</b> lead.")
    bad("datafigure-too-long", dataFigure="1,234,567,890")
    bad("publishat-must-have-0800", publishAt="2029-12-03T07:00:00+07:00")
    bad("publishat-not-iso", publishAt="3 December 2029")
    bad("need-at-least-2-sources", sources=SRC[:1])
    bad("too-many-sources", sources=SRC * 3)
    bad("source-missing-date", sources=[SRC[0], {k: v for k, v in SRC[1].items() if k != "date"}])
    bad("source-url", sources=[SRC[0], {**SRC[1], "url": "example.org/b"}])
    bad("chart-needs-2-6-bars", chart={"bars": BASE["chart"]["bars"][:1]})
    bad("chart-value-must-be-a-number", chart={"bars": [{"label": "a", "value": "4", "display": "4"}] * 2})
    bad("chart-label-too-long", chart={"bars": [{"label": "a" * 13, "value": 4, "display": "4"}] * 2})
    bad("chart-display-too-long", chart={"bars": [{"label": "a", "value": 4, "display": "4" * 11}] * 2})
    bad("tag-not-allowed", summaryHtml="<h2>Heading</h2>")
    bad("inline-style-not-allowed", summaryHtml='<p style="color:red">Red.</p>')
    bad("analysis-shorter-than-summary", summaryHtml=f"<p>{LONG * 20}</p>")
    bad("analysis-too-short", analysisHtml=sections(3, 1))
    bad("guide-analysis-too-short", base=GUIDE, analysisHtml=sections(3, 5))
    bad("analysis-needs-at-least-2-h3", analysisHtml=sections(1, 15))
    bad("guide-needs-at-least-3-h3", base=GUIDE, analysisHtml=sections(2, 15))
    bad("quote-too-long", summaryHtml=f"<p>“{LONG[:100]}”</p>")
    bad("more-quotes-than-sources", summaryHtml="<p>“one quote here” and “two quote here” and “three quote here”</p>")
    bad("do-not-mention-vriacademy", faqHtml="<h3>Who teaches this?</h3><p>VRIAcademy does.</p>")


EVENT = {
    "slug": "", "seriesId": "sample-summit", "name": "Sample HR Summit 2030", "isOwnEvent": False, "type": "conference",
    "country": "Singapore", "city": "Singapore", "venue": "Sample Hall", "organizer": "Sample Events",
    "startDate": "2030-03-03", "endDate": "2030-03-04", "dateStatus": "confirmed", "tags": ["HR leadership"],
    "relevance": "A", "exhibitors": None, "visitors": {"value": 1200, "edition": "2029", "sourceUrl": "https://example.org/figures"},
    "admission": "paid", "lastEdition": {"startDate": "2029-03-03", "endDate": "2029-03-04", "venue": "Sample Hall"},
    "officialUrl": "https://example.org/summit",
    "sources": [{"name": "Sample Events", "title": "Sample HR Summit", "url": "https://example.org/summit", "date": "2026-12-01"}],
    "verifiedAt": "2026-12-01", "summaryHtml": "<p>A sample event.</p>",
    "faqHtml": "<h3>When is it?</h3><p>3–4 March 2030.</p><h3>Is it free?</h3><p>No.</p>",
    "seoTitle": "Sample HR Summit 2030: Dates, Venue and Agenda", "seoDescription": "A sample description.",
}
OWN = {**EVENT, "seriesId": "vriacademy-cohorts", "name": "VRIAcademy 2030 · Cohort 1", "isOwnEvent": True, "type": "live-training",
       "country": "Online", "city": "Online", "venue": None, "endDate": "2030-04-04", "visitors": None, "lastEdition": None,
       "summaryHtml": "<p>A sample VRIAcademy cohort.</p>"}


def bad_event(name, base=EVENT, drop=(), **kw):
    e = {**copy.deepcopy(base), "slug": f"{name}-2030", **kw}
    for k in drop:
        e.pop(k)
    put("events-invalid", f"{name}-2030", e)


def events():
    put("events-valid", "sample-summit-2030", {**EVENT, "slug": "sample-summit-2030"})
    put("events-valid", "sample-tba-2030", {**EVENT, "slug": "sample-tba-2030", "dateStatus": "tba", "startDate": None, "endDate": None})
    put("events-valid", "sample-cohort-2030", {**OWN, "slug": "sample-cohort-2030"})
    (T / "events-invalid").mkdir(parents=True, exist_ok=True)
    (T / "events-invalid" / "invalid-json-2030.json").write_text("{ not json\n")
    s = EVENT["sources"][0]
    bad_event("missing-tags", drop=["tags"])
    put("events-invalid", "slug-without-year", {**EVENT, "slug": "slug-without-year"})
    bad_event("file-name-must-be-slug", slug="other-2030")
    for d in ("a", "b"):
        put(f"events-invalid/duplicate-slug-{d}", "duplicate-slug-2030", {**EVENT, "slug": "duplicate-slug-2030"})
    bad_event("seriesid-must-be-lowercase", seriesId="Sample Summit")
    bad_event("isownevent-must-be-true-or-false", isOwnEvent="no")
    bad_event("type-must-be-conference", type="webinar")
    bad_event("type-live-training-is-for-own-cohorts", type="live-training")
    bad_event("unknown-country", country="Japan")
    bad_event("country-online-is-for-own-cohorts", country="Online")
    bad_event("relevance-must-be-a-or-b", relevance="C")
    bad_event("admission-must-be", admission="cheap")
    bad_event("tags-1-3-entries", tags=["a", "b", "c", "d"])
    bad_event("tag-too-long", tags=["x" * 21])
    bad_event("startdate-is-not-yyyy-mm-dd", startDate="3 March 2030")
    bad_event("confirmed-needs-dates", startDate=None, endDate=None)
    bad_event("enddate-before-startdate", endDate="2030-03-02")
    bad_event("event-longer-than-10-days", endDate="2030-03-20")
    bad_event("tba-dates-must-be-null", dateStatus="tba")
    bad_event("datestatus-must-be", dateStatus="maybe")
    put("events-invalid", "startdate-year-2031", {**EVENT, "slug": "startdate-year-2031"})
    bad_event("verifiedat-is-in-the-future", verifiedAt="2099-01-01")
    bad_event("visitors-must-be", visitors=1200)
    bad_event("figure-source-is-an-aggregator", visitors={**EVENT["visitors"], "sourceUrl": "https://10times.com/x"})
    bad_event("lastedition-must-be", lastEdition="2029")
    bad_event("officialurl-missing", officialUrl="")
    bad_event("officialurl-is-an-aggregator", officialUrl="https://www.eventbrite.sg/e/1", sources=[s, {**s, "url": "https://example.org/x"}])
    bad_event("sources-1-5-entries", sources=[])
    bad_event("each-source-needs", sources=[{"name": "Sample", "url": "https://example.org/summit"}])
    bad_event("aggregator-source-not-allowed", sources=[s, {**s, "url": "https://www.linkedin.com/x"}])
    bad_event("official-site-must-be-a-source", sources=[{**s, "url": "https://example.com/"}])
    bad_event("summaryhtml-is-empty", summaryHtml="")
    bad_event("seotitle-too-long", seoTitle="x" * 61)
    bad_event("seodescription-too-long", seoDescription="x" * 156)
    bad_event("faqhtml-needs-2-4-questions", faqHtml="<h3>One?</h3><p>Yes.</p>")
    bad_event("disallowed-html", summaryHtml="<h2>Heading</h2>")
    bad_event("leftover-working-text", summaryHtml="<p>TODO</p>")
    bad_event("do-not-mention-vriacademy", summaryHtml="<p>Like VRIAcademy.</p>")


if __name__ == "__main__":
    for d in ("valid", "invalid", "events-valid", "events-invalid"):
        shutil.rmtree(T / d, ignore_errors=True)
    articles()
    events()
    print("fixtures written")
