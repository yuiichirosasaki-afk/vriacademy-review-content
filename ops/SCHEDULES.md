# Scheduled runs

None is set up yet. Yuiichiro asked on 24 December 2026 for an indexing request for every new article; the daily task for it still has to be created on Yuiichiro's Mac. For the other two, Yuiichiro decides who sets them up and when. Each run works in a clone of this repository.

| Run | When | Prompt |
|---|---|---|
| Articles | Monday to Friday, about 04:00 SGT | Read CLAUDE.md and do the daily run. |
| Events | The 1st of each month | Read EVENTS.md and do the monthly run. |
| Index requests | Every day, about 15:30 SGT, after the last article of the day | Read ops/INDEXING.md and do the run. |

The articles run and the events run need push access to this repository. The articles run also needs the Canva connector and a network setting that allows `export-download.canva.com`; without them the articles are published with the navy card instead of an illustration.

The index run needs a computer that is on, with Chrome signed in to Search Console, so it cannot run in the cloud.
