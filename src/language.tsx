import { createContext, Fragment, useContext, type ReactNode } from 'react';
import english from '../languages/en.json';
import { page, searchFor } from './links';

/** One file in languages/ is one language. The file name is its code, such as "hi". */
export const LANGUAGES = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, string>>('../languages/*.json', { eager: true, import: 'default' }))
    .map(([path, words]) => [path.replace(/^.*\/|\.json$/g, ''), words]),
);

export type Key = keyof typeof english;

const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();

/** The translation, or English when it is missing, empty, or has lost or renamed a {placeholder}. */
export function lookup(words: Record<string, string> | undefined, key: Key): string {
  const own = words?.[key];
  return typeof own === 'string' && own.trim() && holes(own) === holes(english[key]) ? own : english[key];
}

/** "hi/tool/anki/" is the page "tool/anki/" in Hindi. An address without a language code is in English. */
export function splitLanguage(path: string): [lang: string, rest: string] {
  const [first, ...others] = path.split('/');
  return first !== 'en' && Object.hasOwn(LANGUAGES, first) ? [first, others.join('/')] : ['en', path];
}

export const Language = createContext('en');

export function useText() {
  const lang = useContext(Language);
  const t = (key: Key, values: Record<string, string | number> = {}) =>
    lookup(LANGUAGES[lang], key).replace(/\{(\w+)\}/g, (hole, name) => String(values[name] ?? hole));
  return {
    lang,
    t,
    /** Like t, for sentences with a link or another element inside. */
    rich: (key: Key, values: Record<string, ReactNode>) =>
      lookup(LANGUAGES[lang], key).split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 ? values[part] : part}</Fragment>),
    link: (path = '') => page(path, lang),
    search: (question: string, device = '') => searchFor(question, device, lang),
    /** Marks text that is only in English, so screen readers say it correctly on other pages. */
    inEnglish: lang === 'en' ? undefined : 'en',
  };
}
