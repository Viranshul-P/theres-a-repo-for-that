---
title: Search by meaning, not only by words
labels: Hard, area: search
---

"My laptop is out of room" has no word in common with "find the biggest folders". Word lists only go so far.

## What to do

Find a way to compare meaning in the browser. A small table of word vectors may be enough. **Comment your plan first**, with the size of the download and a measured score.

## Where

- `src/search.ts`, `src/useFinder.ts`

## Done when

- [ ] Clearly better on the second group of `npm run score`, which you did not use for tuning.
- [ ] At most 3 MB extra to download, and the site works before it has loaded.
