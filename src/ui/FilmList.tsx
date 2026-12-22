import type { CSSProperties } from 'react';
import { EXAMPLE_ID } from '../domain/presets';
import { filmLabel, formatTime, stepCount, type Profile } from '../domain/profile';
import type { Position, Run } from '../domain/run';
import { entryTitle, timelineOf, totalSeconds } from '../domain/timeline';
import { liquidOf } from './colours';

interface Props {
  profiles: Profile[];
  live: { run: Run; position: Position } | null;
  onDevelop: (profile: Profile) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
  onOpenRun: () => void;
}

export const timesNote = (hasExample: boolean) =>
  `${hasExample ? 'The example times are for ID-11 stock at 20°C. ' : ''}Check every time against your chemistry's own instructions.`;

function liveSummary(run: Run, position: Position) {
  if (position.phase === 'done') return 'Finished';
  const time = formatTime(Math.ceil(position.remaining / 1000));
  const title = entryTitle(run.profile, position.entry);
  return position.phase === 'paused' ? `${title}, paused at ${time}` : `${title}, ${time} left`;
}

function liveColour(position: Position) {
  if (position.phase === 'done') return 'transparent';
  const { entry } = position;
  return liquidOf(entry.kind === 'step' ? entry.step : entry.next);
}

export function FilmList({ profiles, live, onDevelop, onEdit, onCreate, onOpenRun }: Props) {
  return (
    <main className="page">
      <h1>Films</h1>

      {live && (
        <button
          className="live"
          style={{ '--liquid': liveColour(live.position) } as CSSProperties}
          onClick={onOpenRun}
        >
          <span className="live-film">{filmLabel(live.run.profile)}</span>
          <span className="live-step numerals">{liveSummary(live.run, live.position)}</span>
          <span className="live-action">Go to the timer</span>
        </button>
      )}

      {profiles.length === 0 ? (
        <p className="empty">Add a film, give each step its time, then start the timer when you pour.</p>
      ) : (
        <ul className="films">
          {profiles.map((profile) => (
            <li key={profile.id}>
              <h2>{filmLabel(profile)}</h2>
              <div className="film-strip" aria-hidden="true">
                {timelineOf(profile).map((entry) => (
                  <span
                    key={entry.begin}
                    style={{
                      flexGrow: entry.seconds,
                      background: entry.kind === 'step' ? liquidOf(entry.step) : undefined,
                    }}
                  />
                ))}
              </div>
              <div className="film-row">
                {profile.steps.length === 0 ? (
                  <p>No steps yet</p>
                ) : (
                  <p className="numerals">
                    {formatTime(totalSeconds(profile))}, <span className="nowrap">{stepCount(profile.steps)}</span>
                  </p>
                )}
                <button className="button" aria-label={`Edit ${filmLabel(profile)}`} onClick={() => onEdit(profile.id)}>
                  Edit
                </button>
                {profile.steps.length > 0 && (
                  <button
                    className="button button-ink"
                    aria-label={`Develop ${filmLabel(profile)}`}
                    onClick={() => onDevelop(profile)}
                  >
                    Develop
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <button className="button button-wide" onClick={onCreate}>
        New film
      </button>
      {profiles.length > 0 && (
        <p className="note">{timesNote(profiles.some((profile) => profile.id === EXAMPLE_ID))}</p>
      )}
    </main>
  );
}
