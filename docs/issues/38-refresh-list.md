---
title: Refresh the list from GitHub every month
labels: Hard, area: automation
---

`npm run collect` runs by hand on a maintainer's computer, so the list gets old.

## What to do

Plan a workflow that runs it and opens a pull request when the list changed. **Comment your plan first.** Think about the size of the history, GitHub's limits, and a run that returns far fewer tools than before.

## Where

- `scripts/collect.mjs`, `.github/workflows/`

## Done when

- [ ] A run that loses more than a tenth of the tools fails and changes nothing.
- [ ] It needs no secret besides the token GitHub gives every workflow.
