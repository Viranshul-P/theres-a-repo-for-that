---
title: Test the site in a real browser
labels: Medium, area: automation
---

Our tests check the data and the logic, but nobody clicks on anything.

## What to do

Add Playwright. Test a search with a result, one without, opening a tool page, filling in "Add a tool", and that `collect-emails` finds addresses inside its frame.

## Where

- A new `e2e/` folder, `package.json`, `.github/workflows/ci.yml`

## Done when

- [ ] It runs on every pull request in under 5 minutes.
- [ ] One test proves that a tool made here cannot reach the internet.
