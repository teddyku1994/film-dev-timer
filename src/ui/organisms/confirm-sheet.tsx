import { Button } from '@/ui/atoms/button';
import { Choices } from '@/ui/molecules/choices';
import { Sheet } from '@/ui/molecules/sheet';

interface Props {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  /** The answer deletes something. */
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSheet({ title, body, confirm, cancel, isDestructive = false, onConfirm, onCancel }: Props) {
  return (
    <Sheet title={title} isQuestion onClose={onCancel}>
      <p>{body}</p>
      <Choices>
        <Button variant={isDestructive ? 'destructive' : 'inverse'} onClick={onConfirm}>
          {confirm}
        </Button>
        <Button onClick={onCancel}>{cancel}</Button>
      </Choices>
    </Sheet>
  );
}
