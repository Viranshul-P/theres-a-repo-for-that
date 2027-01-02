# How to help

Thank you! All you need is a GitHub account. Never contributed before? This is a good place to start.

## In three steps

1. **Pick a task** from the [good first issues](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee). Comment `/take` on it, alone on its line. It is yours within a minute.
2. **Do it.** [Without code](#without-code) or [with code](#with-code).
3. **Open a pull request** that starts with `Closes #` and the number of the issue.

All tasks are listed in [Start here](../../issues/44). Stuck? Ask on the issue. No question is too small.

## Without code

**Write about a tool.** Try a free tool, then tell people how to use it:

1. Fill in the [Add a tool](https://viranshul-p.github.io/theres-a-repo-for-that/add/) form. It opens GitHub with your text filled in.
2. Choose **Propose new file**, then **Create pull request**.
3. Add a screenshot of the tool working on your device.

Each tool is one small file in [`tools`](tools). You can also copy one and change it:

```json
{
  "name": "Spliit",
  "repo": "spliit-app/spliit",
  "site": "https://spliit.app",
  "about": "Keeps track of shared costs in a group and shows who owes what.",
  "group": "Home, money and habits",
  "solves": ["split bills with friends", "work out who owes whom"],
  "runsOn": ["web browser", "your own server"],
  "steps": ["Open spliit.app in your browser.", "Create a group and share its link.", "Add each cost and who it was for."],
  "watchOut": "Anyone with the group link can see and change it.",
  "triedBy": [{ "who": "your-github-name", "on": "Windows 11", "when": "2027-01" }]
}
```

- `solves` is what someone would type who has never heard of the tool. "Split bills with friends", not "expense management".
- `watchOut` is what you would warn a friend about. `site` and `watchOut` can be left out.
- `triedBy` is only for people who really followed the steps.
- The tool must be free, open source and still looked after. Nothing for piracy, cheating or spying.
- Your own project is welcome. Just say that it is yours.

**Translate the site.** Copy [`languages/en.json`](languages/en.json), name the copy with your language's code (`ta.json` for Tamil) and translate the text on the right of each line. Start with `name`, the language's own name. Keep words in `{braces}` as they are. Anything you leave out shows in English. For a language written right to left, add `"dir": "rtl"`.

## With code

Fork the repository, then:

```
git clone https://github.com/<your-username>/theres-a-repo-for-that
cd theres-a-repo-for-that
npm install
npm run dev
```

Change something and the page updates by itself. Before you open a pull request, run `npm run check`.

[AGENTS.md](AGENTS.md) shows which file does what.

**Make a tool someone asked for.** When no good tool exists, we make one. It is a single HTML file:

1. Copy the folder [`public/made/collect-emails`](public/made/collect-emails/index.html) and give it a new name.
2. Build your tool in that file with plain HTML, CSS and JavaScript.
3. Keep the line with `Content-Security-Policy` exactly as it is. It blocks the internet, so people can trust the tool with private files.
4. Add a file with the same name in `tools`, without `repo`.

**Changed the search?** Run `npm run score` before and after, and put both results in the pull request.

## Good to know

| Label | How much work |
| --- | --- |
| `Easy` | 1 to 3 hours. The issue says exactly what to do |
| `Medium` | Half a day to a day |
| `Hard` | Several days. Comment your plan first and wait for an OK |

- Take up to **2 issues** at a time. Cannot finish? Comment `/release`. That is completely fine.
- After **7 days** without news, we may give the issue to someone else.
- Have your own idea? Open an issue first, so your work is not wasted.
- AI tools are fine for code, but read and understand every line. Never say you tried a tool when you did not.
- Be kind. We follow a [Code of Conduct](CODE_OF_CONDUCT.md).
