---
title: Remember the chosen device
labels: Easy, area: site, good first issue
---

Someone who chose "Android" has to choose it again on every visit.

## What to do

Save the choice in the browser with `localStorage` and use it next time. A device in the address wins over the saved one.

## Where

- `src/pages/Home.tsx`

## Done when

- [ ] The choice is still there after closing the tab.
- [ ] The site still works when the browser blocks `localStorage`.
- [ ] Choosing "any device" is remembered too.
