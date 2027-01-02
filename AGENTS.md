# The code on one page

For people and for AI coding tools. Read this before you change code.

## How a search works

1. `src/useFinder.ts` starts with the write-ups in `tools/`, then loads `data/github.json`, the big list collected from GitHub.
2. `src/tools.ts` joins both lists. A project that has a write-up is never listed twice.
3. `src/search.ts` drops filler words ("is there an app to"), shortens the rest to a stem, adds words from `data/same-meaning.json`, and ranks tools. A tool that covers more of the question wins, then popular tools.
   When `data/meaning.bin` has loaded, `src/meaning.ts` also compares what the question and each tool mean. That can add tools, but never makes one fit.
4. `src/pages/Home.tsx` leaves out what does not run on the chosen device, and says "There's a repo for that." only if a tool covers more than half of the question.

All of it runs in the browser. There is no server. `npm run build` writes every page as HTML, so search engines can read it.

## Where things are

| Path | What is in it |
| --- | --- |
| `languages/*.json` | The words on the pages, one file per language. New words go in `en.json` |
| `tools/*.json` | One write-up per file. The file name is its address on the site |
| `public/made/*/index.html` | Tools made here, one file each |
| `data/github.json` | Collected by `npm run collect`. Never edit it by hand |
| `data/topics.txt` | The GitHub topics we collect from |
| `data/not-listed.txt` | Projects we never collect, such as password stealers |
| `data/same-meaning.json` | Groups of words that mean the same |
| `data/questions.json` | Real questions with a known answer, for `npm run score` |
| `data/meaning.bin` | Word table for comparing meaning. Made by `node scripts/make-meaning.mjs`, never edited by hand. Its licence is `public/meaning-license.txt` |
| `scripts/` | Collecting from GitHub, publishing the drafted issues, and making the word table |
| `src/pages/` | One file per page. A new page goes in `App.tsx` and in `prerender.tsx` |

## Rules

1. **Never claim something nobody checked.** `triedBy` is only for people who did it. Tools from GitHub say "not checked by us".
2. **Tools made here cannot use the internet.** Keep the Content-Security-Policy line and the `sandbox` attribute.
3. **No server, no accounts, no tracking, no paid service.**
4. **Text from GitHub is hostile.** Never use `dangerouslySetInnerHTML`.
5. **Do not tune the search to one question.** Compare `npm run score` before and after, on both groups.
6. **No new dependency** unless the issue says so.
7. Words on the site are short and plain, for people who are not programmers.
