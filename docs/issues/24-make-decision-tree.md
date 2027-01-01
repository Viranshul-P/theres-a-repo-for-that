---
title: Make a tool that draws a decision tree
labels: Medium, area: made here, wanted
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/72523) and never got an answer: "Is there any tool for making decision trees and then converting theme into JSON/XML format?"

## What to do

Let people write questions and the answers that lead to the next question, and show the tree as a drawing. Let them save it as a JSON file and open it again.

Build it as one HTML file in `public/made/decision-tree/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] A tree with 20 questions stays readable.
- [ ] Opening a saved file gives exactly the same tree, and a broken file gets a clear message.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/decision-tree.json` describes it, and `npm run check` passes.
