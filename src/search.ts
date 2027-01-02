import MiniSearch from 'minisearch';
import sameMeaning from '../data/same-meaning.json';
import type { Meaning } from './meaning';
import type { Tool } from './tools';

// Words that say nothing about the problem: "is there a free app to ..."
const FILLER = new Set(
  `a an and any app application are as at be by can could do does for free from get good have help how i if in into is it
  its like looking me my need needs of on one open or our please program recommend simple software solution some something
  source that the their them there these this to tool tools use using utility want way we what when where which while with
  without would you your best easy easily just make s t alternative similar than able should not don`.split(/\s+/),
);

/** "photos" and "photo", "splitting" and "split" become the same word. */
export function stem(word: string): string {
  if (word.length < 4 || !/^[a-z]+$/.test(word)) return word;
  let w = word;
  if (w.endsWith('ies') && w.length > 4) w = w.slice(0, -3) + 'y';
  else if (/(ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2);
  else if (w.endsWith('s') && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
  const cut = w.replace(/(ing|ed|er|or)$/, '');
  if (cut !== w && cut.length >= 3 && /[aeiouy]/.test(cut)) w = cut.replace(/([^aeiouls])\1$/, '$1');
  return w.length > 3 ? w.replace(/e$/, '') : w;
}

const words = (text: string) => text.toLowerCase().normalize('NFKD').match(/[\p{L}\p{N}]+/gu) ?? [];

/** The words of a text without filler, whole, for comparing meaning. */
export const textWords = (text: string) => words(text.normalize('NFKD').replace(/\p{M}/gu, '')).filter((word) => !FILLER.has(word));

/** A tool that shares no word with the question is listed only if its meaning is at least this close. */
const CLOSE_ENOUGH = 0.3;

const meanings = new Map<string, string[]>();
const phrases: [string, string][] = [];
for (const entries of sameMeaning as string[][]) {
  // "optical character recognition" is read as the first word of its group: "ocr".
  for (const entry of entries) if (entry.includes(' ')) phrases.push([` ${entry} `, ` ${entries[0]} `]);
  const group = entries.filter((entry) => !entry.includes(' '));
  for (const word of group) {
    const key = stem(word);
    meanings.set(key, [...(meanings.get(key) ?? []), ...group.map(stem).filter((other) => other !== key)]);
  }
}

/** The words of a question that matter, stemmed, without repeats. */
export function keyWords(question: string): string[] {
  let text = ` ${words(question).join(' ')} `;
  for (const [phrase, word] of phrases) text = text.replaceAll(phrase, word);
  const all = words(text);
  const useful = all.filter((word) => !FILLER.has(word));
  return [...new Set((useful.length ? useful : all).map(stem))];
}

/** `fits` is false when too much of the question is missing from the tool's text. */
export type Result = { tool: Tool; fits: boolean };
export type Finder = (question: string, limit?: number) => Result[];

/** `meaning` arrives after the page has loaded. Until then, only words are compared. */
export function makeFinder(tools: Tool[], meaning?: Meaning): Finder {
  const index = new MiniSearch<Tool>({
    idField: 'key',
    fields: ['name', 'about', 'topics'],
    extractField: (tool, field) => {
      // Few tools have `solves`, so as a field of its own it would count as unusually long and score badly.
      if (field === 'about') return [tool.about, ...(tool.solves ?? [])].join(' ');
      const value = tool[field as keyof Tool];
      return Array.isArray(value) ? value.join(' ') : String(value ?? '');
    },
    tokenize: words,
    processTerm: (word) => (FILLER.has(word) ? null : stem(word)),
  });
  index.addAll(tools);
  const byKey = new Map(tools.map((tool) => [tool.key, tool]));
  const solved = new Map(tools.flatMap((tool) => (tool.solves ? [[tool.key, tool.solves.map((line) => new Set(keyWords(line)))]] : [])));

  // A longer word that no tool has is probably a typing mistake: read it as the closest word that tools do have.
  const correct = (word: string) => {
    const find = (term: string, fuzzy: number | false = false) => index.search(term, { fuzzy, processTerm: (t) => t });
    if (word.length < 5 || meanings.has(word) || find(word).length) return word;
    const uses = new Map<string, number>();
    for (const hit of find(word, 1)) for (const term of hit.terms) uses.set(term, (uses.get(term) ?? 0) + 1);
    // Two swapped letters count as two mistakes to `fuzzy`, so try to swap them back.
    for (let i = 1; i < word.length; i++) {
      const swapped = word.slice(0, i - 1) + word[i] + word[i - 1] + word.slice(i + 1);
      const count = find(swapped).length;
      if (count) uses.set(swapped, count);
    }
    return [...uses].sort((a, b) => b[1] - a[1])[0]?.[0] ?? word;
  };

  return (question, limit = 20) => {
    const asked = [...new Set(keyWords(question).map(correct))];
    if (!asked.length) return [];
    // Each word is searched on its own, so a tool that covers more of the question can win over one that repeats a word.
    const totals = new Map<string, { score: number; covered: number }>();
    for (const word of asked) {
      const best = new Map<string, number>();
      for (const [term, weight] of [[word, 1], ...(meanings.get(word) ?? []).map((other) => [other, 0.7])] as [string, number][]) {
        for (const hit of index.search(term, { boost: { name: 1.5, topics: 1.5 }, prefix: term.length > 4, processTerm: (t) => t })) {
          best.set(hit.id, Math.max(best.get(hit.id) ?? 0, hit.score * weight));
        }
      }
      for (const [key, score] of best) {
        const total = totals.get(key) ?? { score: 0, covered: 0 };
        totals.set(key, { score: total.score + score, covered: total.covered + 1 });
      }
    }
    const found = new Map(
      [...totals].map(([key, { score, covered }]) => {
        const tool = byKey.get(key)!;
        const share = covered / asked.length;
        // A line in `solves` that says the same is the best sign there is: a person wrote it for this problem.
        const sameLine = Math.max(0, ...(solved.get(key) ?? []).map((line) => asked.filter((word) => line.has(word)).length / Math.max(asked.length, line.size)));
        return [key, { tool, fits: share > 0.5, score: score * share * Math.log10(tool.stars + 10) * (1 + 16 * sameLine ** 2) }];
      }),
    );
    if (meaning) {
      // Word scores are brought to at most 1, then closeness in meaning is added. Meaning alone never makes a tool fit.
      const most = Math.max(0, ...[...found.values()].map(({ score }) => score)) || 1;
      for (const result of found.values()) result.score /= most;
      const close = meaning(textWords(question));
      tools.forEach((tool, i) => {
        const add = Math.max(0, close[i]) ** 3 * Math.log10(tool.stars + 10);
        const result = found.get(tool.key);
        if (result) result.score += add;
        else if (close[i] >= CLOSE_ENOUGH) found.set(tool.key, { tool, fits: false, score: add });
      });
    }
    return [...found.values()]
      .sort((a, b) => b.score - a.score || b.tool.stars - a.tool.stars)
      .slice(0, limit)
      .map(({ tool, fits }) => ({ tool, fits }));
  };
}
