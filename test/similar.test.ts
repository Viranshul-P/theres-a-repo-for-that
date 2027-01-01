import { describe, expect, it } from 'vitest';
import { similarTools } from '../src/similar';
import { written, type ToolFile } from '../src/tools';

const tool = (solves: string[], runsOn: ToolFile['runsOn'] = ['Windows']): ToolFile => ({
  name: 'x', about: 'x', group: 'Your computer', solves, runsOn, steps: [],
});

describe('similarTools', () => {
  it('shows HandBrake for LosslessCut', () => {
    expect(similarTools('losslesscut', written)).toContain('handbrake');
  });

  it('does not show KeePassXC for Anki', () => {
    expect(similarTools('anki', written)).not.toContain('keepassxc');
  });

  it('shows nothing when nothing is similar', () => {
    const tools = new Map([['a', tool(['draw a diagram'])], ['b', tool(['split a bill'])]]);
    expect(similarTools('a', tools)).toEqual([]);
  });

  it('does not count vague words', () => {
    const tools = new Map([['a', tool(['find a big file'])], ['b', tool(['open a big file'])]]);
    expect(similarTools('a', tools)).toEqual([]);
  });

  it('leaves out tools that run somewhere else', () => {
    const tools = new Map([['a', tool(['draw a diagram'])], ['b', tool(['draw a diagram'], ['iPhone'])]]);
    expect(similarTools('a', tools)).toEqual([]);
  });

  it('shows at most four, never itself', () => {
    const tools = new Map([...'abcdefg'].map((id) => [id, tool(['draw a diagram'])]));
    expect(similarTools('a', tools)).toEqual(['b', 'c', 'd', 'e']);
  });
});
