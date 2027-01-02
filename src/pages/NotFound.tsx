import { useText } from '../language';

export function NotFound() {
  const { t, rich, link } = useText();
  return (
    <article className="wide">
      <h1>{t('missing.heading')}</h1>
      <p>{rich('missing.moved', { search: <a href={link()}>{t('missing.search')}</a> })}</p>
    </article>
  );
}
