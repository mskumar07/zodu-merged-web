import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  ListSubheader,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import DomainAddRoundedIcon from "@mui/icons-material/DomainAddRounded";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SearchIcon from "@mui/icons-material/Search";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import type { CompanyDetails, CompanyWithBranches } from "@pages/auth/Authapi";
import { useBlockWhenReadOnly } from "@hooks/useSubscriptionGuard";
import SidePanel from "@components/SidePanel";

const theme = createTheme({
  palette: {
    primary: { main: "#af101a", contrastText: "#ffffff" },
    background: { default: "#f8f6f6", paper: "#ffffff" },
    text: { primary: "#0F172A", secondary: "#6B7280" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", borderRadius: 8, fontWeight: 700 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 25px 60px rgba(15,23,42,0.2)",
          maxWidth: 640,
          width: "100%",
        },
      },
    },
  },
});

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export interface BusinessFormData {
  type: string;
  restaurant_name: string;
  owner_admin_name: string;
  phone_number: string;
  email: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  gst_no: string;
  bank_name: string;
  bank_branch: string;
  holder_name: string;
  account_number: string;
  account_type: string;
  ifsc_code: string;
  can_use_for_branch: boolean;
  // Newly picked file — sent as multipart alongside the rest of the form.
  company_logo: File | null;
  // The stored logo: a URL to keep it, or null to clear it. Left as the loaded
  // value when untouched so the submit handler can tell "unchanged" from "cleared".
  company_logo_url: string | null;
  clear_address: boolean;
  clear_bank_details: boolean;
}

// Dims and locks a section's fields while its "Clear" box is ticked.
const clearedSx = (on: boolean) =>
  on ? { "& .MuiGrid-container": { opacity: 0.5, pointerEvents: "none" } } : undefined;

export type CompanyFormInitialData = Partial<
  CompanyWithBranches &
    CompanyDetails & {
      phone_number?: string;
      email?: string;
    }
>;

const EMPTY_FORM: BusinessFormData = {
  type: "Retail",
  restaurant_name: "",
  owner_admin_name: "",
  phone_number: "",
  email: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  gst_no: "",
  bank_name: "",
  bank_branch: "",
  holder_name: "",
  account_number: "",
  account_type: "",
  ifsc_code: "",
  can_use_for_branch: true,
  company_logo: null,
  company_logo_url: null,
  clear_address: false,
  clear_bank_details: false,
};

interface Props {
  open: boolean;
  onClose: () => void;
  business?: CompanyFormInitialData | null;
  // Prefills a brand-new (non-edit) company with values the user already gave
  // elsewhere — e.g. name/email/phone typed at signup. Unlike `business`, this
  // never flips the modal into edit mode or routes the submit through the edit
  // mutation.
  initialValues?: Partial<Pick<BusinessFormData, "restaurant_name" | "email" | "phone_number" | "type">> | null;
  onSubmit: (data: BusinessFormData, isEdit: boolean) => void;
  submitting?: boolean;
}

const inputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#fff",
    fontSize: 13,
    borderRadius: "8px",
    "& .MuiInputBase-input": { padding: "8px 12px" },
    "& .MuiInputBase-input.MuiSelect-select": { padding: "8px 12px" },
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: "#af101a" },
    "&.Mui-focused fieldset": { borderColor: "#af101a", borderWidth: 2 },
    "& .MuiInputAdornment-root .MuiSvgIcon-root": {
      color: "#9CA3AF",
      fontSize: "1rem",
    },
  },
  "& .MuiInputBase-input::placeholder": { color: "#9CA3AF", opacity: 1 },
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#374151", mb: 0.5 }}>
      {children}
    </Typography>
  );
}

