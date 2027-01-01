import { RunHelp } from './RunHelp';
import { useText } from './language';
import type { Tool } from './tools';

function LastUpdated({ updated }: { updated?: string }) {
  const { lang, t, rich } = useText();
  if (!updated || !/^\d{4}-(0[1-9]|1[0-2])$/.test(updated)) return null;
  const [year, month] = updated.split('-').map(Number);
  const now = new Date();
  // Only the month is known: do not mark the anniversary month as over a year old.
  const old = (now.getUTCFullYear() - year) * 12 + now.getUTCMonth() + 1 - month > 12;
  return <span className={old ? 'old-update' : undefined}>
    {rich('result.updated', { date: (
      <time dateTime={updated}>
        {new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${updated}-01T00:00:00Z`))}
      </time>
    ) })}
    {old && ` ${t('result.old')}`}
  </span>;
}

export function ToolRow({ tool }: { tool: Tool }) {
  const { lang, t, link, inEnglish } = useText();
  const github = `https://github.com/${tool.repo}`;
  return (
    <li>
      <h3><a href={tool.id ? link(`tool/${tool.id}/`) : github}>{tool.name}</a></h3>
      <p dir="auto" lang={inEnglish}>{tool.about}</p>
      <p className="quiet">
        {t('result.runsOn', { places: tool.runsOn.map((place) => t(`place.${place}`)).join(', ') })}{' '}
        {tool.stars > 0 && `${t('result.stars', { count: new Intl.NumberFormat(lang, { notation: 'compact' }).format(tool.stars) })} `}
        <LastUpdated updated={tool.updated} />{' '}
        {!tool.id && <>{t('result.unchecked')} <a href={link(`add/?repo=${tool.repo}`)}>{t('result.writeUp')}</a></>}
      </p>
      <RunHelp places={tool.runsOn} />
    </li>
  );
}
