---
title: Fix 5 real questions the search gets wrong
labels: Medium, area: search
---

`npm run score` runs real questions that people asked, and lists the ones where the right tool is not in the first ten.

## What to do

1. Pick five that fail for a reason that will come back, such as a missing word in `data/same-meaning.json`.
2. Fix the cause, never the single question. Changes that only help one question will not be merged.

## Where

- `data/same-meaning.json` and `src/search.ts`

## Done when

- [ ] The pull request shows the score before and after. Neither group may get worse.
- [ ] It explains the cause of each of the five.
