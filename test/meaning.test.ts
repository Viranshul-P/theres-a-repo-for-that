import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeMeaning } from '../src/meaning';
import { makeFinder } from '../src/search';
import type { Tool } from '../src/tools';

const path = new URL('../data/meaning.bin', import.meta.url);
const table = new Uint8Array(readFileSync(path)).buffer;
const tool = (key: string, about: string): Tool => ({ key, name: key, about, runsOn: ['Windows'], stars: 100 });
const tools = [tool('pantry', 'saves recipes for dinner'), tool('money', 'keeps a household budget')];
const meaning = makeMeaning(table, tools);

describe('the word table', () => {
  it('is less than 3 MB', () => expect(statSync(path).size).toBeLessThan(3_000_000));

  it('finds a tool that shares no word with the question, without saying that it fits', () => {
    const question = 'what should I cook tonight';
    expect(makeFinder(tools)(question)).toEqual([]);
    expect(makeFinder(tools, meaning)(question)[0]).toMatchObject({ fits: false, tool: { key: 'pantry' } });
  });

  it('finds nothing for random letters', () => expect(makeFinder(tools, meaning)('qwxz zzkv')).toEqual([]));
});
