import { useEffect, useState } from 'react';
import { filmLabel, stepLabel, type Profile } from '../domain/profile';
import type { Session } from '../session';
import { BigTime } from './BigTime';
import { nextLine } from './RunScreen';
import { SoundsDialog } from './SoundsDialog';

interface Props {
  session: Session;
  profile: Profile;
  onStart: () => void;
  onBack: () => void;
}

export function ReadyScreen({ session, profile, onStart, onBack }: Props) {
  useEffect(() => session.endSoundTest, [session]);
  const [isTesting, setIsTesting] = useState(false);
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
      <button className="button button-wide" onClick={() => setIsTesting(true)}>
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
      {isTesting && <SoundsDialog onPlay={session.testSounds} onClose={() => setIsTesting(false)} />}
    </main>
  );
}
