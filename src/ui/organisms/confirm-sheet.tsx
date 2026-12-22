import { Sheet } from '@/ui/molecules/sheet';

interface Props {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSheet({ title, body, confirm, cancel, onConfirm, onCancel }: Props) {
  return (
    <Sheet title={title} isQuestion onClose={onCancel}>
      <p>{body}</p>
      <div className="choices">
        <button className="button button-ink" onClick={onConfirm}>
          {confirm}
        </button>
        <button className="button" onClick={onCancel}>
          {cancel}
        </button>
      </div>
    </Sheet>
  );
}
