// How often does search find a tool that people recommended for a real question? Run: npm run score
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import collected from '../data/github.json';
import questions from '../data/questions.json';
import { makeMeaning } from '../src/meaning';
import { makeFinder, type Finder } from '../src/search';
import { joinTools, type Collected } from '../src/tools';

const tools = joinTools(collected as Collected[]);
const table = new Uint8Array(readFileSync(new URL('../data/meaning.bin', import.meta.url))).buffer;

function score(find: Finder) {
  return questions.map((question) => {
    const found = find(question.ask, 50);
    const place = found.findIndex(({ tool }) => question.answers.includes(tool.repo!)) + 1;
    return { ...question, place, first: found.slice(0, 3).map(({ tool }) => tool.repo).join(' ') };
  });
}
const share = (group: ReturnType<typeof score>, places: number) => group.filter(({ place }) => place && place <= places).length / group.length;

// Improve search with the first group. The second shows whether it also got better for questions you did not look at.
const groups = (results: ReturnType<typeof score>) => ({ 'to learn from': results.filter((_, i) => i % 2 === 0), 'to check with': results.filter((_, i) => i % 2 === 1) });

it('finds the answers to real questions', () => {
  const results = score(makeFinder(tools, makeMeaning(table, tools)));
  if (import.meta.env.MODE === 'score') {
    // "words only" is what people get until the word table has loaded.
    for (const [search, scored] of [['words only', score(makeFinder(tools))], ['words and meaning', results]] as const) {
      console.log(search);
      for (const [name, group] of Object.entries(groups(scored))) {
        console.log(`  ${name} (${group.length}): ` + [1, 5, 10, 50].map((n) => `first ${n}: ${Math.round(share(group, n) * 100)}%`).join(', '));
      }
    }
    for (const { ask, answers, place, first } of groups(results)['to learn from']) {
      if (!place || place > 10) console.log(`${place || 'missing'}  ${ask}\n     wanted ${answers.join(' or ')}, got ${first}`);
    }
  }
  expect(share(results, 10)).toBeGreaterThan(0.4); // Raise this when search gets better.
});
