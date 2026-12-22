import { filmLabel, type Profile } from '../domain/profile';
import type { Session } from '../session';

interface Props {
  session: Session;
  profile: Profile;
  onBack: () => void;
}

export function DoneScreen({ session, profile, onBack }: Props) {
  return (
    <main className="tank">
      <div className="tank-body">
        <h1>Finished</h1>
        <p className="tank-line">{filmLabel(profile)} has been through all its steps.</p>
      </div>
      <button className="button" onClick={() => session.dispatch({ type: 'start-over' })}>
        Start over
      </button>
      <button
        className="button button-main"
        onClick={() => {
          session.dispatch({ type: 'stop' });
          onBack();
        }}
      >
        Back to films
      </button>
    </main>
  );
}
