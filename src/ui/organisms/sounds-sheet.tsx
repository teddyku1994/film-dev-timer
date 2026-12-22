import type { CueKind } from '@/audio/cues';
import { Icon } from '@/ui/atoms/icon';
import { ListRow } from '@/ui/molecules/list-row';
import { Sheet } from '@/ui/molecules/sheet';

const SOUNDS: [string, CueKind[]][] = [
  ['Next: pour or step starts', ['next']],
  ['Start agitating', ['agitate-start']],
  ['Stop agitating', ['agitate-stop']],
  ['Almost over', ['tick', 'tick', 'tick']],
  ['Finished', ['finished']],
];

interface Props {
  onPlay: (kinds: CueKind[]) => void;
  onClose: () => void;
}

export function SoundsSheet({ onPlay, onClose }: Props) {
  return (
    <Sheet title="Test sounds" onClose={onClose}>
      <ul className="divide-y">
        {SOUNDS.map(([label, kinds]) => (
          <li key={label}>
            <ListRow label={label} onClick={() => onPlay(kinds)}>
              <Icon name="play" />
            </ListRow>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
