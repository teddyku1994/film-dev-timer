import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';

import { DEFAULT_GAP_SECONDS, filmLabel, newId, type Profile } from '@/domain/profile';
import { usePosition } from '@/hooks/use-position';
import { useRoute } from '@/hooks/use-route';
import { useWakeLock } from '@/hooks/use-wake-lock';
import type { Session } from '@/session';
import type { Notice } from '@/storage';
import { NoticeBanner } from '@/ui/molecules/notice-banner';
import { ConfirmSheet } from '@/ui/organisms/confirm-sheet';
import { DoneScreen } from '@/ui/pages/done-screen';
import { FilmList } from '@/ui/pages/film-list';
import { FilmScreen } from '@/ui/pages/film-screen';
import { RunScreen } from '@/ui/pages/run-screen';

const NOTICES: Record<Notice, string> = {
  'films-unreadable':
    'Some saved films could not be read. Any that could are listed here, and the original data is still kept on this phone.',
  'run-unreadable':
    'The last run could not be read, so it was not picked up again. The original data is still kept on this phone.',
  'not-saving': 'Changes are not being saved on this phone. They will be gone when you close the app.',
};

const isBlank = (profile: Profile) => !profile.name.trim() && !profile.notes?.trim() && profile.steps.length === 0;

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
  const { route, openRun, openFilm, filmToRun, back } = useRoute();
  const [profiles, setProfiles] = useState(savedProfiles);
  const [replacing, setReplacing] = useState<Profile | null>(null);
  const [isStopping, setIsStopping] = useState(false);
  const live = run && position && { run, position };
  const running = position?.phase === 'running';

  useWakeLock(running);

  const dropBlankFilms = useEffectEvent(() => {
    if (profiles.some(isBlank)) update(profiles.filter((profile) => !isBlank(profile)));
  });

  useEffect(() => {
    if (route.screen === 'films') dropBlankFilms();
  }, [route]);

  function update(next: Profile[]) {
    setProfiles(next);
    saveProfiles(next);
  }

  /** Must run inside the tap, or the phone may refuse the sound. */
  function start(profile: Profile) {
    setReplacing(null);
    session.dispatch({ type: 'start', profile });
    filmToRun();
  }

  if (live && route.screen === 'run') {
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
  if (chosen) {
    return (
      <>
        <FilmScreen
          key={chosen.id}
          session={session}
          profile={chosen}
          isRunning={running}
          onChange={(changed) => update(profiles.map((profile) => (profile.id === changed.id ? changed : profile)))}
          onDelete={() => {
            update(profiles.filter((profile) => profile.id !== chosen.id));
            back();
          }}
          onStart={(film) => (live && live.position.phase !== 'done' ? setReplacing(film) : start(film))}
          onBack={back}
        />
        {replacing && live && (
          <ConfirmSheet
            title={`Stop ${filmLabel(live.run.profile)}?`}
            body={`Its timer is still going. Starting ${filmLabel(replacing)} ends it.`}
            confirm={`Start ${filmLabel(replacing)}`}
            cancel="Keep the current timer"
            onConfirm={() => start(replacing)}
            onCancel={() => setReplacing(null)}
          />
        )}
      </>
    );
  }

  return (
    <>
      {notices.map((notice) => (
        <NoticeBanner key={notice} onDismiss={() => onDismissNotice(notice)}>
          {NOTICES[notice]}
        </NoticeBanner>
      ))}
      <FilmList
        profiles={profiles}
        live={live}
        onOpen={openFilm}
        onCreate={() => {
          const profile: Profile = { id: newId(), name: '', gapSeconds: DEFAULT_GAP_SECONDS, steps: [] };
          update([...profiles, profile]);
          openFilm(profile.id);
        }}
        onOpenRun={() => openRun(live?.position.phase === 'done' ? 'forward' : 'flood')}
        onStop={() => setIsStopping(true)}
      />
      {isStopping && live && live.position.phase !== 'done' && (
        <ConfirmSheet
          title={`Stop ${filmLabel(live.run.profile)}?`}
          body="The timer keeps going until you choose. An ended run cannot be picked up again."
          confirm="Stop the timer"
          cancel="Keep going"
          onConfirm={() => {
            setIsStopping(false);
            session.dispatch({ type: 'stop' });
          }}
          onCancel={() => setIsStopping(false)}
        />
      )}
    </>
  );
}
