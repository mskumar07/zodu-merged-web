import { useState, useEffect } from "react";
import { closeFromControlsOnly } from "@utils/dialog";
import {
  DialogTitle, DialogContent, DialogActions,
  Box, Typography, TextField, Button, IconButton,
  Select, MenuItem, FormControl, InputAdornment,
  Divider, CircularProgress, Checkbox,
} from "@mui/material";
import SuccessToast from "@components/Common/SuccessToast";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CloseIcon     from "@mui/icons-material/Close";
import SaveIcon      from "@mui/icons-material/Save";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  useAddCustomer, useUpdateCustomer, useCustomerDetail,
  buildCustomerPayload, buildUpdateCustomerPayload, getCustomerApiError,
} from "./useCustomerapi";
import type { AddCustomerResponse } from "./useCustomerapi";
import { useBlockWhenReadOnly } from "@hooks/useSubscriptionGuard";
import SidePanel from "@components/SidePanel";

const theme = createTheme({
  palette: {
    primary: { main: "#C8102E" },
    background: { default: "#f8f6f6", paper: "#ffffff" },
    text: { primary: "#0f172a", secondary: "#6b7280" },
  },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: "none", borderRadius: 8, fontWeight: 700 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16, maxWidth: 880, width: "100%" } } },
  },
});

const STATES = [
  "Andhra Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jammu & Kashmir","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
];

interface CustomerForm {
  custName: string; mobile: string; email: string;
  gstin: string;
  addressLine1: string; addressLine2: string; city: string; pincode: string; state: string;
  shipSameAsBilling: boolean;
  shippingAddressLine1: string; shippingAddressLine2: string; shippingCity: string; shippingPincode: string; shippingState: string;
}

const EMPTY: CustomerForm = {
  custName: "", mobile: "", email: "", gstin: "",
  addressLine1: "", addressLine2: "", city: "", pincode: "", state: "",
  shipSameAsBilling: true,
  shippingAddressLine1: "", shippingAddressLine2: "", shippingCity: "", shippingPincode: "", shippingState: "",
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: (customer: AddCustomerResponse["customer"]) => void;
  editingCustomer?: {
    cust_uuid: string;
    cust_name: string | null;
    cpy_name: string | null;
    mobile_no: string[] | null;
    email_id: string[] | null;
    gst: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    shipping_address?: string | null;
    same_as_billing_address?: boolean;
  } | null;
}

// ── Reusable field wrapper ────────────────────────────────────
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#374151", mb: 0.5 }}>
        {label}{required && <Box component="span" sx={{ color: "#C8102E", ml: 0.3 }}>*</Box>}
      </Typography>
      {children}
    </Box>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
      <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9CA3AF", textTransform: "uppercase", whiteSpace: "nowrap" }}>
        {children}
      </Typography>
      <Box sx={{ flex: 1, height: 1, bgcolor: "#F3F4F6" }} />
    </Box>
  );
}

const sx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#fff", fontSize: 13, borderRadius: "8px",
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: "#C8102E" },
    "&.Mui-focused fieldset": { borderColor: "#C8102E", borderWidth: 2 },
  },
};

