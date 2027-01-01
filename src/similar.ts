import { keyWords } from './search';
import type { ToolFile } from './tools';

/** Words that appear in problem lines about all sorts of things, so sharing one does not make two tools alike. */
const VAGUE = new Set(keyWords('all another between file big small part out up own many two see same find keep change replace put show turn work place without computer'));

/** A word this many write-ups use, such as "file", says little about what a tool is for. */
const TOO_COMMON = 12;
/** One word shared by up to five tools is enough. More common words need company. */
const ENOUGH = 0.1;

/** Ids of up to `limit` other write-ups that solve similar problems on at least one of the same places, within the same group. */
export function similarTools(id: string, tools: ReadonlyMap<string, ToolFile>, limit = 4): string[] {
  const words = new Map([...tools].map(([key, tool]) => [key, new Set(keyWords(tool.solves.join(' ')))]));
  const uses = new Map<string, number>();
  for (const set of words.values()) for (const word of set) uses.set(word, (uses.get(word) ?? 0) + 1);

  const places = new Set<string>(tools.get(id)!.runsOn);
  const { group } = tools.get(id)!;
  const scores = [...tools]
    .filter(([key, tool]) => key !== id && tool.group === group && tool.runsOn.some((place) => places.has(place)))
    .map(([key]) => {
      let score = 0;
      for (const word of words.get(id)!) {
        const count = uses.get(word)!;
        // A rarer shared word says more.
        if (count < TOO_COMMON && !VAGUE.has(word) && words.get(key)!.has(word)) score += 1 / count;
      }
      // Between equally good matches, prefer the one that runs in the same places.
      const theirs = tools.get(key)!.runsOn;
      const overlap = theirs.filter((place) => places.has(place)).length / new Set([...places, ...theirs]).size;
      return { key, score: score * (1 + overlap) };
    })
    .filter(({ score }) => score >= ENOUGH);

  return scores.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key)).slice(0, limit).map(({ key }) => key);
}
