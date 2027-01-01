// Finds listed tools whose project is archived, renamed, gone or quiet, and keeps one issue up to date.
// The weekly workflow runs it. By hand: GITHUB_TOKEN=... GITHUB_REPOSITORY=owner/name node scripts/abandoned.mjs
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const TITLE = 'Listed tools that may be abandoned';
const MARKER = '<!-- abandoned-tools -->';
const TWO_YEARS = 2 * 365 * 864e5;

// answer is { status, data } from GET /repos/{repo}. Returns what is wrong, or null.
export function problem(repo, { status, data }, now = Date.now()) {
  if (status === 404) return 'gone: GitHub cannot find it';
  // 451: taken down for legal reasons. One such project must not stop the check for all.
  if (status === 451) return 'gone: GitHub has blocked it';
  // Anything else unexpected is our problem, not the project's. Stop, so we never report it as abandoned.
  if (status !== 200) throw new Error(`GitHub answered ${status} for ${repo}`);
  const found = [];
  if (data.full_name.toLowerCase() !== repo.toLowerCase()) found.push(`renamed to ${data.full_name}`);
  if (data.archived) found.push('archived');
  if (now - Date.parse(data.pushed_at) > TWO_YEARS) found.push(`not updated since ${data.pushed_at.slice(0, 10)}`);
  return found.join(', ') || null;
}

export function report(found) {
  const list = found.length
    ? ['Please check these and fix or remove their file in `tools/`.', '',
      ...found.map(({ file, repo, why }) => `- \`tools/${file}\` (${repo}): ${why}`)]
    : ['Every listed tool looks fine.'];
  return [MARKER, ...list].join('\n');
}

// Updates our issue if there is one. Opens one only when there is something to say.
export async function publish(github, repository, found) {
  let mine;
  for (let page = 1; !mine; page++) {
    const { status, data } = await github('GET', `/repos/${repository}/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100&page=${page}`);
    if (status !== 200) throw new Error(`Could not list issues: ${status}`);
    mine = data.find((issue) => !issue.pull_request && issue.body?.includes(MARKER));
    if (data.length < 100) break;
  }
  if (!mine && !found.length) return;
  const { status } = mine
    ? await github('PATCH', `/repos/${repository}/issues/${mine.number}`, { body: report(found) })
    : await github('POST', `/repos/${repository}/issues`, { title: TITLE, body: report(found) });
  if (status >= 300) throw new Error(`Could not save the issue: ${status}`);
}

const client = (token) => async (method, path, body) => {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
};

async function main() {
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repository, GITHUB_STEP_SUMMARY: summary } = process.env;
  if (!token || !repository) throw new Error('Set GITHUB_TOKEN and GITHUB_REPOSITORY.');
  const github = client(token);
  const folder = new URL('../tools/', import.meta.url);
  const found = [];
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.json')).sort()) {
    const { repo } = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    if (!repo) continue; // tools made here have no project of their own
    const why = problem(repo, await github('GET', `/repos/${repo}`));
    if (why) found.push({ file, repo, why });
  }
  if (summary) appendFileSync(summary, `${report(found)}\n`);
  await publish(github, repository, found);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
