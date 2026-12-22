import type { Profile } from '@/domain/profile';
import { Sheet } from '@/ui/molecules/sheet';
import { TextField } from '@/ui/molecules/text-field';

interface Props {
  profile: Profile;
  isNew: boolean;
  onChange: (change: Partial<Profile>) => void;
  onDelete: () => void;
  onClose: () => void;
}

export function DetailsSheet({ profile, isNew, onChange, onDelete, onClose }: Props) {
  return (
    <Sheet title={isNew ? 'New film' : 'Film details'} startTyping={isNew} onClose={onClose}>
      <TextField
        label="Film name"
        value={profile.name}
        placeholder="e.g. HP5 Plus at 400"
        maxLength={60}
        onChange={(name) => onChange({ name })}
      />
      <label className="line-field line-notes">
        Notes
        <textarea
          className="field"
          rows={4}
          value={profile.notes ?? ''}
          placeholder="Anything to remember for next time"
          maxLength={1000}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
      </label>
      {!isNew && (
        <button className="button button-delete" onClick={onDelete}>
          Delete film
        </button>
      )}
    </Sheet>
  );
}
