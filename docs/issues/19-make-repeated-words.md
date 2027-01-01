---
title: Make a tool that finds repeated words in a text
labels: Easy, area: made here, wanted, good first issue
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/11423) and never got an answer: "Program to search for word repetitions in text documents"

## What to do

People who write want to see words they use too often, or twice close together. Let them paste a text, then list repeated words with how often each one appears, and mark words that come back within a few sentences.

Build it as one HTML file in `public/made/repeated-words/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] Common words such as "the" can be left out.
- [ ] It works for text that is not English.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/repeated-words.json` describes it, and `npm run check` passes.
