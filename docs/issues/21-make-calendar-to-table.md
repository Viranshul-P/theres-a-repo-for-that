---
title: Make a tool that turns a calendar file into a table
labels: Medium, area: made here, wanted
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/23557) and never got an answer: "Software to parse an .ics calendar file"

## What to do

Every calendar app can export an `.ics` file, but it is hard to read. Open one and show its events as a table, with a button to save it as a CSV file for a spreadsheet.

Build it as one HTML file in `public/made/calendar-to-table/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] Long lines, all-day events, time zones and commas in titles come out right.
- [ ] Repeating events are at least shown with their rule, never silently dropped.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/calendar-to-table.json` describes it, and `npm run check` passes.
