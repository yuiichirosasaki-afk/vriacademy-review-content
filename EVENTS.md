# VRIAcademy Review — HR events database (monthly run)

This file is the instruction for the **monthly events run**. The daily article run (CLAUDE.md) does not touch `events/` or `events.json`.

## What this is

A database of **HR and people-development conferences in Southeast Asia**, one page per edition (https://www.vriacademy.com/review/events/<slug>), shown together as the Asia HR Events Calendar (https://www.vriacademy.com/review/events). Wix reads `events.json` every hour and upserts each entry into the `ReviewEvents` collection.

Why it exists: people who search "HR conference Singapore 2027" or an event's name with "dates" are the HR directors and L&D managers VRIAcademy wants to reach. The page template adds the course box; the entry itself stays neutral and factual.

There is no human review. Nobody approves entries and nobody is notified. A wrong date on an event page sends people to the wrong place on the wrong day, so the rules below are stricter than for articles.

## Scope

- **Countries:** Indonesia, Malaysia, the Philippines, Singapore, Thailand and Vietnam. Any city. Events elsewhere are out of scope.
- **What:** conferences, summits and exhibitions for HR, talent, payroll, learning and development, and HR technology professionals, held in person.
- Out of scope: webinars and online-only events, job and career fairs for job seekers, training courses and certification classes run by other providers, a vendor's conference for users of its own product, academic conferences, award ceremonies with no conference, events of under ~200 attendees.
- VRIAcademy's own cohorts are included (`isOwnEvent: true`, `type: "live-training"`, `country` and `city`: `"Online"`, `venue`: `null`, `organizer`: `"VRIAcademy"`, `admission`: `"paid"`, `officialUrl`: https://www.vriacademy.com/pricing), using only the facts on that page. They are the only online entries and the only `live-training` entries.

## The monthly run (1st of the month)

1. `git pull origin main`, then `python3 scripts/validate_events.py` to see the current state.
2. **Re-verify** every entry that is not past (at most 40 per run, most urgent first):
   - entries whose event starts within the next 90 days,
   - entries with `dateStatus: "tba"` (the organiser may have announced dates),
   - then the rest, oldest `verifiedAt` first.
   Open the `officialUrl` (and the organiser's press release if needed). Update dates, venue and figures if they changed, set `verifiedAt` to today (SGT). If the event was cancelled or postponed without new dates, set `dateStatus: "cancelled"` or `"tba"` and say so in the summary.
3. **Add new entries** (at most 10 per run). Start with the leads in `events/candidates.tsv` (rows with `status` = `todo`); when they are done, search for more ("HR conference Singapore 2027", "HR summit Jakarta 2027", "HR tech conference Kuala Lumpur 2027", "L&D conference Bangkok 2027", "HR conference Manila 2027", "HR conference Ho Chi Minh City 2027", and the event calendars of HR trade publishers and of the main convention centres). After working a lead, set its `status` to `done` or `out-of-scope` (with a short reason in `note`).
4. Save each entry as `events/<slug>.json` following `schema/event.schema.json` (format below).
5. `python3 scripts/validate_events.py` — every file must print `OK`. Fix and re-run; delete an entry you cannot fix.
6. `python3 scripts/build_events_feed.py` — rebuilds `events.json`.
7. `git pull --rebase origin main`, then commit and push to `main` with the message `Events YYYY-MM-DD (+n new, m updated)`. If nothing changed, push nothing. Do not send any message, Slack post or email.

## Entry format

One file per **edition** (year). When the next year's edition is announced, create a new file with a new slug and the same `seriesId`; never overwrite a past edition (past pages stay online as the archive).

- `slug`: lowercase English, hyphens, ends with the year, in the pattern `<event-name>-<year>`. ≤ 80 chars, unique. A VRIAcademy cohort: `vriacademy-cohort-1-2027`.
- `seriesId`: the same across years: the slug without the year. All VRIAcademy cohorts: `vriacademy-cohorts`.
- `name`: the official name as the organiser writes it, with the year. A VRIAcademy cohort: "VRIAcademy 2027 · Cohort 1".
- `isOwnEvent`: `true` only for VRIAcademy cohorts.
- `type`: `"conference"`, or `"live-training"` (VRIAcademy cohorts only).
- `country`: one of the six country names in `taxonomy.json`, or `"Online"` (VRIAcademy cohorts only). `city`, `venue` (official venue name, or `null` if not announced), `organizer` (company as on the official site).
- `startDate`, `endDate`: `YYYY-MM-DD`, or `null`. For a cohort: the first and the last session.
- `dateStatus`:
  - `"confirmed"` — **only** when the organiser's own website, its press release or the venue's official calendar states the dates of this edition. Both dates required.
  - `"tba"` — not announced, or only listed on aggregator sites. Dates must be `null`; the page shows the last edition instead.
  - `"cancelled"` — the organiser said so.
- `tags`: 1–3 short keywords for the chips on the row, each ≤ 20 chars (e.g. "HR technology", "HR leadership", "Payroll", "Work skills").
- `relevance`: `"A"` (for HR teams in general, across industries) or `"B"` (one specialism or one industry). Used only for sort order; never shown.
- `exhibitors`, `visitors`: `{"value": 1200, "edition": "2026", "sourceUrl": "…"}` as stated by the organiser for a past edition, or `null`. Never estimate.
- `admission`: `"free"`, `"paid"`, `"mixed"` (free expo, paid conference) or `"unknown"`.
- `lastEdition`: `{"startDate", "endDate", "venue"}` of the most recent past edition, or `null`.
- `officialUrl`: the organiser's page for this event.
- `sources`: 1–5 entries `{name, title, url, date}` — pages you actually opened that state the facts in the entry. The official page must be one of them.
- `verifiedAt`: today's date (SGT) when you last opened the sources.
- `summaryHtml`: 2–3 `<p>` (80–180 words): what the event is, who speaks or exhibits and who attends, which topics it covers, what is new in this edition if the organiser says so. Your own words.
- `faqHtml`: 2–4 `<h3>` question + `<p>` answer pairs that people search for: when and where, whether it is free, how to register, how it differs from a similar event (only facts).
- `seoTitle` ≤ 60 chars, in the pattern "<Event name>: Dates, Venue and Agenda"; `seoDescription` ≤ 155 chars.
- HTML allowed: `p, ul, ol, li, h3, strong, em, a`.

## Rules (non-negotiable)

1. **Dates, venue, organiser, figures: only from the organiser's own pages, its press releases, or the venue's official calendar.** Aggregator and directory sites (10times, eventseye, tradefairdates, clocate, eventbrite, conference-alert sites and similar) and LinkedIn posts are **leads only**: never a source, never enough for `"confirmed"`. `validate_events.py` rejects them.
2. **No copying.** Describe the event in your own words; do not reuse the organiser's marketing copy or structure. At most one short quote (under 15 words) per entry, attributed.
3. **No superlatives of your own.** "The largest …" only as the organiser's claim ("according to the organiser").
4. **No ranking or recommendation between events**, and no criticism of any event or organiser. Comparisons in the FAQ only on facts (dates, topics, audience).
5. **Do not mention VRIAcademy** in the text of other events (the page template adds the course box). In a cohort's own entry, use only facts from vriacademy.com.
6. Fees: say free/paid only if the official page says so; do not quote ticket prices (they change). For a VRIAcademy cohort, do not quote prices either; the page links to the pricing page.
7. If two official sources disagree, use the most recent one and say so in the summary.

## Cost

About 2–4 page fetches per entry. At most 40 re-checks and 10 new entries per run. One run per month.
