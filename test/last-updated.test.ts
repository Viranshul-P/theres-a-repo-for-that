import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { ToolRow } from '../src/ToolRow';
import { joinTools, written, type Collected } from '../src/tools';

const collected: Collected = { repo: 'example/tool', about: 'A tool', runsOn: ['web browser'], stars: 1, updated: '2026-12' };
const render = (updated?: string, id?: string) => renderToStaticMarkup(createElement(ToolRow, {
  tool: { ...collected, key: 'example/tool', name: 'Tool', updated, id },
}));

afterEach(() => vi.useRealTimers());

it('keeps the collected update month for both kinds of result', () => {
  const [id, tool] = [...written].find(([, tool]) => tool.repo)!;
  const results = joinTools([collected, { ...collected, repo: tool.repo!, updated: '2026-11' }]);
  expect(results.find((result) => result.id === id)?.updated).toBe('2026-11');
  expect(results.find((result) => result.repo === collected.repo)?.updated).toBe('2026-12');
});

it.each([undefined, 'written-tool'])('shows a readable update month for result %s', (id) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-15T12:00:00Z'));
  expect(render('2026-12', id)).toContain('dateTime="2026-12">December 2026</time>');
  expect(render('2026-12', id)).not.toContain('old-update');
});

it('highlights months more than a year ago, but not the anniversary month', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-31T23:00:00Z'));
  expect(render('2025-12')).toContain('class="old-update"');
  expect(render('2025-12')).toContain('Over a year ago.');
  expect(render('2026-01')).not.toContain('old-update');
});

it.each([undefined, '', 'invalid', '2026-13'])('omits missing or invalid months: %s', (updated) => {
  expect(render(updated)).not.toContain('Updated in');
});