export default function AddNewCustomerDialog({ open, onClose, onSaved, editingCustomer }: Props) {
  useBlockWhenReadOnly(open, onClose);
  const isEditing = editingCustomer !== null && editingCustomer !== undefined;
  
  const [form, setForm]       = useState<CustomerForm>(EMPTY);
  const [error, setError]     = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState("");

  // Edit mode loads the customer fresh from the detail API (the list row is a
  // summary). If that call fails the
  // list row is used so the user can still edit.
  const detailQuery = useCustomerDetail(open && isEditing ? editingCustomer!.cust_uuid : null);
  const source = isEditing ? (detailQuery.data ?? (detailQuery.isError ? editingCustomer : null)) : null;
  const isLoadingDetail = open && isEditing && !source;

  useEffect(() => {
    if (detailQuery.isError) {
      setError(getCustomerApiError(detailQuery.error, "Failed to load customer details"));
    }
  }, [detailQuery.isError, detailQuery.error]);

  // Update form when the customer to edit (or its fetched detail) changes
  useEffect(() => {
    if (isEditing) {
      if (!source) return;
      const editingCustomer = source;
      const shippingJoined = (editingCustomer.shipping_address || "").trim();
      const sameAsBilling = editingCustomer.same_as_billing_address ?? !shippingJoined;

      // Parse the comma-joined "line1, line2, city, state, pincode" string back
      // into its parts. Pincode (trailing digits) and state (matches STATES)
      // are popped off the end since they're unambiguous. Whatever remains was
      // built in join order (line1, line2, city — skipping any empty ones), so
      // the last remaining part is always the city and earlier parts fill
      // line1/line2 front-to-back.
      let shipLine1 = "", shipLine2 = "", shipCity = "", shipState = "", shipPincode = "";
      if (shippingJoined) {
        const parts = shippingJoined.split(",").map(p => p.trim()).filter(Boolean);
        if (parts.length && /^\d+$/.test(parts[parts.length - 1])) {
          shipPincode = parts.pop()!;
        }
        if (parts.length && STATES.includes(parts[parts.length - 1])) {
          shipState = parts.pop()!;
        }
        if (parts.length >= 1) shipCity  = parts.pop()!;
        if (parts.length >= 1) shipLine1 = parts.shift()!;
        if (parts.length >= 1) shipLine2 = parts.shift()!;
      }

      setForm({
        custName: [editingCustomer.cust_name, editingCustomer.cpy_name]
          .map(n => n?.trim())
          .filter((n, i, all) => n && all.indexOf(n) === i)
          .join(" / "),
        mobile: editingCustomer.mobile_no?.[0] || "",
        email: editingCustomer.email_id?.[0] || "",
        gstin: editingCustomer.gst || "",
        addressLine1: editingCustomer.address_line1 || "",
        addressLine2: editingCustomer.address_line2 || "",
        city: editingCustomer.city || "",
        pincode: editingCustomer.pincode || "",
        state: editingCustomer.state || "",
        shipSameAsBilling: sameAsBilling,
        shippingAddressLine1: shipLine1,
        shippingAddressLine2: shipLine2,
        shippingCity: shipCity,
        shippingPincode: shipPincode,
        shippingState: shipState,
      });
    } else {
      setForm(EMPTY);
      setError(null);
    }
  }, [isEditing, source, open]);

  const { mutate: mutateAdd, isPending: isPendingAdd } = useAddCustomer({
    onSuccess: (customer) => { setSuccessMsg("Customer added successfully!"); setForm(EMPTY); setError(null); onSaved?.(customer); onClose(); },
    onError:   (msg) => setError(msg),
  });

  const { mutate: mutateUpdate, isPending: isPendingUpdate } = useUpdateCustomer({
    onSuccess: (customer) => { setSuccessMsg("Customer updated successfully!"); setForm(EMPTY); setError(null); onSaved?.(customer); onClose(); },
    onError:   (msg) => setError(msg),
  });

  const isPending = isPendingAdd || isPendingUpdate;

  const set = (k: keyof CustomerForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    if (!form.custName.trim()) return "Enter a Customer / Business Name.";
    if (form.mobile.trim() && form.mobile.length !== 10) return "Mobile number must be 10 digits.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Enter a valid email address.";
    if (form.pincode && form.pincode.length !== 6) return "Pincode must be 6 digits.";
    if (!form.shipSameAsBilling && form.shippingPincode && form.shippingPincode.length !== 6) return "Shipping pincode must be 6 digits.";
    return null;
  };

  const handleSave = () => {
    setError(null);
    const err = validate();
    if (err) { setError(err); return; }
    
    if (isEditing && editingCustomer) {
      mutateUpdate(buildUpdateCustomerPayload(form, editingCustomer.cust_uuid));
    } else {
      mutateAdd(buildCustomerPayload(form));
    }
  };

  const handleCancel = () => { setForm(EMPTY); setError(null); onClose(); };

  return (
    <ThemeProvider theme={theme}>
      <SidePanel open={open} onClose={isPending ? undefined : closeFromControlsOnly(handleCancel)} fullWidth maxWidth="md"
        PaperProps={{ sx: { borderRadius: 3, maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 25px 60px rgba(15,23,42,0.18)" } }}>

        {/* Header */}
        <DialogTitle sx={{ px: 3, py: 2, borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ p: 1, bgcolor: "rgba(200,16,46,0.1)", borderRadius: 2, display: "flex" }}>
              {isEditing ? (
                <EditOutlinedIcon sx={{ color: "#C8102E", fontSize: 20 }} />
              ) : (
                <PersonAddIcon sx={{ color: "#C8102E", fontSize: 20 }} />
              )}
            </Box>
            <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
              {isEditing ? "Edit Customer" : "Add New Customer"}
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleCancel} disabled={isPending}
            sx={{ color: "#6B7280", bgcolor: "#F9FAFB", "&:hover": { bgcolor: "#F3F4F6" }, borderRadius: "50%" }}>
            <CloseIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </DialogTitle>

        {/* Body */}
        <DialogContent sx={{ px: 3, py: 3, overflowY: "auto", flex: 1 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 1 }}>

            {isLoadingDetail && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
                <CircularProgress size={22} sx={{ color: "#C8102E" }} />
              </Box>
            )}

            {/* ── Basic Information ── */}
            <Box>
              <SectionLabel>Basic Information</SectionLabel>

              {/* Row 1: one name for a person or a business, stored as cust_name */}
              <Box sx={{ mb: 2 }}>
                <Field label="Customer / Business Name" required>
                  <TextField value={form.custName} onChange={set("custName")}
                    placeholder="e.g. Rajesh Kumar or Acme Pvt Ltd" size="small" fullWidth sx={sx} />
                </Field>
              </Box>

              {/* Row 2: Mobile | Email */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Field label="Mobile Number">
                  <TextField
                    value={form.mobile}
                    onChange={e => setForm(p => ({ ...p, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                    placeholder="9876543210" size="small" fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#9CA3AF" }}>+91</Typography>
                          <Box sx={{ width: 1, height: 16, bgcolor: "#E5E7EB", mx: 1 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={sx}
                  />
                </Field>
                <Field label="Email Address">
                  <TextField value={form.email} onChange={set("email")}
                    placeholder="customer@email.com" type="email" size="small" fullWidth sx={sx} />
                </Field>
              </Box>
            </Box>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            {/* ── Tax & Billing ── */}
            <Box>
              <SectionLabel>Tax & Billing</SectionLabel>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Field label="GSTIN (GST Number)">
                  <TextField
                    value={form.gstin}
                    onChange={e => setForm(p => ({ ...p, gstin: e.target.value.toUpperCase().slice(0, 15) }))}
                    placeholder="22AAAAA0000A1Z5" size="small" fullWidth
                    inputProps={{ style: { fontFamily: "monospace", letterSpacing: "0.06em" } }}
                    sx={sx}
                  />
                </Field>
              </Box>
            </Box>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            {/* ── Billing Address ── */}
            <Box>
              <SectionLabel>Billing Address</SectionLabel>

              {/* Row 1: Addr1 | Addr2 | City | Pincode — 4 columns */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr ", gap: 2, mb: 2 }}>
                <Field label="Address Line 1">
                  <TextField value={form.addressLine1} onChange={set("addressLine1")}
                    placeholder="Building, Street name" size="small" fullWidth sx={sx} />
                </Field>
                <Field label="Address Line 2">
                  <TextField value={form.addressLine2} onChange={set("addressLine2")}
                    placeholder="Locality, Landmark" size="small" fullWidth sx={sx} />
                </Field>
               
              </Box>
<Box  sx={{ display: "grid", gridTemplateColumns: "1fr 1fr ", gap: 2, mb: 2 }}>
   <Field label="City">
                  <TextField value={form.city} onChange={set("city")}
                    placeholder="e.g. Chennai" size="small" fullWidth sx={sx} />
                </Field>
                <Field label="Pincode">
                  <TextField
                    value={form.pincode}
                    onChange={e => setForm(p => ({ ...p, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
                    placeholder="600001" size="small" fullWidth
                    inputProps={{ style: { fontFamily: "monospace", letterSpacing: "0.1em" } }}
                    sx={sx}
                  />
                </Field>
</Box>

              {/* Row 2: State — single field below */}
              <Box sx={{ maxWidth: "50%" }}>
                <Field label="State">
                  <FormControl size="small" fullWidth sx={sx}>
                    <Select
                      value={form.state}
                      onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                      displayEmpty
                      renderValue={v =>
                        v || <Typography sx={{ color: "#9CA3AF", fontSize: 13 }}>Select State</Typography>
                      }
                      sx={{ bgcolor: "#fff", fontSize: 13, borderRadius: "8px" }}
                    >
                      {STATES.map(s => (
                        <MenuItem key={s} value={s} sx={{ fontSize: 13 }}>{s}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Field>
              </Box>
            </Box>

            <Divider sx={{ borderColor: "#F3F4F6" }} />

            {/* ── Shipping Address ── */}
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
                  <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9CA3AF", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                    Shipping Address
                  </Typography>
                  <Box sx={{ flex: 1, height: 1, bgcolor: "#F3F4F6" }} />
                </Box>
                <Box
                  onClick={() => setForm(p => ({ ...p, shipSameAsBilling: !p.shipSameAsBilling }))}
                  sx={{ display: "flex", alignItems: "center", gap: 0.3, cursor: "pointer", whiteSpace: "nowrap" }}
                >
                  <Checkbox
                    checked={form.shipSameAsBilling}
                    size="small"
                    sx={{
                      p: 0.5,
                      color: "#D1D5DB",
                      "&.Mui-checked": { color: "#C8102E" },
                    }}
                  />
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>Same as Billing Address</Typography>
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
                <Field label="Address Line 1">
                  <TextField
                    value={form.shipSameAsBilling ? form.addressLine1 : form.shippingAddressLine1}
                    onChange={set("shippingAddressLine1")}
                    placeholder="Building, Street name" size="small" fullWidth
                    disabled={form.shipSameAsBilling}
                    sx={sx}
                  />
                </Field>
                <Field label="Address Line 2">
                  <TextField
                    value={form.shipSameAsBilling ? form.addressLine2 : form.shippingAddressLine2}
                    onChange={set("shippingAddressLine2")}
                    placeholder="Locality, Landmark" size="small" fullWidth
                    disabled={form.shipSameAsBilling}
                    sx={sx}
                  />
                </Field>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
                <Field label="City">
                  <TextField
                    value={form.shipSameAsBilling ? form.city : form.shippingCity}
                    onChange={set("shippingCity")}
                    placeholder="e.g. Chennai" size="small" fullWidth
                    disabled={form.shipSameAsBilling}
                    sx={sx}
                  />
                </Field>
                <Field label="Pincode">
                  <TextField
                    value={form.shipSameAsBilling ? form.pincode : form.shippingPincode}
                    onChange={e => setForm(p => ({ ...p, shippingPincode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
                    placeholder="600001" size="small" fullWidth
                    disabled={form.shipSameAsBilling}
                    inputProps={{ style: { fontFamily: "monospace", letterSpacing: "0.1em" } }}
                    sx={sx}
                  />
                </Field>
              </Box>
              <Box sx={{ maxWidth: "50%" }}>
                <Field label="State">
                  <FormControl size="small" fullWidth sx={sx} disabled={form.shipSameAsBilling}>
                    <Select
                      value={form.shipSameAsBilling ? form.state : form.shippingState}
                      onChange={e => setForm(p => ({ ...p, shippingState: e.target.value }))}
                      displayEmpty
                      renderValue={v =>
                        v || <Typography sx={{ color: "#9CA3AF", fontSize: 13 }}>Select State</Typography>
                      }
                      sx={{ bgcolor: "#fff", fontSize: 13, borderRadius: "8px" }}
                    >
                      {STATES.map(s => (
                        <MenuItem key={s} value={s} sx={{ fontSize: 13 }}>{s}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Field>
              </Box>
            </Box>

          </Box>
        </DialogContent>

        {/* Footer */}
        <DialogActions sx={{ px: 3, py: 1, bgcolor: "#fff", borderTop: "1px solid #F1F5F9", gap: 1.5 }}>
          <Button variant="outlined" onClick={handleCancel} disabled={isPending}
            sx={{ borderColor: "#D1D5DB", color: "#374151", fontWeight: 700, px: 3, py: 1, fontSize: 13, borderRadius: 2, "&:hover": { borderColor: "#9CA3AF", bgcolor: "#F9FAFB" } }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={isPending || isLoadingDetail} disableElevation
            startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : <SaveIcon sx={{ fontSize: 18 }} />}
            sx={{
              bgcolor: "#C8102E", color: "#fff", fontWeight: 700, px: 4, py: 1, fontSize: 13, borderRadius: 2,
              boxShadow: "0 4px 16px rgba(200,16,46,0.28)",
              "&:hover": { bgcolor: "#A50D26" }, "&:active": { transform: "scale(0.97)" },
              "&.Mui-disabled": { bgcolor: "#E5E7EB", color: "#9CA3AF", boxShadow: "none" },
              transition: "all 0.15s",
            }}>
            {isPending ? (isEditing ? "Updating…" : "Saving…") : (isEditing ? "Update Customer" : "Save Customer")}
          </Button>
        </DialogActions>
      </SidePanel>

      <SuccessToast message={successMsg} onClose={() => setSuccessMsg("")} />
      <SuccessToast message={error ?? ""} severity="error" onClose={() => setError(null)} />
    </ThemeProvider>
  );
}