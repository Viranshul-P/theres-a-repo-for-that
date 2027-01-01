---
title: Teach the search 10 more groups of words
labels: Easy, area: search, good first issue
---

The search knows that "photo", "picture" and "image" mean the same. It does not know many other words people use.

## What to do

1. Search the site for ten things in words that a tool would not use, and note where it fails.
2. Add groups of words with the same meaning. A phrase works too: it is read as the first word of its group.

## Where

- `data/same-meaning.json`

## Done when

- [ ] The pull request shows each search before and after.
- [ ] `npm run score` does not get worse in either group.
