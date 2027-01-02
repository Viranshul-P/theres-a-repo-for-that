export const REPO = 'Viranshul-P/theres-a-repo-for-that';
export const GITHUB = `https://github.com/${REPO}`;

const BASE = import.meta.env.BASE_URL;

/** A page of this site, such as page('tool/anki/'). Pages in other languages live in a folder: hi/tool/anki/. */
export const page = (path = '', lang = 'en') => BASE + (lang === 'en' ? '' : `${lang}/`) + path;
/** Where the site is published. A README needs the full address. */
export const SITE = 'https://viranshul-p.github.io';
export const badgeMarkdown = (id: string) =>
  `[![Listed on There's a Repo for That](${SITE}${page('badge.svg')})](${SITE}${page(`tool/${id}/`)})`;
export const searchFor = (question: string, device = '', lang = 'en') =>
  `${page('', lang)}?q=${encodeURIComponent(question)}${device && `&on=${device}`}`;
export const askFor = (question: string) =>
  `${GITHUB}/issues/new?template=1-ask-for-a-tool.yml&title=${encodeURIComponent(question)}&want=${encodeURIComponent(question)}`;
/** Opens GitHub's editor with the file filled in. GitHub makes the fork and the pull request. */
export const addFile = (id: string, text: string) =>
  `${GITHUB}/new/main?filename=${encodeURIComponent(`tools/${id}.json`)}&value=${encodeURIComponent(text)}`;
export const editFile = (id: string) => `${GITHUB}/edit/main/tools/${id}.json`;
