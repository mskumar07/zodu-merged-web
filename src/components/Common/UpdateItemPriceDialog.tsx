import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, Typography } from "@mui/material";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";

export interface ItemPriceChange {
  uuid: string;
  name: string;
  oldPrice: number;
  newPrice: number;
}

interface Props {
  change: ItemPriceChange | null;
  saving: boolean;
  /** No: the new price stays on this bill only. */
  onKeepForBill: () => void;
  /** Yes: save the new price on the menu item too. */
  onUpdateItem: () => void;
}

const RED = "#D2122E";
const money = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Asked after a unit price is changed on a bill. */
export default function UpdateItemPriceDialog({ change, saving, onKeepForBill, onUpdateItem }: Props) {
  return (
    <Dialog open={!!change} onClose={saving ? undefined : onKeepForBill} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}>
      {change && (
        <DialogContent sx={{ pt: 3, pb: 1, textAlign: "center" }}>
          <Box sx={{
            mx: "auto", mb: 1.5, width: 56, height: 56, borderRadius: "50%",
            display: "grid", placeItems: "center", bgcolor: "#FDECEF", color: RED,
          }}>
            <SellOutlinedIcon sx={{ fontSize: 28 }} />
          </Box>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#1d2533" }}>
            Update price in Menu Items?
          </Typography>
          <Typography sx={{ mt: 1, fontSize: 14, color: "#4b5563", lineHeight: 1.55 }}>
            You changed <b>{change.name}</b> from <b>{money(change.oldPrice)}</b> to{" "}
            <b>{money(change.newPrice)}</b>.
          </Typography>
          <Typography sx={{ mt: 1, fontSize: 13.5, color: "#6b7280" }}>
            Yes saves it for all future bills. No uses it on this bill only.
          </Typography>
        </DialogContent>
      )}
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1 }}>
        <Button fullWidth autoFocus variant="outlined" onClick={onKeepForBill} disabled={saving}
          sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700, color: "#374151", borderColor: "#d1d5db" }}>
          No, this bill only
        </Button>
        <Button fullWidth variant="contained" onClick={onUpdateItem} disabled={saving}
          startIcon={saving ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : null}
          sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 700, bgcolor: RED, "&:hover": { bgcolor: "#b00f27" } }}>
          Yes, update
        </Button>
      </DialogActions>
    </Dialog>
  );
}
