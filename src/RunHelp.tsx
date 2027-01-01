import type { Place } from './tools';

const help = {
  'command line': 'Open the Terminal app on your computer and type commands to use this tool.',
  'your own server': 'You set up and look after the tool on a computer you own or rent. Keep that computer running while people use the tool.',
};

export function RunHelp({ places }: { places: Place[] }) {
  return (Object.keys(help) as (keyof typeof help)[]).map((place) => places.includes(place) && (
    <details key={place}>
      <summary>What does “{place}” mean?</summary>
      <p>{help[place]}</p>
    </details>
  ));
}
