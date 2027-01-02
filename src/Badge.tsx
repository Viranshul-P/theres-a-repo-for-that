import { useState } from 'react';
import { useText } from './language';
import { badgeMarkdown, page } from './links';

/** The badge for a project's README, with the Markdown to copy. */
export function Badge({ id }: { id: string }) {
  const { t } = useText();
  const [said, setSaid] = useState<'' | 'badge.copied' | 'badge.failed'>('');
  const markdown = badgeMarkdown(id);
  const copy = () =>
    navigator.clipboard.writeText(markdown).then(
      () => setSaid('badge.copied'),
      () => setSaid('badge.failed'),
    );
  return (
    <>
      <h2>{t('badge.heading')}</h2>
      <p>{t('badge.lead')}</p>
      <p><img src={page('badge.svg')} width="200" height="28" alt="Listed on There's a Repo for That" /></p>
      <pre className="markdown"><code>{markdown}</code></pre>
      <p>
        <button type="button" onClick={copy}>{t('badge.copy')}</button> <span role="status" className="quiet">{said && t(said)}</span>
      </p>
    </>
  );
}
