import { Dialog, DialogBody, DialogFooter, DialogHeader } from './dialog';
import { Button } from './button';
import { Spinner } from './spinner';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  return (
    <Dialog open={open} onClose={onClose} size="sm">
      <DialogHeader title={title} description={description} onClose={onClose} />
      <DialogBody className="hidden" />
      <DialogFooter>
        <Button variant="ghost" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>
          {loading && <Spinner />}
          {confirmLabel}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
