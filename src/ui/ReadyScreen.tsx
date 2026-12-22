import { useEffect } from 'react';
import { filmLabel, stepLabel, type Profile } from '../domain/profile';
import type { Session } from '../session';
import { BigTime } from './BigTime';
import { nextLine } from './RunScreen';

interface Props {
  session: Session;
  profile: Profile;
  onStart: () => void;
  onBack: () => void;
}

export function ReadyScreen({ session, profile, onStart, onBack }: Props) {
  useEffect(() => session.endSoundTest, [session]);
  const name = stepLabel(profile, 0);

  return (
    <main className="tank">
      <header className="tank-head">
        <button className="button button-quiet" onClick={onBack}>
          Films
        </button>
        <p className="tank-film">{filmLabel(profile)}</p>
      </header>
      <div className="tank-body tank-ready">
        <h1>{name}</h1>
        <BigTime seconds={profile.steps[0].seconds} />
        <p className="tank-line numerals">{nextLine(profile, 1)}</p>
      </div>
      <button className="button button-wide" onClick={session.testSounds}>
        Test sounds
      </button>
      <button
        className="button button-ink button-large"
        onClick={() => {
          session.dispatch({ type: 'start', profile });
          onStart();
        }}
      >
        Start {name}
      </button>
    </main>
  );
}
