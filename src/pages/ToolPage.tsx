import { Badge } from '../Badge';
import { RunHelp } from '../RunHelp';
import { editFile, page, searchFor } from '../links';
import { similarTools } from '../similar';
import { written } from '../tools';

export function ToolPage({ id }: { id: string }) {
  const tool = written.get(id)!;
  const similar = similarTools(id, written);
  return (
    <article className="wide tool">
      <h1>{tool.name}</h1>
      <p className="lead">{tool.about}</p>
      {tool.repo ? (
        <p>
          {tool.site && <a className="button" href={tool.site}>Open the website</a>}
          <a className={tool.site ? undefined : 'button'} href={`https://github.com/${tool.repo}`}>See it on GitHub</a>
        </p>
      ) : (
        <>
          <iframe
            title={tool.name} src={page(`made/${id}/index.html`)}
            sandbox="allow-scripts allow-downloads" allow="clipboard-write" referrerPolicy="no-referrer"
          />
          <p className="quiet">Made here by volunteers. It runs on your device and cannot use the internet, so what you put in stays with you.</p>
        </>
      )}

      <h2>How to use it</h2>
      <ol className="steps">{tool.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {tool.watchOut && <p className="watch"><strong>Good to know.</strong> {tool.watchOut}</p>}

      <h2>Runs on</h2>
      <p>{tool.runsOn.join(', ')}</p>

      <RunHelp places={tool.runsOn} />
      <h2>Does it work?</h2>
      {tool.triedBy?.length ? (
        <ul>
          {tool.triedBy.map(({ who, on, when }) => (
            <li key={who + on}><a href={`https://github.com/${who}`}>{who}</a> followed these steps on {on} in {when}.</li>
          ))}
        </ul>
      ) : (
        <p>Nobody has tried these steps for us yet. <a href={editFile(id)}>Tried them? Add your name</a></p>
      )}

      <h2>People find this when they want to</h2>
      <ul>{tool.solves.map((text) => <li key={text}><a href={searchFor(text)}>{text}</a></li>)}</ul>

      {similar.length > 0 && (
        <>
          <h2>Similar tools</h2>
          <ul>
            {similar.map((other) => (
              <li key={other}><a href={page(`tool/${other}/`)}>{written.get(other)!.name}</a>: {written.get(other)!.about}</li>
            ))}
          </ul>
        </>
      )}

      {tool.repo && <Badge id={id} />}
    </article>
  );
}
