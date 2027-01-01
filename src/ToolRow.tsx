import { RunHelp } from './RunHelp';
import { page } from './links';
import type { Tool } from './tools';

const short = new Intl.NumberFormat('en', { notation: 'compact' });

const monthName = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function LastUpdated({ updated }: { updated?: string }) {
  if (!updated || !/^\d{4}-(0[1-9]|1[0-2])$/.test(updated)) return null;
  const [year, month] = updated.split('-').map(Number);
  const now = new Date();
  // Only the month is known: do not mark the anniversary month as over a year old.
  const old = (now.getUTCFullYear() - year) * 12 + now.getUTCMonth() + 1 - month > 12;
  return <span className={old ? 'old-update' : undefined}>
    Updated in <time dateTime={updated}>{monthName.format(new Date(`${updated}-01T00:00:00Z`))}</time>.
    {old && ' Over a year ago.'}
  </span>;
}

export function ToolRow({ tool }: { tool: Tool }) {
  const github = `https://github.com/${tool.repo}`;
  return (
    <li>
      <h3><a href={tool.id ? page(`tool/${tool.id}/`) : github}>{tool.name}</a></h3>
      <p dir="auto">{tool.about}</p>
      <p className="quiet">
        Runs on: {tool.runsOn.join(', ')}.{' '}
        {tool.stars > 0 && `${short.format(tool.stars)} stars. `}
        <LastUpdated updated={tool.updated} />{' '}
        {!tool.id && <>Found on GitHub, not checked by us. <a href={page(`add/?repo=${tool.repo}`)}>Write it up</a></>}
      </p>
      <RunHelp places={tool.runsOn} />
    </li>
  );
}
