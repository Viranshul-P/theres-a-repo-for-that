import { useState } from 'react';
import { badgeMarkdown, page } from './links';

/** The badge for a project's README, with the Markdown to copy. */
export function Badge({ id }: { id: string }) {
  const [said, setSaid] = useState('');
  const markdown = badgeMarkdown(id);
  const copy = () =>
    navigator.clipboard.writeText(markdown).then(
      () => setSaid('Copied'),
      () => setSaid('Could not copy. Select the text and copy it yourself.'),
    );
  return (
    <>
      <h2>Is this your project?</h2>
      <p>Show people where to find the steps: put this badge in your README.</p>
      <p><img src={page('badge.svg')} width="200" height="28" alt="Listed on There's a Repo for That" /></p>
      <pre className="markdown"><code>{markdown}</code></pre>
      <p>
        <button type="button" onClick={copy}>Copy the Markdown</button> <span role="status" className="quiet">{said}</span>
      </p>
    </>
  );
}
