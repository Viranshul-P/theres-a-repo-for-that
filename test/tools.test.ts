import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { GROUPS, PLACES, runsFor, written } from '../src/tools';

const KEYS = ['name', 'repo', 'site', 'about', 'group', 'solves', 'runsOn', 'steps', 'watchOut', 'triedBy'];
const SAFETY =
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; media-src blob: data:; form-action 'none'">`;
const text = (value: unknown, most: number) => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= most;

/** Everything wrong with one file in tools/, in words a first-time contributor can act on. */
export function problems(id: string, tool: Record<string, any>): string[] {
  const list: string[] = [];
  const say = (ok: unknown, message: string) => { if (!ok) list.push(message); };
  say(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id), 'The file name may only have small letters, numbers and single dashes.');
  for (const key of Object.keys(tool)) say(KEYS.includes(key), `"${key}" is not a field we know. Use: ${KEYS.join(', ')}.`);
  say(text(tool.name, 60), '"name" is missing, longer than 60 characters, or has spaces around it.');
  say(text(tool.about, 200), '"about" is missing, longer than 200 characters, or has spaces around it.');
  say(GROUPS.includes(tool.group), `"group" must be one of: ${GROUPS.join(', ')}.`);
  for (const [key, most] of [['solves', 100], ['steps', 200]] as const) {
    say(Array.isArray(tool[key]) && tool[key].length > 0 && tool[key].every((line: unknown) => text(line, most)),
      `"${key}" needs at least one line, and no line over ${most} characters.`);
  }
  say(Array.isArray(tool.runsOn) && tool.runsOn.length > 0 && tool.runsOn.every((place: any) => PLACES.includes(place)),
    `"runsOn" may only have: ${PLACES.join(', ')}.`);
  say(tool.watchOut === undefined || text(tool.watchOut, 200), '"watchOut" is empty or longer than 200 characters.');
  say(tool.triedBy === undefined || (Array.isArray(tool.triedBy) && tool.triedBy.length > 0 && tool.triedBy.every((t: any) =>
    /^[a-z\d](?:-?[a-z\d]){0,38}$/i.test(t.who) && text(t.on, 60) && /^20\d\d-(0[1-9]|1[0-2])$/.test(t.when))),
    '"triedBy" needs "who" (a GitHub name), "on" (such as "Windows 11") and "when" (such as "2027-01").');
  say(tool.site === undefined || /^https:\/\/[^\s"<>]+$/.test(tool.site), '"site" must start with https://.');
  if (tool.repo === undefined) say(existsSync(`public/made/${id}/index.html`), `Add "repo", or build the tool in public/made/${id}/index.html.`);
  else say(/^[\w-]+\/[\w.-]+$/.test(tool.repo), '"repo" must look like owner/name, without https://github.com/.');
  return list;
}

describe('files in tools/', () => {
  beforeAll(() => {
    if (!process.env.TOOL_REPORT) return;
    const lines = [...written].flatMap(([id, tool]) =>
      problems(id, tool).map(message => id + ': ' + message));
    writeFileSync(process.env.TOOL_REPORT, lines.join('\n').slice(0, 3000));
  });

  it.each([...written])('%s is filled in correctly', (id, tool) => expect(problems(id, tool)).toEqual([]));

  it('lists every GitHub project once', () => {
    const repos = [...written.values()].flatMap((tool) => tool.repo?.toLowerCase() ?? []);
    expect(repos.filter((repo, at) => repos.indexOf(repo) !== at)).toEqual([]);
  });

  it('explains mistakes', () => {
    expect(problems('My Tool', { name: 'x', about: '', solves: [], runsOn: ['fridge'], steps: ['a'], repo: 'https://github.com/a/b', extra: 1 })).toHaveLength(7);
  });
});

describe('tools made here', () => {
  it.each(readdirSync('public/made'))('%s keeps the safety line and has a page', (id) => {
    const html = readFileSync(`public/made/${id}/index.html`, 'utf8');
    expect(html.split('http-equiv').length, 'Use exactly one http-equiv line').toBe(2);
    expect(html.slice(0, html.search(/<(script|style|body)/)), 'Copy the Content-Security-Policy line from collect-emails, before any script or style').toContain(SAFETY);
    expect(written.get(id), `Add tools/${id}.json`).toBeDefined();
    expect(written.get(id)!.repo, 'Leave out "repo" for tools made here').toBeUndefined();
  });
});

it.each([
  [['Windows'], 'Windows', true],
  [['Windows'], 'Android', false],
  [['web browser'], 'iPhone', true],
  [['browser extension'], 'Mac', true],
  [['browser extension'], 'Android', false],
  [['command line'], 'Linux', true],
  [['command line', 'Linux'], 'Windows', false],
  [['your own server'], 'Windows', false],
] as const)('a tool for %j on %s: %s', (runsOn, device, expected) => expect(runsFor({ runsOn: [...runsOn] }, device)).toBe(expected));
