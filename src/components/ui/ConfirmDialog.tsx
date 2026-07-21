import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <div className="flex items-start gap-3 mb-5">
        <div className="p-2 rounded-lg bg-red-50 text-red-500 flex-shrink-0">
          <AlertTriangle size={20} />
        </div>
        <p className="text-sm text-ink-600 leading-relaxed">{message}</p>
      </div>
      <div className="flex gap-3">
        <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button onClick={onConfirm} className="btn bg-red-500 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-red-600 active:scale-[0.98] flex-1">
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
