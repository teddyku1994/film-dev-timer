import { Button } from '@/ui/atoms/button';
import { Choices } from '@/ui/molecules/choices';
import { Sheet } from '@/ui/molecules/sheet';

interface Props {
  isPaused: boolean;
  firstStep: string;
  onStop: () => void;
  onStartOver: () => void;
  onClose: () => void;
}

export const RunMenuSheet = ({ isPaused, firstStep, onStop, onStartOver, onClose }: Props) => (
  <Sheet title="End this run?" isQuestion onClose={onClose}>
    <p>{!isPaused && 'The timer keeps going until you choose. '}An ended run cannot be picked up again.</p>
    <Choices>
      <Button variant="inverse" onClick={onStop}>
        Stop the timer
      </Button>
      <Button onClick={onStartOver}>Start over with {firstStep}</Button>
      <Button onClick={onClose}>Keep going</Button>
    </Choices>
  </Sheet>
);
