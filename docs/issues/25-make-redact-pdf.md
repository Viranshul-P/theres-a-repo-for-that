---
title: Make a tool that blacks out text in a PDF for good
labels: Hard, area: made here, wanted
---

Someone [asked for this](https://softwarerecs.stackexchange.com/q/84152) and never got an answer: "Simple open source PDF-editor for redacting"

## What to do

Many people draw a black box over private text, but the text is still in the file. This tool must really remove it. One way is to turn each page into a picture first. Our safety line blocks outside libraries, so your plan must say how the PDF gets read inside one file. **Comment your plan first.**

Build it as one HTML file in `public/made/redact-pdf/`, as [CONTRIBUTING.md](../blob/main/CONTRIBUTING.md#with-code) shows. Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same.

## Done when

- [ ] Copying text from the result, or opening it in another program, never shows what was hidden.
- [ ] The page warns people to check the result.
- [ ] It works with a keyboard and on a phone.
- [ ] `tools/redact-pdf.json` describes it, and `npm run check` passes.
