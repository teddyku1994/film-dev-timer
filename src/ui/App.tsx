import { useEffect, useState, useSyncExternalStore } from 'react';
import { DEFAULT_GAP_SECONDS, filmLabel, newId, type Profile } from '../domain/profile';
import type { Session } from '../session';
import type { Notice } from '../storage';
import { ConfirmDialog } from './ConfirmDialog';
import { DoneScreen } from './DoneScreen';
import { FilmEditor } from './FilmEditor';
import { FilmList } from './FilmList';
import { ReadyScreen } from './ReadyScreen';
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
  const { route, openRun, openReady, openEditor, readyToRun, back } = useRoute();
  const [profiles, setProfiles] = useState(savedProfiles);
  const [replacing, setReplacing] = useState<Profile | null>(null);
  const live = run && position && { run, position };
  const running = position?.phase === 'running';

  useWakeLock(running);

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
    setReplacing(null);
    if (run) session.dispatch({ type: 'stop' });
    openReady(profile.id);
  }

  if (live && (route.screen === 'run' || route.screen === 'ready')) {
    const { profile } = live.run;
    return live.position.phase === 'done' ? (
      <DoneScreen session={session} profile={profile} onBack={back} />
    ) : (
      <RunScreen
        session={session}
        profile={profile}
        position={live.position}
        soundOff={sound === 'off' && running}
        onBack={back}
      />
    );
  }

  const chosen = 'id' in route && profiles.find((profile) => profile.id === route.id);
  if (chosen && route.screen === 'ready' && chosen.steps.length > 0) {
    return <ReadyScreen session={session} profile={chosen} onStart={readyToRun} onBack={back} />;
  }
  if (chosen && route.screen === 'edit') {
    return (
      <FilmEditor
        profile={chosen}
        onChange={(changed) => update(profiles.map((profile) => (profile.id === changed.id ? changed : profile)))}
        onDelete={() => {
          update(profiles.filter((profile) => profile.id !== chosen.id));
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
        onDevelop={(profile) => (live && live.position.phase !== 'done' ? setReplacing(profile) : develop(profile))}
        onEdit={openEditor}
        onCreate={() => {
          const profile: Profile = { id: newId(), name: '', gapSeconds: DEFAULT_GAP_SECONDS, steps: [] };
          update([...profiles, profile]);
          openEditor(profile.id);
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
