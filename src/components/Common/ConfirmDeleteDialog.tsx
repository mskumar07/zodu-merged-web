import { memo, type ReactNode } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { closeFromControlsOnly } from "@utils/dialog";

/**
 * The app's one delete / remove confirmation — a small centred dialog (delete
 * confirmations stay out of the side panel):
 *
 *   <ConfirmDeleteDialog open={!!target} title="Delete Expense"
 *     message={<>Are you sure you want to delete <strong>{target}</strong>? This action cannot be undone.</>}
 *     loading={isDeleting} onClose={…} onConfirm={…} />
 */
export interface ConfirmDeleteDialogProps {
  open: boolean;
  title: ReactNode;
  message: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  loadingLabel?: string;
  loading?: boolean;
}

function ConfirmDeleteDialogBase({
  open, title, message, onClose, onConfirm, confirmLabel = "Delete", loadingLabel = "Deleting…", loading = false,
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog open={open} onClose={closeFromControlsOnly(() => !loading && onClose())} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
      <DialogTitle sx={{ fontSize: 16, fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13, color: "#374151" }}>{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 2.5, pb: 2, gap: 1 }}>
        <Button onClick={onClose} disabled={loading} sx={{ color: "#374151", fontWeight: 600 }}>Cancel</Button>
        <Button
          variant="contained" color="error" disableElevation disabled={loading} onClick={onConfirm}
          startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <DeleteOutlineIcon sx={{ fontSize: 16 }} />}
          sx={{ fontWeight: 700 }}
        >
          {loading ? loadingLabel : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export const ConfirmDeleteDialog = memo(ConfirmDeleteDialogBase);
export default ConfirmDeleteDialog;
