import { RunHelp } from './RunHelp';
import { page } from './links';
import type { Tool } from './tools';

const short = new Intl.NumberFormat('en', { notation: 'compact' });

export function ToolRow({ tool }: { tool: Tool }) {
  const github = `https://github.com/${tool.repo}`;
  return (
    <li>
      <h3><a href={tool.id ? page(`tool/${tool.id}/`) : github}>{tool.name}</a></h3>
      <p dir="auto">{tool.about}</p>
      <p className="quiet">
        Runs on: {tool.runsOn.join(', ')}.{' '}
        {tool.stars > 0 && `${short.format(tool.stars)} stars. `}
        {!tool.id && <>Found on GitHub, not checked by us. <a href={page(`add/?repo=${tool.repo}`)}>Write it up</a></>}
      </p>
      <RunHelp places={tool.runsOn} />
    </li>
  );
}
