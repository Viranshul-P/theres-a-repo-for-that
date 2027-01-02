// Compares what a question and a tool mean, using a table with one short list of numbers (a vector) for each word piece.
// The table is data/meaning.bin, made by `node scripts/make-meaning.mjs`.
import { textWords } from './search';
import type { Tool } from './tools';

/** How close each tool's meaning is to the words, from -1 to 1, in the same order as the tools. */
export type Meaning = (words: string[]) => number[];

/** The file holds the length of the word list, the word list, then the numbers for each word as signed bytes. */
export function readTable(file: ArrayBuffer) {
  const length = new DataView(file).getUint32(0, true);
  const words = new TextDecoder().decode(new Uint8Array(file, 4, length)).split('\n');
  const numbers = new Int8Array(file, 4 + length);
  return { ids: new Map(words.map((word, id) => [word, id])), numbers, size: numbers.length / words.length };
}

export function makeMeaning(file: ArrayBuffer, tools: Tool[]): Meaning {
  const { ids, numbers, size } = readTable(file);

  /** A word not in the table is read in pieces, longest first: "screenshot" may be "screen" and "##shot". */
  function pieces(word: string): number[] {
    const found: number[] = [];
    for (let from = 0, to = word.length; from < word.length; to = word.length) {
      let id: number | undefined;
      for (; to > from; to--) {
        id = ids.get((from ? '##' : '') + word.slice(from, to));
        if (id !== undefined) break;
      }
      if (id === undefined) return [];
      found.push(id);
      from = to;
    }
    return found;
  }

  /** The average of the words, made one unit long. Each word counts once, however many pieces it has. */
  function average(words: string[]): Float32Array {
    const sum = new Float32Array(size);
    for (const word of words) {
      const found = pieces(word);
      for (const id of found) for (let i = 0; i < size; i++) sum[i] += numbers[id * size + i] / found.length;
    }
    const length = Math.hypot(...sum) || 1;
    return sum.map((number) => number / length);
  }

  let vectors: Float32Array[] | undefined;
  return (words) => {
    // Random letters still split into pieces, so compare only if the table knows at least one word whole.
    if (!words.some((word) => ids.has(word))) return tools.map(() => 0);
    // Made at the first question, not when the table arrives, so that loading never freezes the page.
    vectors ??= tools.map((tool) => average(textWords([tool.name, tool.about, ...(tool.solves ?? []), ...(tool.topics ?? [])].join(' '))));
    const asked = average(words);
    return vectors.map((vector) => vector.reduce((sum, number, i) => sum + number * asked[i], 0));
  };
}
