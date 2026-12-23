import { filmLabel, type Profile } from '@/domain/profile';
import type { Session } from '@/session';
import { Button } from '@/ui/atoms/button';
import { Grain } from '@/ui/organisms/grain';
import { Tank, TankBody, TankLine, TankTitle } from '@/ui/templates/tank';

interface Props {
  session: Session;
  profile: Profile;
  onBack: () => void;
}

export function DoneScreen({ session, profile, onBack }: Props) {
  return (
    <Tank className="short:gap-3">
      <Grain />
      <TankBody>
        <TankTitle>Finished</TankTitle>
        <TankLine className="mt-3 text-pretty">{filmLabel(profile)} has been through all its steps.</TankLine>
      </TankBody>
      <Button onClick={() => session.dispatch({ type: 'start-over' })}>Start over</Button>
      <Button
        variant="primary"
        size="lg"
        onClick={() => {
          session.dispatch({ type: 'stop' });
          onBack();
        }}
      >
        Back to films
      </Button>
    </Tank>
  );
}
