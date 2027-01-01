---
title: Explain failed checks to people who do not code
labels: Hard, area: automation
---

Someone who adds a tool in the browser sees only a red cross when a field is wrong. Finding the reason means reading a log.

## What to do

Our test already says what is wrong in plain words. Get those words into a comment on the pull request, and update the comment when it is fixed. **Comment your plan first.** The check runs code from strangers, so the step that writes the comment must never run or trust it.

## Where

- `.github/workflows/`, `test/tools.test.ts`

## Done when

- [ ] The step with permission to write does not check out the pull request, and its input is limited in size and shown as plain text.
- [ ] One comment per pull request, also after many changes.
