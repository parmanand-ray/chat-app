import Modal from "./Modal";
import Spinner from "./Spinner";

// Browser ke confirm() ki jagah sundar confirm dialog
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} title={title} size="max-w-sm">
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="h-10 px-4 rounded-xl text-sm font-medium text-fg hover:bg-surface-2 transition"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`h-10 px-4 rounded-xl text-sm font-semibold text-white transition flex items-center gap-2 disabled:opacity-70 ${
            danger ? "bg-red-600 hover:bg-red-700" : "bg-accent hover:bg-accent-hover"
          }`}
        >
          {loading && <Spinner className="w-4 h-4" />}
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
