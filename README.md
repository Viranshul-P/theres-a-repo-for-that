# There's a Repo for That

**Say what you want to do. Get a free, open-source tool that does it.**

### [Open the website](https://viranshul-p.github.io/theres-a-repo-for-that/)

![Searching for "split bills with friends"](docs/images/search.png)

GitHub has a tool for almost everything, but you need to know its name to find it. Here you just type what you want, such as "find duplicate photos".

- **Search in your own words** and get a tool, with simple steps to start using it.
- **Nothing fits?** Ask for it, and someone may build it.
- **Made a tool?** Add it, so the people who need it can find it.
- **Private.** No account and no tracking. Your searches stay in your browser.

⭐ **Like the idea? [Star the repository](https://github.com/Viranshul-P/theres-a-repo-for-that).** It helps people who need a tool find it.

## Help out

**You do not need to be a programmer.**

| I want to... | Do this |
| --- | --- |
| Add a tool I like or made | Fill in [this form](https://viranshul-p.github.io/theres-a-repo-for-that/add/) |
| Ask for a tool | [Tell us what you need](../../issues/new?template=1-ask-for-a-tool.yml) |
| Work on a task | Pick a [good first issue](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee) and comment `/take` |

The [contributor guide](CONTRIBUTING.md) explains each step.

**Taking part in Social Winter of Code?** We have applied for Season 7 and are waiting for an answer. Tasks with the [`SWoC27` label](https://github.com/Viranshul-P/theres-a-repo-for-that/issues?q=is%3Aissue+is%3Aopen+label%3ASWoC27+no%3Aassignee) are ready to take. SWOC counts pull requests merged from 1 January, so tell us if you want yours merged sooner.

## Run it on your computer

Install [Node.js](https://nodejs.org) (version 22.12 or newer), then:

```
git clone https://github.com/Viranshul-P/theres-a-repo-for-that
cd theres-a-repo-for-that
npm install
npm run dev
```

Open the address it shows. That is all: no keys, no database, no accounts.

## What is inside

| Folder | What it is |
| --- | --- |
| [`tools`](tools) | Tools that people wrote about: one small file each |
| [`public/made`](public/made) | Small tools made here, because nobody else had. They cannot use the internet, so your files stay with you |
| [`data`](data) | About 5,200 more tools, collected from GitHub. The site says that we did not check these |
| [`src`](src) | The website, made with React |

Want to know how it works? [AGENTS.md](AGENTS.md) explains the code on one page.

## How good is the search?

We test it with real questions people asked online. In 32 of 64, a tool that people recommended is in our first ten results. We gave 55 of the same questions to GitHub's own search, word for word, and it found none.

Half is a start. [Help make it better](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22area%3A+search%22).

## Licence

[MIT](LICENSE). The test questions in `data/questions.json` come from [Software Recommendations](https://softwarerecs.stackexchange.com) under [CC BY-SA](https://stackoverflow.com/help/licensing), each with a link. Descriptions in `data/github.json` belong to their projects.
