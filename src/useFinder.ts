import { useEffect, useState } from 'react';
import collectedUrl from '../data/github.json?url';
import meaningUrl from '../data/meaning.bin?url';
import { makeMeaning } from './meaning';
import { makeFinder, type Finder } from './search';
import { joinTools, type Collected } from './tools';

/**
 * Search works at once with the tools people wrote up, grows when the big list from GitHub has loaded,
 * and then also compares meaning when the word table has loaded.
 */
export function useFinder(): { find: Finder; state: 'loading' | 'ready' | 'failed'; count: number } {
  const [result, setResult] = useState(() => {
    const tools = joinTools([]);
    return { find: makeFinder(tools), state: 'loading' as 'loading' | 'ready' | 'failed', count: tools.length };
  });
  useEffect(() => {
    let left = false;
    fetch(collectedUrl)
      .then((response) => (response.ok ? (response.json() as Promise<Collected[]>) : Promise.reject(response.status)))
      .then((collected) => {
        if (left) return;
        const tools = joinTools(collected);
        setResult({ find: makeFinder(tools), state: 'ready', count: tools.length });
        // Without the table, search still works by words, so a failure here is not shown.
        fetch(meaningUrl)
          .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
          .then((table) => !left && setResult({ find: makeFinder(tools, makeMeaning(table, tools)), state: 'ready', count: tools.length }))
          .catch(() => {});
      })
      .catch(() => !left && setResult((old) => ({ ...old, state: 'failed' })));
    return () => { left = true; };
  }, []);
  return result;
}
