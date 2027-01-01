export const PLACES = [
  'Windows', 'Mac', 'Linux', 'Android', 'iPhone', 'web browser', 'browser extension', 'command line', 'your own server',
] as const;
export type Place = (typeof PLACES)[number];

export const GROUPS = [
  'Files and sharing', 'Photos and drawing', 'Video and sound', 'Documents and reading',
  'Notes and studying', 'Your computer', 'Privacy and safety', 'Home, money and habits',
] as const;
export type Group = (typeof GROUPS)[number];

/** One file in tools/. The file name is its address on the site. */
export type ToolFile = {
  name: string;
  /** owner/name on GitHub. Left out for tools made here, which live in public/made/<file name>/. */
  repo?: string;
  /** The official website, for people who do not use GitHub. */
  site?: string;
  about: string;
  /** Where it is listed on the Browse page. */
  group: Group;
  /** What a person would type, in plain words. Search uses these the most. */
  solves: string[];
  runsOn: Place[];
  steps: string[];
  watchOut?: string;
  /** People who followed the steps and saw them work. */
  triedBy?: { who: string; on: string; when: string }[];
};

/** Anything search can find: a tool someone wrote up, or a line of data/github.json. */
export type Tool = {
  key: string;
  name: string;
  about: string;
  runsOn: Place[];
  stars: number;
  /** Month of the last change on GitHub, when known (YYYY-MM). */
  updated?: string;
  repo?: string;
  topics?: string[];
  /** Only on tools with their own page. */
  id?: string;
  solves?: string[];
};

export type Collected = Omit<Tool, 'key' | 'name' | 'id' | 'solves'> & { repo: string; updated: string };

const files = import.meta.glob<ToolFile>('../tools/*.json', { eager: true, import: 'default' });

export const written = new Map(
  Object.entries(files).map(([path, tool]) => [path.replace(/^.*\/|\.json$/g, ''), tool]),
);

export const DEVICES = ['Windows', 'Mac', 'Linux', 'Android', 'iPhone'] as const;
export type Device = (typeof DEVICES)[number];

/** Tools in the web browser run on every device. Browser extensions and the command line are for computers. */
export function runsFor(tool: Pick<Tool, 'runsOn'>, device: Device): boolean {
  const phone = device === 'Android' || device === 'iPhone';
  return tool.runsOn.some((place) =>
    place === device || place === 'web browser' || (!phone && place === 'browser extension')
    // Many command line projects only say that they are one, so do not hide those.
    || (!phone && place === 'command line' && !tool.runsOn.some((other) => (DEVICES as readonly Place[]).includes(other))));
}

/** Joins the written-up tools with the ones collected from GitHub, without listing any tool twice. */
export function joinTools(collected: Collected[]): Tool[] {
  const byRepo = new Map(collected.map((tool) => [tool.repo.toLowerCase(), tool]));
  const mine = [...written].map(([id, tool]): Tool => {
    const github = byRepo.get(tool.repo?.toLowerCase() ?? '');
    if (github) byRepo.delete(github.repo.toLowerCase());
    return { ...tool, key: id, id, stars: github?.stars ?? 0, topics: github?.topics, updated: github?.updated };
  });
  return [...mine, ...[...byRepo.values()].map((tool) => ({ ...tool, key: tool.repo, name: tool.repo.split('/')[1] }))];
}
