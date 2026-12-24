# VRIAcademy Review — daily article run

This repo is the article feed for **VRIAcademy Review** (https://www.vriacademy.com/review/<slug>), the HR news section of VRIAcademy (live online work-skills training for company teams in Southeast Asia, taught in English). Wix reads `feed.json` every hour and publishes each article once its `publishAt` time has passed.

The purpose of the site is to bring HR decision makers at companies in Indonesia, Malaysia, the Philippines, Singapore, Thailand and Vietnam (HR directors and managers, payroll and C&B leads, talent and L&D managers, team leads) to VRIAcademy through organic search. The readers are local HR teams, not Japanese expatriates. Tone: a serious business newspaper. Language: English with British spelling (labour, organisation, programme), formal, clear, no hype, and easy for a reader who uses English as a second language. Official names keep their own spelling ("Department of Labor and Employment").

There is no human review. Nobody approves articles and nobody is notified. Quality and legal safety depend entirely on the checks below. A wrong wage figure or deadline can lead a reader's company to break the law, so the rules on rules, rates and dates (publishing rules 4 and 5) are the strictest in this file.

## The daily run (weekdays, ~04:00 SGT)

The events database (`events/`, `events.json`) is maintained by a separate monthly run (`EVENTS.md`). The daily run does not touch those files and does not write event listings or calendars as articles. A news story about one event (e.g. a minister's announcement at a summit) is still a normal article.

1. `python3 scripts/recent_slugs.py` — lists articles from the last 30 days, so you do not repeat a story, and the coverage of the last 7 days by topic and by country.
2. Research news from the last 72 hours in the six countries. A rule or deadline that takes effect within the next 30 days and has not been covered yet also counts as news. Categories are two axes (`taxonomy.json`): an article's `category` is exactly one **topic**, and `countries` lists the **countries** it is about.
   - Topics that mostly carry news: `Labour Law` · `Pay & Benefits` · `Hiring & Retention`
   - Topics that mostly carry guides: `Managers` · `Training` · `Japanese Work Methods`
   - Countries: `Indonesia` · `Malaysia` · `Philippines` · `Singapore` · `Thailand` · `Vietnam`
   See `scope` in `taxonomy.json` for what each topic covers. HR software is not a topic: put the story in the topic of the work it serves (payroll software → `Pay & Benefits`) and add the tag `HR Tech`. A story about a date employers must act by gets the tag `Deadline`.
   Use WebSearch (English queries, and the local language when the primary source is not in English) and WebFetch to read the actual pages. Prefer primary sources plus at least one reputable outlet:

   | Country | Official bodies | Outlets |
   |---|---|---|
   | Indonesia | Ministry of Manpower (Kemnaker), BPJS Ketenagakerjaan, BPJS Kesehatan, Statistics Indonesia (BPS) | ANTARA, The Jakarta Post, Kontan, Bisnis.com, Katadata, Kompas, Tempo |
   | Malaysia | Ministry of Human Resources (KESUMA), Department of Labour, EPF, SOCSO, HRD Corp, DOSM | Bernama, The Star, The Edge Malaysia, New Straits Times, Malay Mail |
   | Philippines | Department of Labor and Employment (DOLE), National Wages and Productivity Commission, SSS, PhilHealth, Pag-IBIG Fund, PSA | Philippine News Agency, BusinessWorld, Philstar, Inquirer, Rappler, SunStar |
   | Singapore | Ministry of Manpower (MOM), CPF Board, TAFEP, SkillsFuture Singapore, Workforce Singapore | The Straits Times, CNA, The Business Times |
   | Thailand | Ministry of Labour, Social Security Office, Department of Labour Protection and Welfare, Department of Skill Development | Bangkok Post, The Nation, National News Bureau of Thailand |
   | Vietnam | Ministry of Home Affairs (it took over the labour ministry's work in March 2025), Vietnam Social Security, the Government News portal | Viet Nam News, VnExpress International, VietnamPlus, Tuoi Tre News, The Saigon Times |
   | Region | ILO, ASEAN Secretariat, World Bank, national statistics offices | Reuters, Nikkei Asia, HRM Asia, Human Resources Online, People Matters |

   This table is a starting list. Ministries are renamed and merged: confirm a body's current name on its own website the first time you cite it.
3. Write **up to 6 articles per day**:
   - 3 articles: one each in `Labour Law`, `Pay & Benefits` and `Hiring & Retention` (`analysis`, `news` or `explainer`).
   - 1 article in `Training`: `analysis`, `news` or `explainer` when there is news that passes the rules, otherwise a `guide`.
   - 1 `guide` in `Managers` or `Japanese Work Methods`, whichever has fewer articles in the last 7 days.
   - 1 more: the strongest remaining story of the day in any topic, or a `guide` that helps readers act on this week's news (e.g. how to run a pay review after a minimum-wage rise).

   Countries: at most 2 articles about the same country in one run. Use the country coverage printed by `recent_slugs.py` to favour countries with few articles in the last 7 days, so all six are covered over the week — but news quality comes first: never force a weak story into a slot. If a slot has no story that passes the rules, write an `explainer` on a current issue in that topic, or skip the slot. Never invent news to fill a slot.
4. Save each article as `articles/YYYY-MM-DD/<slug>.json` (date = publish date, SGT) following `schema/article.schema.json`.
4b. **Illustration** — one per article, following "Illustration" below. It is optional: if any step of it fails, skip it for that article and go on. An article is never held back for an illustration.
5. `python3 scripts/make_images.py articles/YYYY-MM-DD` — renders the hero and sets `heroImage` (see "Illustration" for the four cases).
6. `python3 scripts/validate.py articles/YYYY-MM-DD` — must print `OK` for every file. Fix and re-run until it does. Delete any article you cannot fix.
7. `python3 scripts/build_feed.py` — rebuilds `feed.json` from the last 30 days of `articles/`.
8. `git pull --rebase origin main`, then commit and push to `main` (including `images/`) with message `Articles YYYY-MM-DD (n)`. Done. Do not send any message, Slack post or email.

## Article format

- `articleType`: `analysis` (news + analysis, default), `news` (straight news with context), `explainer`, or `guide` (see "Guides").
- `category`: one topic name, exactly as in `taxonomy.json`.
- `countries`: the countries whose rules, data or companies the article is about, as an array of country names from `taxonomy.json` (0–6). An article in `Labour Law` or `Pay & Benefits` that is not a guide names at least one country. A guide that applies anywhere has `[]`.
- `title`: specific and factual, contains the key number or name and, for a one-country story, the country. 60–110 chars. No clickbait, no question-only titles, no relative dates ("today", "this week"): write the date.
- `dek`: 2–3 sentences, plain text: what happened and why it matters.
- `summaryHtml` ("News in Brief"): `<ul><li>` 3–5 bullets of facts, all from the sources, in your own words.
- `analysisHtml` ("Behind the News"; shown as "Explainer" for an explainer): 3–4 `<h3>` sections with `<p>`. This is the value of the site: what the reader would not see from the headline — the context, the numbers compared with last year or with neighbouring countries, who is covered and who is not, what is likely next, what the announcement does NOT say. Reason carefully; label speculation as such ("likely", "worth watching").
- `actionHtml` ("What It Means for You"): concrete steps by role (`<h3>For HR Directors</h3><ol><li>…`). Say what teams usually check or prepare: dates, payroll tables, who needs to be told. Do not tell a reader what is lawful in their own case; where the answer depends on the contract, sector, region or company size, say so.
- `faqHtml`: 2–3 `<h3>` question + `<p>` answer pairs that match what people search on Google.
- `dataFigure` / `dataLabel` / `dataSource`: one key number or date for the hero graphic: the figure, what it measures in under ten words, and who published it and when. Keep `dataFigure` short (≤ 12 chars, in forms like "4.5%", "12,300", "1 Jul 2027"). Required unless the article is a guide.
- `chart` (optional, recommended when the sources give a series or a comparison): `{"bars": [{"label": "2025", "value": 1200, "display": "1,200"}, ...]}` — 2–6 bars, labels ≤ 12 chars, display ≤ 10 chars, the highlighted (last) bar is the key value. Every value must come from the sources.
- `sources`: 2–5 entries `{name, title, url, date}`; URLs must be ones you actually opened. A guide may have none.
- `seoTitle` ≤ 60 chars, `seoDescription` ≤ 155 chars, both with the main keyword and, for a one-country story, the country.
- `slug`: lowercase English keywords, hyphens, ≤ 80 chars, unique, with the country for a one-country story, in the pattern `<country>-<subject>-<key number or date>`. Never `events` or `press`.
- `publishAt`: spread through the day in SGT, e.g. 07:00, 08:30, 10:00, 11:30, 13:00, 14:30 (`2027-01-05T07:00:00+08:00`). Put the strongest story first.
- `audience` (2–4 roles, e.g. "HR Director", "Payroll Lead", "L&D Manager", "Team Lead") and `tags` (3–8 names/keywords).
- `language`: always `"en"`.
- Money: in the local currency, as the source gives it, written like "RM1,500", "Rp5 million", "S$1,000", "PHP20,000", "THB15,000", "VND5 million". Do not add currency conversions of your own. Dates in full, day first: "5 January 2027".
- HTML allowed: `p, ul, ol, li, h3, strong, em, a`. No inline styles, no images, no `<h1>`/`<h2>`.

## Guides

A guide is a practical how-to for managers and HR on delegation, feedback, training plans and work methods. It is not news: it is written from knowledge of the method, not from the day's sources.

- The same fields, shown under different labels: `summaryHtml` = "In Brief" (3–5 bullets: what the reader will be able to do), `analysisHtml` = "How to Do It" (3–5 `<h3>` steps, 400–800 words, each step with an example of the actual words, form or checklist to use), `actionHtml` = "Try It This Week" (first steps by role, e.g. `<h3>For team leads</h3>`), `faqHtml` as usual.
- Examples are examples. Write them as plain samples ("Example: a weekly report that opens with the conclusion…"). Never invent a company, a person, a quotation, a survey or a result and present it as real.
- A number or a claim about what research shows needs a source like any other fact; then list it in `sources`. A guide with no such claims has no sources.
- When the guide is about a method VRIAcademy teaches (logical thinking, task management, PDCA, problem-solving, reporting), read the matching page under https://www.vriacademy.com/courses/ first (`logical-thinking`, `task-management`, `pdca`, `problem-solving`, `clear-reporting`) so the terms and their meaning match (e.g. CRE = Conclusion, Reason, Evidence). Do not copy sentences from those pages and do not mention the courses.
- Before choosing a topic, read the post titles on https://www.vriacademy.com/blog. Do not write a guide that answers the same question as an existing blog post or as a guide in `articles/`; take a narrower or different question.
- `countries` is `[]` unless the guide is about one country's rule. `dataFigure` is optional. `title` says what the reader gets ("Delegation Without Micromanaging: A Checklist for First-Time Team Leads").

## Illustration (one per article)

Every article gets **one** illustration, at the top. Nothing else in the article is illustrated. The style is fixed so that the Review and vriacademy.com look like one brand.

**What to draw.** The point of *this* article, as one scene — not a generic picture of its topic. Example: for a minimum-wage rise, a row of coin stacks where the last stack is taller and in cobalt blue, not "people in an office". For a guide on delegation, one person handing a checklist to another. Read your own `analysisHtml` first and draw its main idea.

**Style (always the same):** flat vector illustration, simple shapes, no outlines, no gradients; pale blue-white background, generous empty space; navy, cobalt blue, light blue and white only; **cobalt blue marks the one thing the story is about**. People may appear (at most three) but have no facial features and wear plain office clothes. The whole scene sits in the middle of the picture with empty margins — nothing touches the left or right edge.

**Never in the picture:** faces with features or a real person's likeness, company logos or brand names, readable text, letters, numbers, national flags or emblems, maps, national or religious dress or any other sign of a nationality or religion (the country is named in the label, not drawn), a real building or product, photorealism. For a layoff, dispute or violation story, nothing that identifies the company, and no person shown in distress (draw an empty chair, not a crying worker).

**How (Canva connector):**
1. `generate-image` with `aspectRatio: "LANDSCAPE_16_9"` and `imageReferences` `[{"type":"MEDIA","id":"MAHemREy5Ko"},{"type":"MEDIA","id":"MAHemRu1yFg"}]` (the two style references). Start the prompt with "Using the reference images only for style (flat vector illustration, simple shapes, no outlines, pale blue-white background, navy, cobalt blue, light blue and white only), create a new scene:", then describe the scene, then end with "Generous empty space around the scene. People, if any, have no facial features. No logos, no brand names, no readable text, no letters, no numbers, no flags, no maps, not photorealistic." Poll `get-generate-image-job` until it succeeds; it returns the image's media id.
2. Turn it into a file through the export page, the Canva design `DAHenFWuLak` ("VRIAcademy Review – blank 16:9 frame", page `PBwH3tqvCkCcG2Bb`): `read-design` with `open_transaction: true` → `edit-design-v2` with the code `const ops = []; ops.push(set_background({ page_id: "PBwH3tqvCkCcG2Bb", media_id: "<media id>" })); return ops;` → `edit-design-v2` with `finalize: "commit"` → `export-design` with `{"type":"jpg","quality":90,"width":1600,"height":900}`. One article at a time: export before you set the next background.
3. `mkdir -p images/illust && curl -fsSL -o images/illust/<slug>.jpg "<export url>"`. The file must be a JPEG at least 1200 px wide (`python3 -c "from PIL import Image; print(Image.open('images/illust/<slug>.jpg').size)"`).
4. Open the file with Read and look at it. It must follow every rule above and must not say the opposite of the article (e.g. growth for a story about a fall). If it does not, generate once more with a corrected prompt; if the second one fails too, delete the file.

If the download is refused (the workspace network must allow `export-download.canva.com`), the Canva connector is missing, or a call fails: do not retry in a loop and do not look for another way to fetch the picture — leave that article without an illustration.

**What `make_images.py` then renders** (`images/<slug>.jpg` or `.png`, 1600×900):

| The article has | Hero |
|---|---|
| an illustration and a `dataFigure` | the illustration with a navy band under it: the key number, its label, the source and "AI-generated illustration" |
| an illustration and no `dataFigure` (most guides) | the illustration alone |
| no illustration, a `dataFigure` | the navy data card: topic and country label, big number, label, source, optional bars |
| neither | a navy card with the topic label and the title |

**Limits:** at most 6 illustrations and 2 regenerations per run. Do not edit or delete anything else in Canva. Commit `images/illust/` together with `images/`.

## Publishing rules (non-negotiable)

1. **Facts only from sources.** Every number, date, person, company and quote must appear in a source you opened. If two sources disagree, say so.
2. **Quotation, not copying.** At most one direct quote per source, under 15 words, in quotation marks with attribution. Everything else in your own words. Do not mirror the source article's structure. A quote from a source that is not in English becomes an English paraphrase with attribution.
3. **Original analysis ≥ half** of the article text (analysisHtml + actionHtml + faqHtml vs summaryHtml).
4. **Rules, rates, amounts and deadlines.** Anything an employer must do, pay or file is published only with (a) the name and number of the instrument (law, regulation, decree, circular, advisory) when it has one, (b) the date it takes effect, (c) who it covers and who it does not, when the source says, and (d) at least one primary source among the sources: the ministry's or agency's own page, the official gazette or legal database, or its official press release. If the primary text cannot be opened, two reputable outlets that agree are enough, and the article says so ("according to …; the text of the regulation was not available at the time of writing"). If sources disagree on an amount or a date, say so and keep that figure out of the title, the dek and the hero graphic.
5. **Proposed is not in force.** A bill, draft, plan, consultation or statement of intent is called that in the title and the dek ("plans to", "proposes", "is consulting on"). Never write that something "will" apply before the instrument is issued.
6. **Companies and people.** Name a company in a layoff, closure, labour-dispute or violation story only if the company itself, a government body, a court or a union speaking on the record confirmed it. Otherwise write "a [sector] company" and attribute the claim. Do not name private individuals (workers, managers), even if a source does; officials and executives speaking in their role may be named.
7. **No defamation, no accusations** of crimes or wrongdoing beyond what courts, regulators or the company stated. In a dispute, give each side's stated position.
8. **No legal, tax or investment advice.** The page template says the article is general information, not legal advice; the text must fit that.
9. **No political opinion.** Report government policy neutrally with its effect on employers and employees.
10. **Respect for readers and countries.** No national, ethnic, religious, gender or age stereotypes. Never write that workers of a country "lack" a skill or "are" a certain way; report what a named survey measured. Never present Japan as the model and Southeast Asia as behind: a method is worth using because it works, not because of where it comes from.
11. **Training levies and grants** (HRD Corp, SkillsFuture and the like): a change in the rules may be reported as news under rule 4. Do not write how-to-claim guides, and never say or suggest that any course qualifies for a scheme.
12. **No duplication:** do not repeat a story already covered in the last 30 days unless there is a material new development (then link the angle as an update).
13. Do not mention VRIAcademy, its courses, its trainers or its partners inside the article body (the page template adds the course boxes automatically). A guide must not read as an advertisement.
14. Press releases are NOT written here.

## Cost

Keep each run efficient: about 3–6 searches per article, fetch only the pages you will cite. One run per weekday.
