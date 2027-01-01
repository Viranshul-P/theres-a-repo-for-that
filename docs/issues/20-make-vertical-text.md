---
title: Make a text editor that writes from top to bottom
labels: Easy, area: made here, wanted, good first issue
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/1794) and never got an answer: "Plain text editor that supports vertical text (for Chinese, Japanese, etc)"

## What to do

Let people type vertical text, change the size and save it as a text file. CSS can do most of it: look up `writing-mode: vertical-rl`.

Build it as one HTML file in `public/made/vertical-text/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] Typing, selecting and moving the cursor work in vertical text.
- [ ] A text file can be opened and saved.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/vertical-text.json` describes it, and `npm run check` passes.