export default function BusinessFormModal({
  open,
  onClose,
  business,
  initialValues,
  onSubmit,
  submitting = false,
}: Props) {
  useBlockWhenReadOnly(open, onClose);
  const isEdit = Boolean(business);
  const [form, setForm] = useState<BusinessFormData>(EMPTY_FORM);
  const [stateSearch, setStateSearch] = useState("");
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;

    if (!business && initialValues) {
      setForm({ ...EMPTY_FORM, ...initialValues });
    } else if (business) {
      setForm({
        type: (business as any).type ?? "Retail",
        restaurant_name: business.restaurant_name ?? "",
        owner_admin_name: business.owner_admin_name ?? "",
        phone_number: business.phone_number ?? business.mobile_no ?? "",
        email: business.email ?? business.mail_id ?? "",
        address_line_1: business.address_line_1 ?? business.area_street_name ?? "",
        address_line_2: business.address_line_2 ?? business.building_no ?? "",
        city: business.city ?? "",
        district: business.district ?? "",
        state: business.state ?? "",
        pincode: business.pincode ?? "",
        gst_no: business.gst_no ?? "",
        bank_name: business.bank_name ?? "",
        bank_branch: business.bank_branch ?? "",
        holder_name: business.holder_name ?? "",
        account_number: business.account_number ?? "",
        account_type: business.account_type ?? "",
        ifsc_code: business.ifsc_code ?? "",
        can_use_for_branch: true,
        company_logo: null,
        company_logo_url: business.company_logo_url ?? null,
        clear_address: false,
        clear_bank_details: false,
      });
    } else {
      setForm(EMPTY_FORM);
    }

    setStateSearch("");
    setLogoError(null);
  }, [open, business, initialValues]);

  // A picked file has no URL until it's uploaded, so preview it from an object URL
  // and revoke it when the pick changes or the modal closes — otherwise every
  // re-pick leaks a blob for the lifetime of the page.
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!form.company_logo) {
      setLogoPreview(null);
      return;
    }
    const url = URL.createObjectURL(form.company_logo);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.company_logo]);

  const logoSrc = logoPreview ?? form.company_logo_url;

  const handleLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Please choose an image file (JPG, PNG, etc.).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo size should be below 2MB.");
      return;
    }
    setLogoError(null);
    setForm((prev) => ({ ...prev, company_logo: file }));
  };

  // Clears both the pending pick and the stored logo — company_logo_url: null is
  // what tells the API to drop the one on the server.
  const handleLogoRemove = () => {
    setLogoError(null);
    setForm((prev) => ({ ...prev, company_logo: null, company_logo_url: null }));
  };

  const set =
    (key: keyof BusinessFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const filteredStates = INDIAN_STATES.filter((state) =>
    state.toLowerCase().includes(stateSearch.trim().toLowerCase())
  );

  const handleClose = () => {
    setStateSearch("");
    setLogoError(null);
    onClose();
  };

  return (
    <ThemeProvider theme={theme}>
      <SidePanel open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            px: 3,
            py: 2,
            borderBottom: "1px solid #F1F5F9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                p: 0.8,
                bgcolor: "rgba(175,16,26,0.08)",
                borderRadius: 2,
                display: "flex",
              }}
            >
              <DomainAddRoundedIcon sx={{ color: "#af101a", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0F172A" }}>
                {isEdit ? "Edit Business" : "Add New Business"}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#6B7280" }}>
                {isEdit ? "Update business details" : "Register a new business entity"}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              color: "#6B7280",
              bgcolor: "#F9FAFB",
              "&:hover": { bgcolor: "#F3F4F6" },
              borderRadius: "50%",
            }}
          >
            <CloseIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ px: 3, py: 3, bgcolor: "#fff", maxHeight: "70vh", overflowY: "auto" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* BASIC DETAILS SECTION */}
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1F2937", mb: 2 }}>
                Basic Details
              </Typography>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Business Logo</FieldLabel>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleLogoPick}
                  />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      onClick={() => logoInputRef.current?.click()}
                      sx={{
                        position: "relative",
                        width: 84,
                        height: 84,
                        flexShrink: 0,
                        border: "2px dashed #E2E8F0",
                        borderRadius: "8px",
                        bgcolor: "#F8FAFC",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        overflow: "hidden",
                        "&:hover": { borderColor: "#af101a" },
                      }}
                    >
                      {logoSrc ? (
                        <>
                          <Box
                            component="img"
                            src={logoSrc}
                            alt="Business logo"
                            sx={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                          />
                          <Box
                            onClick={(e) => { e.stopPropagation(); handleLogoRemove(); }}
                            sx={{
                              position: "absolute",
                              top: 3,
                              right: 3,
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              bgcolor: "rgba(0,0,0,0.55)",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
                            }}
                          >
                            <CloseIcon sx={{ fontSize: 12 }} />
                          </Box>
                        </>
                      ) : (
                        <>
                          <ImageOutlinedIcon sx={{ fontSize: 22, color: "#9CA3AF" }} />
                          <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#9CA3AF", mt: 0.3 }}>
                            Upload
                          </Typography>
                        </>
                      )}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 11.5, color: "#6B7280", lineHeight: 1.45 }}>
                        PNG or JPG, up to 2MB.
                        <br />
                        Shown on invoices.
                      </Typography>
                      {logoError && (
                        <Typography sx={{ fontSize: 11.5, color: "#af101a", fontWeight: 600, mt: 0.5 }}>
                          {logoError}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Grid>
                {!isEdit && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Business Type *</FieldLabel>
                  <FormControl size="small" sx={{ ...inputSx, width: 220 }}>
                    <Select
                      value={form.type}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, type: e.target.value }))
                      }
                      renderValue={(value) => (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          {value === "Retail" ? (
                            <StorefrontIcon sx={{ fontSize: 16, color: "#af101a" }} />
                          ) : (
                            <RestaurantMenuIcon sx={{ fontSize: 16, color: "#6B7280" }} />
                          )}
                          <Typography sx={{ fontSize: 13, color: "#0F172A" }}>{value}</Typography>
                        </Box>
                      )}
                      sx={{ bgcolor: "#fff", fontSize: 13, borderRadius: "8px" }}
                    >
                      <MenuItem value="Retail" sx={{ fontSize: 13 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <StorefrontIcon sx={{ fontSize: 16, color: "#af101a" }} />
                          Retail
                        </Box>
                      </MenuItem>
                      <MenuItem value="Restaurant" sx={{ fontSize: 13 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <RestaurantMenuIcon sx={{ fontSize: 16, color: "#6B7280" }} />
                          Restaurant
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                )}
                <Grid size={{ xs: 12 }}>
                  <FieldLabel>Business / Company Name *</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="e.g. Zodu Retail Private Limited"
                    value={form.restaurant_name}
                    onChange={set("restaurant_name")}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Owner / Admin Name</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Full legal name"
                    value={form.owner_admin_name}
                    onChange={set("owner_admin_name")}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineIcon sx={{ fontSize: 17, color: "#9CA3AF" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>GSTIN</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="22AAAAA0000A1Z5"
                    value={form.gst_no}
                    onChange={set("gst_no")}
                    inputProps={{ style: { textTransform: "uppercase" } }}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ borderColor: "#F1F5F9" }} />

            {/* CONTACT INFORMATION SECTION */}
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1F2937", mb: 0.25 }}>
                Contact Information
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#6B7280", mb: 2 }}>
                Enter a mobile number or an email ID — at least one is required.
              </Typography>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Mobile Number</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="9876543210"
                    type="tel"
                    value={form.phone_number}
                    onChange={set("phone_number")}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography
                            sx={{
                              fontSize: 12,
                              color: "#6B7280",
                              borderRight: "1px solid #E2E8F0",
                              pr: 1,
                              mr: 0.5,
                              lineHeight: 1,
                            }}
                          >
                            +91
                          </Typography>
                        </InputAdornment>
                      ),
                    }}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Email ID</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="business@zodu.com"
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlinedIcon sx={{ fontSize: 17, color: "#9CA3AF" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ borderColor: "#F1F5F9" }} />

            {/* LOCATION DETAILS SECTION */}
            <Box sx={clearedSx(form.clear_address)}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1F2937" }}>
                  Location Details
                </Typography>
                {isEdit && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={form.clear_address}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            clear_address: e.target.checked,
                            ...(e.target.checked ? { address_line_1: "", address_line_2: "", city: "", district: "", state: "", pincode: "" } : {}),
                          }))
                        }
                        sx={{
                          color: "#D1D5DB",
                          "&.Mui-checked": { color: "#af101a" },
                          p: 0.4,
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6B7280" }}>
                        Clear Address
                      </Typography>
                    }
                    sx={{ m: 0, gap: 0.5 }}
                  />
                )}
              </Box>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Address Line 1</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Street Address, Area"
                    value={form.address_line_1}
                    onChange={set("address_line_1")}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Address Line 2</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Building, Floor (optional)"
                    value={form.address_line_2}
                    onChange={set("address_line_2")}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldLabel>City</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Enter city"
                    value={form.city}
                    onChange={set("city")}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldLabel>District</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Enter district"
                    value={form.district}
                    onChange={set("district")}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <FieldLabel>State</FieldLabel>
                  <FormControl fullWidth size="small" sx={inputSx}>
                    <Select
                      value={form.state}
                      displayEmpty
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, state: e.target.value }))
                      }
                      onOpen={() => setStateSearch("")}
                      renderValue={(value) =>
                        value ? (
                          value
                        ) : (
                          <Typography sx={{ color: "#9CA3AF", fontSize: 13 }}>
                            Select state
                          </Typography>
                        )
                      }
                      MenuProps={{
                        PaperProps: {
                          sx: {
                            mt: 0.5,
                            maxHeight: 320,
                            borderRadius: 2,
                            boxShadow: "0 18px 40px rgba(15,23,42,0.12)",
                          },
                        },
                      }}
                      sx={{ bgcolor: "#fff", fontSize: 13, borderRadius: "8px" }}
                    >
                      <ListSubheader
                        sx={{
                          bgcolor: "#fff",
                          py: 1,
                          px: 1,
                          borderBottom: "1px solid #F1F5F9",
                        }}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <TextField
                          autoFocus
                          size="small"
                          fullWidth
                          placeholder="Search state..."
                          value={stateSearch}
                          onChange={(e) => setStateSearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon sx={{ fontSize: 16, color: "#9CA3AF" }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              bgcolor: "#fff",
                              fontSize: 12.5,
                              borderRadius: 1.5,
                            },
                          }}
                        />
                      </ListSubheader>
                      {filteredStates.length === 0 ? (
                        <MenuItem disabled sx={{ fontSize: 13 }}>
                          No states found
                        </MenuItem>
                      ) : (
                        filteredStates.map((state) => (
                          <MenuItem key={state} value={state} sx={{ fontSize: 13 }}>
                            {state}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>PIN Code</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="600001"
                    value={form.pincode}
                    onChange={set("pincode")}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ borderColor: "#F1F5F9" }} />

            {/* BANK DETAILS SECTION */}
            <Box sx={clearedSx(form.clear_bank_details)}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1F2937" }}>
                  Bank Details
                </Typography>
                {isEdit && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={form.clear_bank_details}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            clear_bank_details: e.target.checked,
                            ...(e.target.checked ? { bank_name: "", bank_branch: "", holder_name: "", account_number: "", account_type: "", ifsc_code: "" } : {}),
                          }))
                        }
                        sx={{
                          color: "#D1D5DB",
                          "&.Mui-checked": { color: "#af101a" },
                          p: 0.4,
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#6B7280" }}>
                        Clear Bank Details
                      </Typography>
                    }
                    sx={{ m: 0, gap: 0.5 }}
                  />
                )}
              </Box>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Bank Name</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="e.g. HDFC Bank"
                    value={form.bank_name}
                    onChange={set("bank_name")}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Bank Branch</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Branch name"
                    value={form.bank_branch}
                    onChange={set("bank_branch")}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Account Holder Name</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Name as per bank records"
                    value={form.holder_name}
                    onChange={set("holder_name")}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Account Type</FieldLabel>
                  <FormControl fullWidth size="small" sx={inputSx}>
                    <Select
                      value={form.account_type}
                      displayEmpty
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, account_type: e.target.value }))
                      }
                      renderValue={(value) =>
                        value ? (
                          value
                        ) : (
                          <Typography sx={{ color: "#9CA3AF", fontSize: 13 }}>
                            Select account type
                          </Typography>
                        )
                      }
                    >
                      <MenuItem value="" sx={{ fontSize: 13, color: "#6B7280" }}>
                        None
                      </MenuItem>
                      <MenuItem value="Savings Account" sx={{ fontSize: 13 }}>
                        Savings Account
                      </MenuItem>
                      <MenuItem value="Current Account" sx={{ fontSize: 13 }}>
                        Current Account
                      </MenuItem>
                      <MenuItem value="Business Account" sx={{ fontSize: 13 }}>
                        Business Account
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>Account Number</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="Bank account number"
                    value={form.account_number}
                    onChange={set("account_number")}
                    sx={inputSx}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FieldLabel>IFSC Code</FieldLabel>
                  <TextField
                    fullWidth
                    placeholder="e.g. HDFC0000123"
                    value={form.ifsc_code}
                    onChange={set("ifsc_code")}
                    inputProps={{ style: { textTransform: "uppercase" } }}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ borderColor: "#F1F5F9" }} />

            {/* BRANCH USAGE SECTION */}
            <Box
              sx={{
                px: 1.5,
                py: 1.25,
                borderRadius: 2,
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                display: isEdit ? "none" : "block",
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.can_use_for_branch}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        can_use_for_branch: e.target.checked,
                      }))
                    }
                    sx={{
                      color: "#D1D5DB",
                      "&.Mui-checked": { color: "#af101a" },
                      p: 0.4,
                    }}
                  />
                }
                label={
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>
                      Use for default branch
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "#6B7280" }}>
                      Create the default branch using these business details.
                    </Typography>
                  </Box>
                }
                sx={{ m: 0, alignItems: "flex-start", gap: 1 }}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 1,
            bgcolor: "#fff",
            borderTop: "1px solid #F1F5F9",
            gap: 1.5,
          }}
        >
          <Button
            variant="text"
            onClick={handleClose}
            sx={{ color: "#374151", "&:hover": { bgcolor: "#F3F4F6" } }}
          >
            Discard
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              console.log("=== Submit button clicked ===");
              console.log("form:", form);
              console.log("isEdit:", isEdit);
              onSubmit(form, isEdit);
            }}
            disabled={submitting}
            sx={{
              bgcolor: "#af101a",
              "&:hover": { bgcolor: "#8e0c14" },
              px: 3,
              fontWeight: 700,
              boxShadow: "0 4px 16px rgba(175,16,26,0.28)",
              "&.Mui-disabled": {
                bgcolor: "#E5E7EB",
                color: "#9CA3AF",
                boxShadow: "none",
              },
            }}
          >
            {submitting ? "Saving..." : isEdit ? "Save Changes" : "Save Business"}
          </Button>
        </DialogActions>
      </SidePanel>
    </ThemeProvider>
  );
}
