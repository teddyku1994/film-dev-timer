import type { CueKind } from '@/audio/cues';
import { Icon } from '@/ui/atoms/icon';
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
      <ul className="rows">
        {SOUNDS.map(([label, kinds]) => (
          <li key={label}>
            <button className="row" onClick={() => onPlay(kinds)}>
              <span>{label}</span>
              <Icon name="play" />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
