import { useText } from './language';
import type { Place } from './tools';

const NEED_HELP = ['command line', 'your own server'] as const;

export function RunHelp({ places }: { places: Place[] }) {
  const { t } = useText();
  return NEED_HELP.map((place) => places.includes(place) && (
    <details key={place}>
      <summary>{t('help.question', { place: t(`place.${place}`) })}</summary>
      <p>{t(`help.${place}`)}</p>
    </details>
  ));
}
