import { useEffect, useState, useSyncExternalStore } from 'react';
import { filmLabel, newId, type Profile } from '../domain/profile';
import { isReady } from '../domain/run';
import type { Session } from '../session';
import type { Notice } from '../storage';
import { ConfirmDialog } from './ConfirmDialog';
import { FilmEditor } from './FilmEditor';
import { FilmList } from './FilmList';
import { RunScreen } from './RunScreen';
import { usePosition } from './usePosition';
import { useRoute } from './useRoute';
import { useWakeLock } from './useWakeLock';

const NOTICES: Record<Notice, string> = {
  'films-unreadable':
    'Some saved films could not be read. Any that could are listed here, and the original data is still kept on this phone.',
  'run-unreadable':
    'The last run could not be read, so it was not picked up again. The original data is still kept on this phone.',
  'not-saving': 'Changes are not being saved on this phone. They will be gone when you close the app.',
};

interface Props {
  session: Session;
  savedProfiles: Profile[];
  saveProfiles: (profiles: Profile[]) => void;
  notices: Notice[];
  onDismissNotice: (notice: Notice) => void;
}

export function App({ session, savedProfiles, saveProfiles, notices, onDismissNotice }: Props) {
  const { run, sound } = useSyncExternalStore(session.subscribe, session.getState);
  const position = usePosition(run);
  const { route, openRun, openFilm, back } = useRoute();
  const [profiles, setProfiles] = useState(savedProfiles);
  const [replacing, setReplacing] = useState<Profile | null>(null);
  const live = run && position && !isReady(run) ? { run, position } : null;
  const phase = live?.position.phase;

  useWakeLock(phase === 'running' || phase === 'waiting');

  useEffect(() => {
    if (route.screen !== 'run' && run && isReady(run)) session.dispatch({ type: 'stop' });
  }, [route, run, session]);

  useEffect(() => {
    const isBlank = (profile: Profile) => !profile.name.trim() && profile.steps.length === 0;
    if (route.screen === 'films' && profiles.some(isBlank)) {
      update(profiles.filter((profile) => !isBlank(profile)));
    }
  }, [route]);

  function update(next: Profile[]) {
    setProfiles(next);
    saveProfiles(next);
  }

  function develop(profile: Profile) {
    session.dispatch({ type: 'open', profile });
    openRun();
  }

  if (route.screen === 'run' && run && position) {
    return (
      <RunScreen
        session={session}
        run={run}
        position={position}
        soundOff={sound === 'off' && phase === 'running'}
        onBack={back}
      />
    );
  }

  const editing = route.screen === 'film' && profiles.find((profile) => profile.id === route.id);
  if (editing) {
    return (
      <FilmEditor
        profile={editing}
        onChange={(changed) => update(profiles.map((profile) => (profile.id === changed.id ? changed : profile)))}
        onDelete={() => {
          update(profiles.filter((profile) => profile.id !== editing.id));
          back();
        }}
        onBack={back}
      />
    );
  }

  return (
    <>
      {notices.map((notice) => (
        <div className="notice" role="alert" key={notice}>
          <p>{NOTICES[notice]}</p>
          <button className="button" onClick={() => onDismissNotice(notice)}>
            OK
          </button>
        </div>
      ))}
      <FilmList
        profiles={profiles}
        live={live}
        onDevelop={(profile) => (live && phase !== 'done' ? setReplacing(profile) : develop(profile))}
        onEdit={openFilm}
        onCreate={() => {
          const profile: Profile = { id: newId(), name: '', steps: [] };
          update([...profiles, profile]);
          openFilm(profile.id);
        }}
        onOpenRun={openRun}
      />
      {replacing && live && (
        <ConfirmDialog
          title={`Stop ${filmLabel(live.run.profile)}?`}
          body={`Its timer is still going. Opening ${filmLabel(replacing)} ends it.`}
          confirm="Stop it"
          cancel="Keep going"
          onConfirm={() => develop(replacing)}
          onCancel={() => setReplacing(null)}
        />
      )}
    </>
  );
}
