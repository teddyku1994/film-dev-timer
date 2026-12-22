import { EXAMPLE_ID } from '@/domain/presets';
import { timesNote, type Profile } from '@/domain/profile';
import { Button } from '@/ui/atoms/button';
import { Icon } from '@/ui/atoms/icon';
import { Note } from '@/ui/atoms/note';
import { FilmRow } from '@/ui/molecules/film-row';
import { LiveBar, type Live } from '@/ui/organisms/live-bar';
import { Dock, Screen, ScreenTitle } from '@/ui/templates/screen';

export { timesNote };

interface Props {
  profiles: Profile[];
  live: Live | null;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onOpenRun: () => void;
  onStop: () => void;
}

export function FilmList({ profiles, live, onOpen, onCreate, onOpenRun, onStop }: Props) {
  return (
    <Screen>
      <ScreenTitle className="pt-7 pb-5 text-display leading-[1.08]">Films</ScreenTitle>

      {profiles.length === 0 ? (
        <p className="max-w-[32ch] px-1 pt-4 pb-6 text-heading text-muted-foreground">
          Add a film, give each step its time, then start the timer when you pour.
        </p>
      ) : (
        <>
          <ul className="-mx-gutter mb-4 border-t">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <FilmRow profile={profile} onOpen={() => onOpen(profile.id)} />
              </li>
            ))}
          </ul>
          <Note>{timesNote(profiles.some((profile) => profile.id === EXAMPLE_ID))}</Note>
        </>
      )}

      <Dock>
        {live && <LiveBar live={live} onOpen={onOpenRun} onStop={onStop} />}
        <Button className="w-auto self-center px-6" onClick={onCreate}>
          <Icon name="plus" />
          New film
        </Button>
      </Dock>
    </Screen>
  );
}
