import { useEffect, useState } from 'react';
import { useText } from '../language';
import { addFile } from '../links';
import { GROUPS, PLACES, written, type Group, type Place } from '../tools';

const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
export const readRepo = (text: string) =>
  text.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?([\w-]+\/[\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i)?.[1] ?? '';
export const makeId = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function AddTool() {
  const { t, inEnglish } = useText();
  const [link, setLink] = useState('');
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [solves, setSolves] = useState('');
  const [group, setGroup] = useState<Group | ''>('');
  const [steps, setSteps] = useState('');
  const [runsOn, setRunsOn] = useState<Place[]>([]);

  useEffect(() => {
    const repo = readRepo(new URLSearchParams(location.search).get('repo') ?? '');
    if (!repo) return;
    setLink(`https://github.com/${repo}`);
    setName(repo.split('/')[1]);
  }, []);

  const repo = readRepo(link);
  const id = makeId(name);
  const known = [...written].find(([key, tool]) => key === id || tool.repo?.toLowerCase() === repo.toLowerCase() && repo);
  const problem =
    link && !repo ? t('add.badLink')
    : known ? t('add.listed', { name: known[1].name })
    : name && !id ? t('add.badName')
    : '';
  const tool = { name: name.trim(), repo, about: about.trim(), group, solves: lines(solves), runsOn, steps: lines(steps) };
  const ready = !problem && repo && id && tool.about && group && tool.solves.length && runsOn.length && tool.steps.length;

  return (
    <article className="wide">
      <h1>{t('add.title')}</h1>
      <p className="lead">{t('add.lead')}</p>
      {inEnglish && <p>{t('add.english')}</p>}
      <form className="fields" onSubmit={(event) => {
        event.preventDefault();
        if (ready) location.href = addFile(id, JSON.stringify(tool, null, 2) + '\n');
      }}>
        <label>{t('add.link')}<input required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/owner/name" /></label>
        <label>{t('add.name')}<input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
        {problem && <p className="watch" role="alert">{problem}</p>}
        <label>{t('add.what')}<textarea required maxLength={200} rows={2} value={about} onChange={(e) => setAbout(e.target.value)} /></label>
        <label>
          {t('add.solves')}
          <small>{t('add.solvesHint')}</small>
          <textarea required rows={4} value={solves} onChange={(e) => setSolves(e.target.value)} />
        </label>
        <label>
          {t('add.topic')}
          <select required value={group} onChange={(e) => setGroup(e.target.value as Group)}>
            <option value="" disabled>{t('add.choose')}</option>
            {GROUPS.map((name) => <option key={name} value={name}>{t(`group.${name}`)}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>{t('add.where')}</legend>
          {PLACES.map((place) => (
            <label key={place}>
              <input type="checkbox" checked={runsOn.includes(place)}
                onChange={(e) => setRunsOn(PLACES.filter((p) => (p === place ? e.target.checked : runsOn.includes(p))))} />
              {t(`place.${place}`)}
            </label>
          ))}
        </fieldset>
        <label>
          {t('add.steps')}
          <small>{t('add.stepsHint')}</small>
          <textarea required rows={4} value={steps} onChange={(e) => setSteps(e.target.value)} />
        </label>
        <button disabled={!ready}>{t('add.continue')}</button>
        <p className="quiet">{t('add.after')}</p>
      </form>
    </article>
  );
}
