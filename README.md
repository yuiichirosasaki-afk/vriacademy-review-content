# VRIAcademy Review — content

Articles and HR events for **VRIAcademy Review**, the HR news section of [vriacademy.com](https://www.vriacademy.com). The repository holds the content, the checks, and the code of the Wix pages.

## How it works

1. A run writes one JSON file per article in `articles/YYYY-MM-DD/`, following `CLAUDE.md`. A monthly run keeps `events/` up to date, following `EVENTS.md`.
2. The scripts draw the hero images, check every file and build `feed.json` and `events.json`.
3. After a push to `main`, Wix reads both files every hour. An article appears once its `publishAt` time has passed.

There is no human review, so the checks in `scripts/` and the publishing rules in `CLAUDE.md` decide what goes out.

## Files

| Path | What it is |
|---|---|
| `CLAUDE.md`, `EVENTS.md` | Rules for the weekday run and the monthly run |
| `taxonomy.json` | The six topics and six countries |
| `house.json` | Texts, links and dates of the VRIAcademy course boxes |
| `articles/`, `events/` | The content. `events/candidates.tsv` lists events still to be checked |
| `images/` | Hero images. `images/illust/` holds the illustrations, `images/house/` the course pictures |
| `feed.json`, `events.json` | Built files that Wix reads. Do not edit |
| `schema/` | Field definitions |
| `scripts/` | Checks, image rendering and build scripts |
| `velo/` | Code for the Wix site; see `velo/pages/README.md` |
| `preview/` | Local preview of the pages |
| `tests/` | Sample files and tests |
| `ops/` | Build log, and the procedure for indexing requests |

## Commands

Python 3 with Pillow is needed; Node is needed only for the Velo check.

```bash
python3 scripts/recent_slugs.py                    # what was covered lately
python3 scripts/make_images.py articles/2026-12-24 # draw the hero images
python3 scripts/validate.py articles/2026-12-24    # must print OK for every file
python3 scripts/build_feed.py                      # feed.json
python3 scripts/validate_events.py                 # must print OK for every file
python3 scripts/build_events_feed.py               # events.json
python3 scripts/build_config.py                    # velo/public/reviewConfig.js, after a change in taxonomy.json or house.json
python3 tests/run_tests.py                         # tests of the validators
node tests/check_velo.mjs                          # tests of the Velo code
```

To see the pages: `python3 -m http.server 8787` in this folder, then open `http://localhost:8787/preview/`.

## Course dates

The ads read the next cohort from `house.json`. When all listed cohorts are over, they show no date. Add new cohorts there, run `build_config.py` and replace `reviewConfig.js` in Wix.
