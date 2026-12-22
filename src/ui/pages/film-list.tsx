import { EXAMPLE_ID } from '@/domain/presets';
import { chemistryLine, filmLabel, formatTime, stepCount, type Profile } from '@/domain/profile';
import { secondsLeft, type Position, type Run } from '@/domain/run';
import { entryTitle, totalSeconds } from '@/domain/timeline';
import { Icon } from '@/ui/atoms/icon';

interface Props {
  profiles: Profile[];
  live: { run: Run; position: Position } | null;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onOpenRun: () => void;
  onStop: () => void;
}

export const timesNote = (hasExample: boolean) =>
  `${hasExample ? 'The example times are for ID-11 stock at 20°C. ' : ''}Check every time against your chemistry's own instructions.`;

function liveSummary(run: Run, position: Position) {
  if (position.phase === 'done') return 'Finished';
  const time = formatTime(secondsLeft(position));
  const title = entryTitle(run.profile, position.entry);
  return position.phase === 'paused' ? `${title}, paused at ${time}` : `${title}, ${time} left`;
}

/** The chemistry of the first step that has any, which is normally the developer. */
const mainChemistry = (profile: Profile) => profile.steps.map(chemistryLine).find(Boolean);

export function FilmList({ profiles, live, onOpen, onCreate, onOpenRun, onStop }: Props) {
  return (
    <main className="screen">
      <h1 className="list-title">Films</h1>

      {profiles.length === 0 ? (
        <p className="empty">Add a film, give each step its time, then start the timer when you pour.</p>
      ) : (
        <>
          <ul className="films">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <button className="film" onClick={() => onOpen(profile.id)}>
                  <span className="film-name">{filmLabel(profile)}</span>
                  {profile.steps.length > 0 && (
                    <span className="film-time">{formatTime(totalSeconds(profile))}</span>
                  )}
                  <span className="film-chemistry">{mainChemistry(profile)}</span>
                  <span className="film-facts">
                    {profile.steps.length > 0 ? stepCount(profile.steps) : 'No steps yet'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="note">{timesNote(profiles.some((profile) => profile.id === EXAMPLE_ID))}</p>
        </>
      )}

      <div className="dock">
        {live && (
          <div className="live-row">
            <button className="live" onClick={onOpenRun}>
              <span className="live-text">
                <span className="live-film">{filmLabel(live.run.profile)}</span>
                <span className="live-step">{liveSummary(live.run, live.position)}</span>
              </span>
              <span className="live-action">Open</span>
            </button>
            {live.position.phase !== 'done' && (
              <button className="round-button live-stop" aria-label="Stop the timer" onClick={onStop}>
                <Icon name="stop" />
              </button>
            )}
          </div>
        )}
        <button className="button new-film" onClick={onCreate}>
          <Icon name="plus" />
          New film
        </button>
      </div>
    </main>
  );
}
