import { Dialog } from './Dialog';

interface Props {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, body, confirm, cancel, onConfirm, onCancel }: Props) {
  return (
    <Dialog title={title} onClose={onCancel}>
      <p>{body}</p>
      <div className="dialog-actions">
        <button className="button" onClick={onCancel}>
          {cancel}
        </button>
        <button className="button button-ink" onClick={onConfirm}>
          {confirm}
        </button>
      </div>
    </Dialog>
  );
}
