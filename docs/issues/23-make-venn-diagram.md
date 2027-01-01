---
title: Make a tool that draws a Venn diagram to scale
labels: Medium, area: made here, wanted
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/25706) and never got an answer: "Library to generate a scaled, 4-set Venn diagram"

## What to do

Let people type the size of two or three groups and their overlaps, and draw circles whose areas match. Say so when the numbers cannot be drawn exactly. Four groups are a bonus.

Build it as one HTML file in `public/made/venn-diagram/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] The areas match the numbers, checked with two examples in the pull request.
- [ ] The picture can be saved as SVG and PNG.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/venn-diagram.json` describes it, and `npm run check` passes.
