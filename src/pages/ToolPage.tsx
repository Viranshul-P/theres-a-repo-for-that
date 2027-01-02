import { useEffect, useState } from 'react';
import { Badge } from '../Badge';
import { RunHelp } from '../RunHelp';
import { useText } from '../language';
import { editFile, page } from '../links';
import { similarTools } from '../similar';
import { written } from '../tools';

export function ToolPage({ id }: { id: string }) {
  const { t, rich, link, search, inEnglish } = useText();
  const tool = written.get(id)!;
  const similar = similarTools(id, written);
  const madeUrl = tool.repo ? '' : page(`made/${id}/index.html`);
  const [savedHtml, setSavedHtml] = useState<string | null>(null);
  const [offlineMissing, setOfflineMissing] = useState(false);

  useEffect(() => {
    if (!madeUrl) return;
    let cancelled = false;
    setSavedHtml(null);
    setOfflineMissing(false);
    fetch(madeUrl)
      .then(async (res) => {
        if (!res.ok) throw new Error('offline');
        return res.text();
      })
      .then((html) => {
        if (!cancelled) setSavedHtml(html);
      })
      .catch(() => {
        if (!cancelled) setOfflineMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, [madeUrl]);
  return (
    <article className="wide tool">
      <h1>{tool.name}</h1>
      <p className="lead" lang={inEnglish}>{tool.about}</p>
      {tool.repo ? (
        <p>
          {tool.site && <a className="button" href={tool.site}>{t('tool.website')}</a>}
          <a className={tool.site ? undefined : 'button'} href={`https://github.com/${tool.repo}`}>{t('tool.github')}</a>
        </p>
      ) : offlineMissing ? (
        <p className="quiet">You are offline and this tool has not been saved yet.</p>
      ) : (
        <>
          <iframe
            title={tool.name}
            src={savedHtml === null ? madeUrl : undefined}
            srcDoc={savedHtml ?? undefined}
            sandbox="allow-scripts allow-downloads" allow="clipboard-write" referrerPolicy="no-referrer"
          />
          <p className="quiet">{t('tool.madeHere')}</p>
        </>
      )}

      <h2>{t('tool.how')}</h2>
      <ol className="steps" lang={inEnglish}>{tool.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {tool.watchOut && <p className="watch"><strong>{t('tool.watch')}</strong> <span lang={inEnglish}>{tool.watchOut}</span></p>}

      <h2>{t('tool.runsOn')}</h2>
      <p>{tool.runsOn.map((place) => t(`place.${place}`)).join(', ')}</p>

      <RunHelp places={tool.runsOn} />
      <h2>{t('tool.works')}</h2>
      {tool.triedBy?.length ? (
        <ul>
          {tool.triedBy.map(({ who, on, when }) => (
            <li key={who + on}>{rich('tool.tried', { who: <a href={`https://github.com/${who}`}>{who}</a>, on, when })}</li>
          ))}
        </ul>
      ) : (
        <p>{rich('tool.untried', { add: <a href={editFile(id)}>{t('tool.addName')}</a> })}</p>
      )}

      <h2>{t('tool.findWhen')}</h2>
      <ul lang={inEnglish}>{tool.solves.map((text) => <li key={text}><a href={search(text)}>{text}</a></li>)}</ul>

      {similar.length > 0 && (
        <>
          <h2>{t('tool.similar')}</h2>
          <ul>
            {similar.map((other) => (
              <li key={other}><a href={link(`tool/${other}/`)}>{written.get(other)!.name}</a>: <span lang={inEnglish}>{written.get(other)!.about}</span></li>
            ))}
          </ul>
        </>
      )}

      {tool.repo && <Badge id={id} />}
    </article>
  );
}
