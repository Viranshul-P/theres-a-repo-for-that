---
title: Jump to the search box with the / key
labels: Easy, area: site, good first issue
---

On many sites, `/` puts the cursor in the search box. Here you have to click.

## What to do

Focus the search box when someone presses `/` outside a text field. Do nothing if they are typing.

## Where

- `src/pages/Home.tsx`

## Done when

- [ ] `/` focuses the box and is not typed into it.
- [ ] Typing `/` in the box still works.
