import { expect, it } from 'vitest';
// @ts-expect-error plain JavaScript, so it runs without a build step
import { problem, publish, report } from '../scripts/abandoned.mjs';

const now = Date.parse('2027-01-01T00:00:00Z');
const ok = (more = {}) => ({ status: 200, data: { full_name: 'a/b', archived: false, pushed_at: '2026-12-01T00:00:00Z', ...more } });

it('says nothing about a healthy project, whatever the letter case', () => {
  expect(problem('A/B', ok(), now)).toBeNull();
});

it('finds each kind of trouble', () => {
  expect(problem('a/b', { status: 404, data: null }, now)).toMatch('gone');
  expect(problem('a/b', { status: 451, data: null }, now)).toBe('gone: GitHub has blocked it');
  expect(problem('a/b', ok({ archived: true }), now)).toBe('archived');
  expect(problem('a/b', ok({ full_name: 'c/d' }), now)).toBe('renamed to c/d');
  expect(problem('a/b', ok({ pushed_at: '2024-06-01T00:00:00Z' }), now)).toBe('not updated since 2024-06-01');
});

it('stops instead of blaming a project when GitHub refuses', () => {
  expect(() => problem('a/b', { status: 403, data: null }, now)).toThrow('403');
});

const found = [{ file: 'b.json', repo: 'a/b', why: 'archived' }];
const fake = (issues: object[]) => {
  const calls: string[] = [];
  const github = async (method: string, path: string) => {
    calls.push(`${method} ${path.split('?')[0]}`);
    return { status: method === 'GET' ? 200 : 201, data: method === 'GET' ? issues : {} };
  };
  return { calls, github };
};

it('opens one issue, then updates the same one', async () => {
  const first = fake([]);
  await publish(first.github, 'o/r', found);
  expect(first.calls.at(-1)).toBe('POST /repos/o/r/issues');

  const next = fake([{ number: 7, body: report(found) }]);
  await publish(next.github, 'o/r', []);
  expect(next.calls.at(-1)).toBe('PATCH /repos/o/r/issues/7');
});

it('opens nothing when all is well', async () => {
  const quiet = fake([]);
  await publish(quiet.github, 'o/r', []);
  expect(quiet.calls).toEqual(['GET /repos/o/r/issues']);
});
