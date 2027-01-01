---
title: Make a tool that finds the same passages in several files
labels: Medium, area: made here, wanted
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/39903) and never got an answer: "Find similar fragments in several text files"

## What to do

Open several text files and show the passages that appear in more than one, next to each other.

Build it as one HTML file in `public/made/similar-text/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] Different spacing and line breaks do not hide a match.
- [ ] It stays usable with 20 files of 100 pages.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/similar-text.json` describes it, and `npm run check` passes.
