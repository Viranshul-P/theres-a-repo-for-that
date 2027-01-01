import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { badgeMarkdown, page } from '../src/links';

describe('badge', () => {
  it('links to the tool\'s own page with a full address', () => {
    const markdown = badgeMarkdown('anki');
    expect(markdown).toContain(`(https://viranshul-p.github.io${page('tool/anki/')})`);
    expect(markdown).toContain(`(https://viranshul-p.github.io${page('badge.svg')})`);
  });

  it('has a picture with its own background, so it reads on light and dark', () => {
    expect(existsSync('public/badge.svg')).toBe(true);
    expect(readFileSync('public/badge.svg', 'utf8')).toMatch(/<rect[^>]+fill="#ffcb2e"/);
  });
});
