import { useEffect, useRef } from 'react';

interface Props {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, body, confirm, cancel, onConfirm, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title" onClose={onCancel}>
      <h2 id="dialog-title">{title}</h2>
      <p>{body}</p>
      <div className="dialog-actions">
        <button className="button" onClick={onCancel}>
          {cancel}
        </button>
        <button className="button button-ink" onClick={onConfirm}>
          {confirm}
        </button>
      </div>
    </dialog>
  );
}
