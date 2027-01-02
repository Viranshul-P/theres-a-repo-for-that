import { useEffect, useState } from 'react';
import { useText } from '../language';
import { GITHUB, REPO, askFor } from '../links';

type Issue = { number: number; title: string; html_url: string; assignee: { login: string } | null; reactions: { '+1': number } };

export function Requests() {
  const { t, rich } = useText();
  const [issues, setIssues] = useState<Issue[] | 'loading' | 'failed'>('loading');
  useEffect(() => {
    fetch(`https://api.github.com/repos/${REPO}/issues?labels=wanted&state=open&sort=reactions-%2B1&per_page=50`)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(setIssues, () => setIssues('failed'));
  }, []);
  const all = <a href={`${GITHUB}/issues?q=is%3Aopen+label%3Awanted+sort%3Areactions-%2B1-desc`}>{t('requests.all')}</a>;

  return (
    <article className="wide">
      <h1>{t('requests.title')}</h1>
      <p className="lead">{t('requests.lead')}</p>
      <p><a className="button" href={askFor('')}>{t('requests.ask')}</a></p>
      {issues === 'loading' ? <p role="status">{t('requests.loading')}</p>
        : issues === 'failed' ? <p role="alert">{rich('requests.failed', { all })}</p>
        : !issues.length ? <p>{t('requests.empty')}</p>
        : (
          <ol className="results">
            {issues.map((issue) => (
              <li key={issue.number}>
                <h3><a href={issue.html_url}>{issue.title}</a></h3>
                <p className="quiet">
                  {issue.reactions['+1'] === 1 ? `${t('requests.one')} ` : issue.reactions['+1'] > 1 && `${t('requests.many', { count: issue.reactions['+1'] })} `}
                  {issue.assignee ? t('requests.taken', { name: issue.assignee.login }) : t('requests.free')}
                </p>
              </li>
            ))}
          </ol>
        )}
      {Array.isArray(issues) && issues.length > 0 && <p>{rich('requests.vote', { all })}</p>}
    </article>
  );
}
