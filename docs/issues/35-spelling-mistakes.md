---
title: Find tools despite spelling mistakes
labels: Medium, area: search
---

"Find dublicate photos" finds too little.

## What to do

Accept small mistakes in longer words. MiniSearch has a `fuzzy` option. Exact words must still win.

## Where

- `src/search.ts`

## Done when

- [ ] Tests with five common mistakes.
- [ ] `npm run score` does not get worse, and a search stays under 50 ms.
