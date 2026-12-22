import type { CueKind } from '../audio/cues';
import { Dialog } from './Dialog';

const SOUNDS: [string, CueKind[]][] = [
  ['Step starts', ['step-start']],
  ['Start agitating', ['agitate-start']],
  ['Stop agitating', ['agitate-stop']],
  ['Step almost over', ['tick', 'tick', 'last-tick', 'last-tick', 'last-tick']],
  ['Pour', ['pour']],
  ['Pour almost over', ['pour-tick', 'pour-tick', 'pour-tick']],
  ['Finished', ['finished']],
];

interface Props {
  onPlay: (kinds: CueKind[]) => void;
  onClose: () => void;
}

export function SoundsDialog({ onPlay, onClose }: Props) {
  return (
    <Dialog title="Test sounds" onClose={onClose}>
      <div className="sounds">
        {SOUNDS.map(([label, kinds]) => (
          <button className="button" key={label} onClick={() => onPlay(kinds)}>
            {label}
          </button>
        ))}
        <button className="button button-ink" onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  );
}
