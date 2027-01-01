---
title: Warn us when a listed tool is abandoned
labels: Medium, area: automation
---

Projects get archived, renamed or deleted. We should notice before our visitors do.

## What to do

Write a script that asks GitHub about every `repo` in `tools/`, and a weekly workflow that opens one issue with the ones that are archived, renamed, gone or not updated for two years. It updates the same issue the next week.

## Where

- A new file in `scripts/` and in `.github/workflows/`

## Done when

- [ ] A test with made-up answers from GitHub for each case.
- [ ] The workflow only has permission to read files and write issues.
