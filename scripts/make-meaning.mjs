// Makes data/meaning.bin, the word table that lets search compare meaning. Run: node scripts/make-meaning.mjs
//
// It takes the potion-base-32M static embedding model (MIT, see public/meaning-license.txt) and keeps only the word
// pieces the catalogue needs plus common English ones, with the first 96 numbers of each, one byte per number.
// The model is downloaded once (about 130 MB) into .collect/, which Git ignores.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const MODEL = 'https://huggingface.co/minishlab/potion-base-32M/resolve/1e5a03f8eeb2c98b928fbbd846f22f816360919f/';
const NUMBERS = 96;
// The model's first ids are in the order of the BERT vocabulary, where common English words come early.
const COMMON = 12000;

const root = new URL('..', import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));

async function download(name) {
  const path = new URL(`.collect/potion-base-32M/${name}`, root);
  try {
    return await readFile(path);
  } catch {
    const response = await fetch(MODEL + name);
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    const file = Buffer.from(await response.arrayBuffer());
    await mkdir(new URL('.', path), { recursive: true });
    await writeFile(path, file);
    return file;
  }
}

const vocabulary = JSON.parse(await download('tokenizer.json')).model.vocab;
const model = await download('model.safetensors');
const start = 8 + Number(model.readBigUInt64LE(0));
const { shape } = JSON.parse(model.subarray(8, start)).embeddings;
const values = new Float32Array(model.buffer.slice(model.byteOffset + start));

// Every text search can be asked to compare: the collected list, the write-ups and the groups of words that mean the same.
const tools = [
  ...(await read('data/github.json')).map((tool) => ({ ...tool, name: tool.repo.split('/')[1] })),
  ...(await Promise.all((await readdir(new URL('tools/', root))).filter((file) => file.endsWith('.json')).map((file) => read(`tools/${file}`)))),
];
const texts = [
  ...tools.map((tool) => [tool.name, tool.about, ...(tool.solves ?? []), ...(tool.topics ?? [])].join(' ')),
  ...(await read('data/same-meaning.json')).flat(),
];
const words = new Set(texts.join(' ').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu));

const ids = Object.values(vocabulary).sort((a, b) => a - b);
const keep = new Set(ids.slice(0, COMMON));
// The pieces of each catalogue word, longest first, as src/meaning.ts reads them.
for (const word of words) {
  const found = [];
  let from = 0;
  while (from < word.length) {
    let to = word.length;
    while (to > from && vocabulary[(from ? '##' : '') + word.slice(from, to)] === undefined) to--;
    if (to === from) break;
    found.push(vocabulary[(from ? '##' : '') + word.slice(from, to)]);
    from = to;
  }
  if (from === word.length) for (const id of found) keep.add(id);
}

const spelled = [];
for (const [word, id] of Object.entries(vocabulary)) spelled[id] = word;
const kept = [...keep].sort((a, b) => a - b);

// One scale for the whole table. Only the direction of an average matters, so the scale is not stored.
let squares = 0;
for (const value of values) squares += value * value;
const clip = 6 * Math.sqrt(squares / values.length);

const numbers = new Int8Array(kept.length * NUMBERS);
kept.forEach((id, row) => {
  for (let i = 0; i < NUMBERS; i++) {
    numbers[row * NUMBERS + i] = Math.round(Math.max(-1, Math.min(1, values[id * shape[1] + i] / clip)) * 127);
  }
});
const list = Buffer.from(kept.map((id) => spelled[id]).join('\n'));
const length = Buffer.alloc(4);
length.writeUInt32LE(list.length);
const file = Buffer.concat([length, list, Buffer.from(numbers.buffer)]);
await writeFile(new URL('data/meaning.bin', root), file);
console.log(`data/meaning.bin: ${kept.length} word pieces, ${file.length} bytes`);
