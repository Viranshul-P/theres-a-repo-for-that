import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ToolRow } from '../ToolRow';
import { askFor, page, searchFor } from '../links';
import { DEVICES, runsFor, type Device } from '../tools';
import { useFinder } from '../useFinder';

const EXAMPLES = [
  'send files from my phone to my laptop',
  'find duplicate photos',
  'split bills with friends',
  'make a video file smaller',
  'edit a PDF for free',
  'see what is filling up my disk',
  'turn speech into text offline',
  'remember what I study',
];
const SHOWN = 10;

export function Home() {
  const [question, setQuestion] = useState('');
  const [device, setDevice] = useState<Device | ''>('');
  const [limit, setLimit] = useState(SHOWN);
  const { find, state, count } = useFinder();
  const searchRef = useRef<HTMLInputElement>(null);

  // Pressing "/" anywhere outside a text field jumps to the search box.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // The address is only known in the browser, not when the page is built.
  useEffect(() => {
    const address = new URLSearchParams(location.search);
    setQuestion(address.get('q') ?? '');
    setDevice(DEVICES.find((name) => name === address.get('on')) ?? '');
  }, []);

  function ask(text: string, on = device) {
    setQuestion(text);
    setDevice(on);
    setLimit(SHOWN);
    history.replaceState(null, '', text.trim() ? searchFor(text, on) : location.pathname);
  }

  const asked = useDeferredValue(question).trim();
  const found = useMemo(
    () => (asked ? find(asked, Infinity).filter(({ tool }) => !device || runsFor(tool, device)).slice(0, 50) : []),
    [asked, device, find],
  );
  const good = found.filter((result) => result.fits);
  const shown = (good.length ? good : found.slice(0, 5)).slice(0, limit);
  const waiting = state === 'loading' && !good.length;

  return (
    <>
      <section className="ask">
        <form role="search" onSubmit={(event) => { event.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}>
          <label htmlFor="q">I want to</label>
          <input
            id="q" ref={searchRef} type="search" autoFocus autoComplete="off" enterKeyHint="search" maxLength={200}
            placeholder="split bills with friends" value={question} onChange={(event) => ask(event.target.value)}
          />
          {question && (
            <button type="button" aria-label="Clear search" onClick={() => {
              ask('');
              searchRef.current?.focus();
            }}>
              ×
            </button>
          )}
        </form>
        <p className="answer" role="status">
          {!asked ? 'Say it in your own words. We find a free, open-source tool that does it.'
            : waiting ? 'Looking…'
            : good.length ? 'There’s a repo for that.'
            : 'There’s no repo for that. Yet.'}
        </p>
      </section>

      {!asked ? (
        <section className="wide">
          <h2>People often want to</h2>
          <ul className="examples">
            {EXAMPLES.map((text) => (
              <li key={text}>
                <a href={searchFor(text)} onClick={(event) => { event.preventDefault(); ask(text); }}>{text}</a>
              </li>
            ))}
          </ul>
          <p><a href={page('browse/')}>Browse tools by topic</a></p>
          {state === 'ready' && <p className="quiet">Searching {count.toLocaleString('en')} tools.</p>}
        </section>
      ) : !waiting && (
        <section className="wide">
          <p>
            <label>
              Show tools for{' '}
              <select value={device} onChange={(event) => ask(question, event.target.value as Device | '')}>
                <option value="">any device</option>
                {DEVICES.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
          </p>
          {!good.length && (
            <p className="lead">
              {found.length ? 'These come closest. If none of them helps, ask for one and someone may build it.'
                : 'Try fewer or different words, or ask for it and someone may build it.'}
            </p>
          )}
          <ol className="results">{shown.map(({ tool }) => <ToolRow key={tool.key} tool={tool} />)}</ol>
          {good.length > shown.length && <button onClick={() => setLimit(limit + SHOWN)}>Show more</button>}
          <p className="missing">
            Not what you need? <a href={askFor(asked)}>Ask for this tool</a>
          </p>
        </section>
      )}
      {state === 'failed' && (
        <p className="wide quiet" role="alert">
          The big list from GitHub did not load, so you only see a few tools. Check your connection and reload the page.
        </p>
      )}
    </>
  );
}
