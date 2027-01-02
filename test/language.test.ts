import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import english from '../languages/en.json';
import { App } from '../src/App';
import { LANGUAGES, lookup, splitLanguage } from '../src/language';
import { page, searchFor } from '../src/links';
import { GROUPS, PLACES } from '../src/tools';

const render = (path: string) => renderToStaticMarkup(createElement(App, { path: page(path) }));

it('shows English when a translation is missing or unusable', () => {
  expect(lookup({}, 'search.more')).toBe('Show more');
  expect(lookup(undefined, 'search.more')).toBe('Show more');
  expect(lookup({ 'search.more': '  ' }, 'search.more')).toBe('Show more');
  expect(lookup({ 'search.more': 5 as unknown as string }, 'search.more')).toBe('Show more');
  expect(lookup({ 'search.count': 'no number here' }, 'search.count')).toBe(english['search.count']);
  expect(lookup({ 'search.more': 'और' }, 'search.more')).toBe('और');
});

it('has English words for every group and place', () => {
  for (const group of GROUPS) expect(english).toHaveProperty([`group.${group}`], group);
  for (const place of PLACES) expect(english).toHaveProperty([`place.${place}`], place);
});

// A new file in languages/ is checked by these without any change here.
it.each(Object.keys(LANGUAGES))('%s.json has a usable name, known keys and the right placeholders', (code) => {
  expect(Intl.getCanonicalLocales(code)).toEqual([code]);
  for (const [key, text] of Object.entries(LANGUAGES[code])) {
    if (key === 'name' || key === 'dir') continue;
    expect(english).toHaveProperty([key]);
    if (text) expect(lookup(LANGUAGES[code], key as keyof typeof english), key).toBe(text);
  }
});

it('reads the language from the address', () => {
  expect(splitLanguage('hi/tool/anki/')).toEqual(['hi', 'tool/anki/']);
  expect(splitLanguage('hi')).toEqual(['hi', '']);
  expect(splitLanguage('tool/anki/')).toEqual(['en', 'tool/anki/']);
  expect(splitLanguage('constructor/')).toEqual(['en', 'constructor/']);
  expect(searchFor('a b', 'Linux', 'hi')).toBe(`${page()}hi/?q=a%20b&on=Linux`);
});

it('keeps visitors in their language and offers the others', () => {
  const html = render('hi/browse/');
  expect(html).toContain(LANGUAGES.hi['browse.heading']);
  expect(html).toContain(`href="${page()}hi/requests/"`);
  expect(html).toContain(`href="${page()}browse/" lang="en"`);
  expect(render('browse/')).toContain(`href="${page()}hi/browse/" lang="hi"`);
  expect(render('browse/')).toContain('Browse by topic');
});
