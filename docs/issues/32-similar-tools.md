---
title: Show similar tools on a tool page
labels: Medium, area: site
---

If a tool does not fit, people have to go back and search again.

## What to do

Show up to four other write-ups that solve similar problems. Work them out from `solves` and `runsOn`, not by hand.

## Where

- `src/pages/ToolPage.tsx`, with the logic in its own file
- The page is built ahead of time, so do not load `data/github.json` for it

## Done when

- [ ] LosslessCut shows HandBrake. A tool with nothing similar shows no empty section.
- [ ] Tests for the logic.
