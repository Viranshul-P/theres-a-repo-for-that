import { useText } from '../language';
import { GROUPS, written } from '../tools';

const anchor = (group: string) => group.toLowerCase().replace(/[^a-z]+/g, '-');

export function Browse() {
  const { t, rich, link, inEnglish } = useText();
  const tools = [...written].sort(([, a], [, b]) => a.name.localeCompare(b.name));
  return (
    <article className="wide">
      <h1>{t('browse.heading')}</h1>
      <p className="lead">{rich('browse.lead', { search: <a href={link()}>{t('browse.search')}</a> })}</p>
      <ul className="groups">{GROUPS.map((group) => <li key={group}><a href={`#${anchor(group)}`}>{t(`group.${group}`)}</a></li>)}</ul>
      {GROUPS.map((group) => (
        <section key={group} id={anchor(group)}>
          <h2>{t(`group.${group}`)}</h2>
          <ul className="plain">
            {tools.filter(([, tool]) => tool.group === group).map(([id, tool]) => (
              <li key={id}><a href={link(`tool/${id}/`)}>{tool.name}</a> <span lang={inEnglish}>{tool.about}</span></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="missing">{rich('browse.missing', { add: <a href={link('add/')}>{t('nav.add')}</a> })}</p>
    </article>
  );
}
