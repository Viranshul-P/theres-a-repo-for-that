---
title: Show when a tool was last updated
labels: Easy, area: site, good first issue
---

A tool nobody has touched for a year may stop working. The data has the month of the last change, but the site does not show it.

## What to do

Show it in the results, in words such as "Updated in December 2026". Make it stand out when it is more than a year ago.

## Where

- `updated` in `data/github.json`, `Tool` in `src/tools.ts`, and `src/ToolRow.tsx`

## Done when

- [ ] Both kinds of results show it.
- [ ] A test covers the "more than a year" case.
