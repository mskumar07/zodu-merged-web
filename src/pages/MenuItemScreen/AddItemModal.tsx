import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  DialogTitle, DialogContent, DialogActions,
  Box, Typography, TextField, Button, IconButton,
  ToggleButtonGroup, ToggleButton, FormControl,
  MenuItem, InputAdornment, Tooltip, CircularProgress,
  Autocomplete,
} from '@mui/material';
import SuccessToast from '@components/Common/SuccessToast';
import { useFormik } from 'formik';
import axios from 'axios';
import AddCircleIcon        from '@mui/icons-material/AddCircle';
import CloseIcon            from '@mui/icons-material/Close';
import AddAPhotoIcon        from '@mui/icons-material/AddAPhoto';
import QrCodeScannerIcon    from '@mui/icons-material/QrCodeScanner';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SaveIcon             from '@mui/icons-material/Save';
import InventoryIcon        from '@mui/icons-material/Inventory2Outlined';
import SearchIcon           from '@mui/icons-material/Search';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CameraBarcodeScanner from '@components/Common/CameraBarcodeScanner';
import { useHardwareScannerListener } from '@components/Common/useHardwareScannerListener';
import { isMobileOrTabletDevice } from '@components/Common/deviceType';
import axiosInstance from '@store/services/axiosInstance';
import { apiConfig } from '@config/api';
import { getTenantContext } from '@store/tenantContext';
import { useAppSelector } from '@store/store';
import { InvoiceSettingsData } from '@store/slices/userSlice';
import { addItemSchema, ITEM_ID_MAX_LENGTH, ITEM_NAME_MAX_LENGTH, ITEM_DESCRIPTION_MAX_LENGTH, HSN_CODE_MAX_LENGTH, BARCODE_MAX_LENGTH, sanitizeAmountInput } from './ItemValidation';
import {
  useInfiniteCategoryList,
  useAddMenuItem,
  useEditMenuItem,
  useGstList,
  useUnitList,
  checkItemId,
  type Category,
  type MenuItem as MenuItemData,
  type AddMenuItemResponse,
} from './useMenuItemApi';
import AddCategoryDialog from './AddCategoryDialog';
import { closeFromControlsOnly } from "@utils/dialog";
import { useBlockWhenReadOnly } from "@hooks/useSubscriptionGuard";
import SidePanel from "@components/SidePanel";

interface AddItemModalProps {
  open:      boolean;
  onClose:   () => void;
  onSave?:   (data: AddMenuItemResponse) => void;
  editItem?: MenuItemData | null;
}

// ── 1. INITIAL_VALUES — itemId added ─────────────────────────
const INITIAL_VALUES = {
  serviceType:   'product' as 'product' | 'service',
  inventoryType: 'sellable' as 'sellable' | 'raw',
  itemId:        '',          // ← item_id in payload
  name:          '',
  description:   '',
  category:      '',
  unit:          '' as string,
  purchasePrice: '',
  mrp:           '',
  rate:          '',
  gstId:         '' as string,
  taxInclusion:  'Incl.' as 'Incl.' | 'Excl.',
  hsn:           '',
  barcode:       '',
  openingStock:  '',
  lowStockAlert: '',
};

// ─── Barcode / QR scanning ────────────────────────────────────
// The two fields a scanned code can land in. Whichever one is focused (or was
// focused last) receives the next scan, so one scanner serves both.
type ScanField = 'itemId' | 'barcode';

const SCAN_FIELD_MAX_LENGTH: Record<ScanField, number> = {
  itemId:  ITEM_ID_MAX_LENGTH,
  barcode: BARCODE_MAX_LENGTH,
};

const SCAN_FIELD_LABEL: Record<ScanField, string> = {
  itemId:  'Item ID',
  barcode: 'Barcode / QR',
};

// Scanners wrap the code in terminators (Enter/Tab, and depending on how the device is
// programmed sometimes a control-character prefix or suffix) — strip everything
// unprintable so only the code itself reaches the field.
function sanitizeScannedCode(raw: string, field: ScanField): string {
  return raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, SCAN_FIELD_MAX_LENGTH[field]);
}

// ─── Helper components ────────────────────────────────────────
const Label: React.FC<{ text: string; required?: boolean }> = ({ text, required }) => (
  <Typography variant="body2" fontWeight={600} mb={0.8} color="text.primary">
    {text}{required && <Box component="span" sx={{ color: 'primary.main', ml: 0.3 }}>*</Box>}
  </Typography>
);

// ─── Main AddItemModal ────────────────────────────────────────
const AddItemModal: React.FC<AddItemModalProps> = ({ open, onClose, onSave, editItem }) => {
  useBlockWhenReadOnly(open, onClose);
  const isEditMode = Boolean(editItem);
  const qc = useQueryClient();

  const [catDialogOpen,    setCatDialogOpen]    = useState(false);
  const [imagePreview,     setImagePreview]     = useState<string | null>(null);
  const [imageFile,        setImageFile]        = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(editItem?.item_img ?? null);
  const [imageUploading,   setImageUploading]   = useState(false);
  const [imageDeleting,    setImageDeleting]    = useState(false);
  const [itemIdError,      setItemIdError]      = useState<string | null>(null);
  const [itemIdChecking,   setItemIdChecking]   = useState(false);
  const [successMsg,       setSuccessMsg]       = useState("");
  const [scanField,        setScanField]        = useState<ScanField>('itemId');
  const [cameraScanOpen,   setCameraScanOpen]   = useState(false);
  const [toastSeverity,    setToastSeverity]    = useState<'success' | 'error'>('success');
  const imageInputRef = useRef<HTMLInputElement>(null);
  // Camera scanning is only offered where there's a rear camera to point at a label;
  // desktop/laptop relies on a wired or wireless hardware scanner instead.
  const isMobileOrTablet = useMemo(() => isMobileOrTabletDevice(), []);
  const stockCacheRef = useRef<{ openingStock: string | number; lowStockAlert: string | number }>({
    openingStock: '',
    lowStockAlert: '',
  });
  const categoryCacheRef = useRef<{ product: string; service: string }>({
    product: '',
    service: '',
  });

  useEffect(() => {
    if (!open) return;
    setUploadedImageUrl(editItem?.item_img ?? null);
    setImagePreview(editItem?.item_img ?? null);
    setImageFile(null);
    setImageDeleting(false);
    const loadedType: 'product' | 'service' = editItem?.item_type === 'S' ? 'service' : 'product';
    const loadedCategory = editItem?.category_id ? String(editItem.category_id) : '';
    categoryCacheRef.current = { product: '', service: '' };
    categoryCacheRef.current[loadedType] = loadedCategory;
    stockCacheRef.current = {
      openingStock: editItem?.available_qty ?? '',
      lowStockAlert: editItem?.reorder_level ?? '',
    };
  }, [open, editItem]);

  // ── 2. getInitialValues — itemId pre-filled in edit mode ────
  const getInitialValues = () => {
    if (!editItem) return INITIAL_VALUES;
    return {
      serviceType:   (editItem.item_type === 'S' ? 'service' : 'product') as 'product' | 'service',
      inventoryType: (editItem.inventory === 'R' ? 'raw' : 'sellable') as 'sellable' | 'raw',
      itemId:        editItem.item_id         ?? '',      // ← pre-fill in edit mode
      name:          editItem.item_name       ?? '',
      description:   editItem.description     ?? '',
      category:      editItem.category_id     ? String(editItem.category_id) : '',
      unit:          editItem.unit            ? String(editItem.unit)         : '',
      purchasePrice: editItem.purchase_price  ?? '',
      mrp:           editItem.mrp             ?? '',
      rate:          editItem.sell_price      ?? '',
      gstId:         editItem.gst_type        ? String(editItem.gst_type)    : '',
      taxInclusion:  editItem.tax_incl_type   ? 'Incl.' : 'Excl.' as 'Incl.' | 'Excl.',
      hsn:           editItem.hsn_code        ?? '',
      barcode:       editItem.barcode         ?? '',
      openingStock:  editItem.available_qty ?? '',
      lowStockAlert: editItem.reorder_level ?? '',
    };
  };

  const formik = useFormik({
    initialValues:      getInitialValues(),
    enableReinitialize: true,
    validationSchema:   addItemSchema,
    onSubmit: (values) => {
      const itemId   = values.itemId.trim();
      const itemName = values.name.trim();

      const payload = {
        item_id:        itemId,
        item_type:      values.serviceType === 'product' ? 'P' as const : 'S' as const,
        // The Inventory switch is hidden for a service, which is always sellable.
        inventory:      values.serviceType === 'product' && values.inventoryType === 'raw' ? 'R' as const : 'S' as const,
        item_name:      itemName,
        description:    values.description.trim() || null,
        category_id:    values.category     ? Number(values.category)     : null,
        unit:           values.unit         ? Number(values.unit)         : null,
        purchase_price: values.purchasePrice ? Number(values.purchasePrice) : null,
        mrp:            values.mrp           ? Number(values.mrp)           : null,
        sell_price:     values.rate          ? Number(values.rate)          : null,
        gst_type:       values.gstId && values.gstId !== 'none' ? Number(values.gstId) : null,
        tax_incl_type:  values.taxInclusion === 'Incl.',
        hsn_code:       values.hsn     || null,
        barcode:        values.barcode || null,
        item_img:       uploadedImageUrl,
        status:         'active' as const,
        opening_stock:  values.openingStock  ? Number(values.openingStock)  : null,
        reorder_level:  values.lowStockAlert ? Number(values.lowStockAlert) : null,
      };

      if (isEditMode && editItem) {
        const { businessType } = getTenantContext();
        const editPayload: Omit<typeof payload, 'item_id' | 'item_name'> & { item_id?: string; item_name?: string } = { ...payload };

        // Retail only: item_id / item_name are edit-locked — only send them
        // to the edit API when the user actually changed the value.
        if (businessType !== 'Restaurant') {
          if (itemId === (editItem.item_id ?? '')) delete editPayload.item_id;
          if (itemName === (editItem.item_name ?? '')) delete editPayload.item_name;
        }

        editItem_({ item_uuid: editItem.item_uuid, ...editPayload });
      } else {
        saveItem(payload);
      }
    },
  });

  // Category dropdown always shows the Product category list — Service picks
  // from the same categories, no separate type=M fetch.
  const catIsFetchingRef = React.useRef(false);
  const {
    data:                catPages,
    isLoading:           categoriesLoading,
    hasNextPage:         catHasNextPage,
    isFetchingNextPage:  catIsFetchingNextPage,
    fetchNextPage:       catFetchNextPage,
  } = useInfiniteCategoryList(open, 'S', true);

  const categories: Category[] = catPages?.pages.flatMap((p) =>
    p.Data.map((c) => ({ value: String(c.id), label: c.name }))
  ) ?? [];

  const handleCatScroll = (e: React.UIEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (
      el.scrollTop + el.clientHeight >= el.scrollHeight - 40 &&
      catHasNextPage && !catIsFetchingNextPage && !catIsFetchingRef.current
    ) {
      catIsFetchingRef.current = true;
      catFetchNextPage().finally(() => { catIsFetchingRef.current = false; });
    }
  };
  const { data: gstOptions  = [], isLoading: gstLoading  }      = useGstList();
  const { data: unitOptions = [], isLoading: unitsLoading }      = useUnitList();
  const invoiceSettings = useAppSelector(InvoiceSettingsData);
  const defaultGstOption = gstOptions.find((g) => g.label === invoiceSettings?.default_tax_label);
  // gst_type is the numeric gst_id (see GstOption) — the dropdown must offer
  // these real, branch-configured rates rather than a fixed label list, or
  // the id the user "picks" won't match anything and gst_type saves as null.
  const gstSelectOptions = useMemo(
    () => [
      { value: "none", label: "None" },
      ...gstOptions.map((g) => ({ value: String(g.value), label: g.label })),
    ],
    [gstOptions]
  );

  // Default the tax rate from invoice settings when adding a new item (not editing).
  useEffect(() => {
    if (!open || editItem || !defaultGstOption) return;
    formik.setFieldValue('gstId', String(defaultGstOption.value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editItem, defaultGstOption]);

  const { mutate: saveItem,  isPending: saving,  isError: saveError, error: saveErr, reset: resetSave } = useAddMenuItem({
    onSuccess: (data) => { setToastSeverity('success'); setSuccessMsg("Item added successfully!"); onSave?.(data); handleReset(); },
  });
  const { mutate: editItem_, isPending: editing, isError: editError, error: editErr, reset: resetEdit } = useEditMenuItem({
    onSuccess: (data) => { setToastSeverity('success'); setSuccessMsg("Item updated successfully!"); onSave?.(data); handleReset(); },
  });

  const isSaving = saving || editing;
  const hasError = saveError || editError;
  const errObj   = saveErr   || editErr;

  const handleReset = () => {
    formik.resetForm();
    resetSave();
    resetEdit();
    setImagePreview(null);
    setImageFile(null);
    setUploadedImageUrl(null);
    setImageDeleting(false);
    setItemIdError(null);
    setCameraScanOpen(false);
    setScanField('itemId');
    onClose();
  };

  const handleClose = () => { if (isSaving) return; handleReset(); };

  const isService = formik.values.serviceType === 'service';

  const handleServiceTypeChange = (_e: unknown, val: 'product' | 'service') => {
    if (!val) return;
    const prevType = formik.values.serviceType;
    categoryCacheRef.current[prevType] = formik.values.category;
    formik.setFieldValue('serviceType', val);
    formik.setFieldValue('category', categoryCacheRef.current[val]);
    if (val === 'service') {
      stockCacheRef.current = {
        openingStock: formik.values.openingStock,
        lowStockAlert: formik.values.lowStockAlert,
      };
      formik.setFieldValue('openingStock', '');
      formik.setFieldValue('lowStockAlert', '');
    } else {
      formik.setFieldValue('openingStock', stockCacheRef.current.openingStock);
      formik.setFieldValue('lowStockAlert', stockCacheRef.current.lowStockAlert);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setToastSeverity('error');
      setSuccessMsg('Please select a valid image file (JPG, PNG, GIF, etc.)');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setToastSeverity('error');
      setSuccessMsg('Image size should be below 2MB');
      e.target.value = '';
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append('file', file);
    try {
      setImageUploading(true);
      const response = await axiosInstance.post(apiConfig.uploadImage(), formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const fileUrl =
        response.data?.fileUrl     ||
        response.data?.data?.fileUrl ||
        response.data?.url          ||
        response.data?.path         ||
        response.data?.location     ||
        (typeof response.data === 'string' ? response.data : null);
      if (!fileUrl) throw new Error('Failed to upload image');
      setUploadedImageUrl(fileUrl);
    } finally {
      setImageUploading(false);
    }
  };

  const handleRemoveImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!uploadedImageUrl || imageDeleting) return;

    const fileName = uploadedImageUrl.split('/').pop();
    setImageDeleting(true);
    try {
      if (fileName) {
        await axiosInstance.delete(`/retail/delete/file/${fileName}`);
      }
    } catch {
      // ignore errors — clear locally regardless
    } finally {
      setImageDeleting(false);
      setImagePreview(null);
      setImageFile(null);
      setUploadedImageUrl(null);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleCategoryAdded = (cat: Category) => {
    formik.setFieldValue('category', cat.value);
    qc.invalidateQueries({ queryKey: ['menu', 'categoryList'] });
  };

  const runItemIdCheck = async (rawValue: string) => {
    const value = rawValue.trim();
    if (!value) { setItemIdError(null); return; }
    // In edit mode skip the check when the ID hasn't changed
    if (isEditMode && editItem && value === editItem.item_id) { setItemIdError(null); return; }
    setItemIdChecking(true);
    setItemIdError(null);
    try {
      const res = await checkItemId(value);
      if (res.exists) setItemIdError('Entered Item ID Already Exist');
    } catch {
      // silently ignore network errors for the duplicate check
    } finally {
      setItemIdChecking(false);
    }
  };

  const handleItemIdBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    formik.handleBlur(e);
    void runItemIdCheck(e.target.value);
  };

  // A hardware scanner — wired USB or wireless Bluetooth/2.4GHz — presents itself as a
  // keyboard: it types the code into the focused field, then sends Enter. Swallow that
  // Enter (it must not act as a form submit) and settle the scanned value right there.
  const handleScanFieldKeyDown = (field: ScanField) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const input = e.target as HTMLInputElement;
    const code = sanitizeScannedCode(input.value, field);
    if (code !== formik.values[field]) formik.setFieldValue(field, code);
    // Leave the finished code selected so a re-scan of the same field replaces it
    // instead of appending to it.
    input.select();
    if (field === 'itemId') void runItemIdCheck(code);
  };

  // Fills a field with a code that didn't arrive by typing into it — a camera scan, or a
  // hardware scan fired while focus sat outside any text field.
  const applyScannedCode = (rawCode: string, field: ScanField) => {
    const code = sanitizeScannedCode(rawCode, field);
    if (!code) return;
    formik.setFieldValue(field, code);
    formik.setFieldTouched(field, true, false);
    if (field === 'itemId') {
      setItemIdError(null);
      void runItemIdCheck(code);
    }
    setToastSeverity('success');
    setSuccessMsg(`${SCAN_FIELD_LABEL[field]} scanned: ${code}`);
  };

  const openCameraScan = (field: ScanField) => {
    setScanField(field);
    setCameraScanOpen(true);
  };

  // Catches a hardware scan even when neither field is focused. The listener stands down
  // while focus is in any text field — a scan landing there is already handled by the
  // field itself (and by handleScanFieldKeyDown above).
  useHardwareScannerListener({
    onScan: (code) => applyScannedCode(code, scanField),
    active: open && !cameraScanOpen && !catDialogOpen,
  });

  const err   = formik.errors;
  const touch = formik.touched;

  const toggleGroupSx = {
    bgcolor: 'action.hover', borderRadius: 1.5, p: '4px', gap: '3px', width: '100%',
    '& .MuiToggleButtonGroup-grouped': { margin: 0 },
  };

  const getToggleSx = (colored?: boolean) => ({
    flex: 1, border: 'none !important', borderRadius: '7px !important',
    textTransform: 'none' as const, fontSize: 13, fontWeight: 600, height: 34,
    color: 'text.secondary',
    '&.Mui-selected': {
      color:   colored ? '#fff' : 'text.primary',
      bgcolor: colored ? 'primary.main' : 'background.paper',
      boxShadow: colored ? '0 2px 8px rgba(210,18,46,0.3)' : '0 1px 4px rgba(0,0,0,0.1)',
      '&:hover': { bgcolor: colored ? 'primary.main' : 'background.paper' },
    },
    '&:hover': { bgcolor: 'transparent' },
  });

  const inputSx = { borderRadius: 1, fontSize: 14 };

  // End adornment for the two scannable fields: a camera button where a camera scan makes
  // sense, otherwise a static hint that the field is ready for a hardware scanner.
  const scanAdornment = (field: ScanField) => (
    <InputAdornment position="end">
      {isMobileOrTablet ? (
        <Tooltip title={`Scan ${SCAN_FIELD_LABEL[field]} with camera`}>
          <IconButton size="small" edge="end" onClick={() => openCameraScan(field)}
            sx={{ color: 'text.secondary' }}>
            <CameraAltOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title="Click this field, then scan — the code fills it automatically">
          <QrCodeScannerIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
        </Tooltip>
      )}
    </InputAdornment>
  );

  const handleAmountChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.setFieldValue(field, sanitizeAmountInput(e.target.value));
  };

  return (
    <>
      <SidePanel open={open} onClose={closeFromControlsOnly(handleClose)} maxWidth="md" fullWidth
        PaperProps={{ sx: { borderRadius: 1.5, boxShadow: '0 32px 80px rgba(0,0,0,0.22)', maxHeight: '92vh' } }}
        BackdropProps={{ sx: { bgcolor: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(3px)' } }}>

        {/* ── Header ── */}
        <DialogTitle sx={{ p: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: 'rgba(210,18,46,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AddCircleIcon sx={{ color: 'primary.main', fontSize: 22 }} />
              </Box>
              <Box>
                <Typography fontWeight={800} fontSize={18} lineHeight={1.2} letterSpacing="-0.3px">
                  {isEditMode ? 'Edit Item' : 'Add New Item'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {isEditMode ? 'Update product or service details' : 'Create a new product or service for your catalog'}
                </Typography>
              </Box>
            </Box>
            <IconButton size="small" onClick={handleClose} disabled={isSaving}
              sx={{ color: 'text.disabled', borderRadius: 2, '&:hover': { color: 'text.secondary', bgcolor: 'action.hover' } }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        {/* ── Body ── */}
        <DialogContent sx={{
          px: 3, py: 3, overflowY: 'scroll',
          scrollbarWidth: 'auto',
          scrollbarColor: (theme) => `${theme.palette.text.disabled} ${theme.palette.action.hover}`,
          '&::-webkit-scrollbar': { width: 10 },
          '&::-webkit-scrollbar-track': { bgcolor: 'action.hover' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled', borderRadius: 10, border: '2px solid transparent', backgroundClip: 'padding-box' },
          '&::-webkit-scrollbar-thumb:hover': { bgcolor: 'text.secondary' },
        }}>

          {hasError && (
            <Box sx={{ mb: 2.5, p: 1.5, bgcolor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 1.5 }}>
              <Typography variant="body2" color="error" fontWeight={600}>
                {axios.isAxiosError(errObj)
                  ? errObj?.response?.data?.message ?? errObj?.message ?? 'Unknown error'
                  : 'Failed to save item. Please try again.'}
              </Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

            {/* Row 1: Image + Basic fields */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mt: 2.5 }}>

              {/* Image Upload */}
              <Box sx={{ width: { xs: '100%', md: 156 }, flexShrink: 0 }}>
                <Label text="Item Image" />
                <Box
                  onClick={() => imageInputRef.current?.click()}
                  sx={{
                    aspectRatio: '1/1', width: '100%', borderRadius: 1.5, border: '2px dashed',
                    borderColor: imagePreview ? 'primary.main' : 'divider',
                    bgcolor: 'action.hover',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', overflow: 'hidden', transition: 'all 0.2s',
                    position: 'relative',
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  {/* Image preview as <img> tag so external URLs render correctly */}
                  {imagePreview && !imageUploading && (
                    <Box
                      component="img"
                      src={imagePreview}
                      alt="Item"
                      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                  {imageUploading && (
                    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255,255,255,0.7)', zIndex: 2 }}>
                      <CircularProgress size={28} />
                    </Box>
                  )}
                  {!imagePreview && !imageUploading && (
                    <>
                      <AddAPhotoIcon sx={{ color: 'text.disabled', fontSize: 32, mb: 0.8 }} />
                      <Typography variant="caption" color="text.disabled" fontWeight={500}>
                        Click to upload
                      </Typography>
                    </>
                  )}
                  {imagePreview && uploadedImageUrl && (
                    <IconButton
                      size="small"
                      onClick={handleRemoveImage}
                      disabled={imageDeleting}
                      sx={{
                        position: 'absolute', top: 4, right: 4,
                        bgcolor: 'rgba(0,0,0,0.55)', color: '#fff',
                        width: 22, height: 22, zIndex: 3,
                        '&:hover': { bgcolor: 'rgba(210,18,46,0.85)' },
                        p: 0,
                      }}
                    >
                      {imageDeleting
                        ? <CircularProgress size={12} sx={{ color: '#fff' }} />
                        : <CloseIcon sx={{ fontSize: 14 }} />}
                    </IconButton>
                  )}
                </Box>
                <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={handleImageChange} />
              </Box>

              {/* Basic fields */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>

                {/* Service Type + Inventory toggles */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Label text="Service Type" />
                    <ToggleButtonGroup exclusive value={formik.values.serviceType}
                      onChange={handleServiceTypeChange} sx={toggleGroupSx}>
                      <ToggleButton value="product" sx={getToggleSx(true)}>Product</ToggleButton>
                      <ToggleButton value="service" sx={getToggleSx(true)}>Service</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>
                  <Box sx={{ visibility: isService ? 'hidden' : 'visible' }}>
                    <Label text="Inventory" />
                    <ToggleButtonGroup exclusive value={formik.values.inventoryType}
                      onChange={(_e, v) => v && formik.setFieldValue('inventoryType', v)} sx={toggleGroupSx}>
                      <ToggleButton value="sellable"  sx={getToggleSx(true)}>Sellable</ToggleButton>
                      <ToggleButton value="raw"       sx={getToggleSx(true)}>Raw Material</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>
                </Box>

                {/* ── 4. Item ID + Item Name in a 2-col grid ── */}
               <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
  {/* Item ID Field */}
 <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
  
  {/* Row 1: Item ID & Barcode side-by-side */}
  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
    
    {/* Item ID Field (Left) */}
    <Box>
      <Label text="Item ID" required />
      <TextField
        fullWidth size="small"
        placeholder="e.g. ITM-001"
        {...formik.getFieldProps('itemId')}
        onFocus={() => setScanField('itemId')}
        onBlur={handleItemIdBlur}
        onChange={(e) => {
          formik.handleChange(e);
          setItemIdError(null);
        }}
        onKeyDown={handleScanFieldKeyDown('itemId')}
        error={(touch.itemId && Boolean(err.itemId)) || Boolean(itemIdError)}
        helperText={
          itemIdError
            ? itemIdError
            : (touch.itemId && err.itemId)
        }
        autoComplete="off"
        inputProps={{ maxLength: ITEM_ID_MAX_LENGTH }}
        InputProps={{
          sx: inputSx,
          endAdornment: itemIdChecking
            ? <InputAdornment position="end"><CircularProgress size={14} /></InputAdornment>
            : scanAdornment('itemId'),
        }}
      />
    </Box>

    {/* Barcode / QR Field  */}
    <Box>
      <Label text="Barcode / QR" />
      <TextField
        fullWidth size="small"
        placeholder="Scan or enter code"
        {...formik.getFieldProps('barcode')}
        onFocus={() => setScanField('barcode')}
        onKeyDown={handleScanFieldKeyDown('barcode')}
        error={touch.barcode && Boolean(err.barcode)}
        helperText={touch.barcode && err.barcode}
        autoComplete="off"
        inputProps={{ maxLength: BARCODE_MAX_LENGTH }}
        InputProps={{
          endAdornment: scanAdornment('barcode'),
          sx: { ...inputSx, bgcolor: 'background.paper' },
        }}
      />
    </Box>

  </Box>

  {/* Scanning hint — a scan always lands in whichever of the two fields is focused. */}
  <Typography variant="caption" color="text.secondary"
    sx={{ mt: -1, display: 'flex', alignItems: 'center', gap: 0.6 }}>
    <QrCodeScannerIcon sx={{ fontSize: 15 }} />
    {isMobileOrTablet
      ? 'Tap Item ID or Barcode, then use the camera icon — the code fills that field.'
      : 'Click Item ID or Barcode, then scan — the scanned code fills the focused field.'}
  </Typography>

  {/* Row 2: Item Name (Keela full width-la varum) */}
  <Box>
    <Label text="Item Name" required />
    <TextField
      fullWidth size="small"
      placeholder="e.g. Premium Cotton Polo"
      {...formik.getFieldProps('name')}
      error={touch.name && Boolean(err.name)}
      helperText={touch.name && err.name}
      inputProps={{ maxLength: ITEM_NAME_MAX_LENGTH }}
      InputProps={{ sx: inputSx }}
    />
  </Box>

  {/* Row 3: Description — full width, optional */}
  <Box>
    <Label text="Description" />
    <TextField
      fullWidth
      multiline
      minRows={2}
      maxRows={4}
      placeholder="Add a short description for this item"
      {...formik.getFieldProps('description')}
      error={touch.description && Boolean(err.description)}
      helperText={touch.description && err.description}
      inputProps={{ maxLength: ITEM_DESCRIPTION_MAX_LENGTH }}
      InputProps={{ sx: inputSx }}
    />
  </Box>

</Box>

 
</Box>

                {/* ── 5. Category — clean layout ── */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.8 }}>
                    <Label text="Category" required />
                    <Button
                      size="small"
                      startIcon={<AddCircleOutlineIcon sx={{ fontSize: '15px !important' }} />}
                      onClick={() => setCatDialogOpen(true)}
                      sx={{
                        textTransform: 'none', fontWeight: 700, fontSize: 12, px: 1.5, py: 0.4,
                        borderRadius: 1, color: 'primary.main', bgcolor: 'rgba(210,18,46,0.07)',
                        border: '1px solid rgba(210,18,46,0.2)', lineHeight: 1,
                        '&:hover': { bgcolor: 'rgba(210,18,46,0.13)', boxShadow: '0 2px 8px rgba(210,18,46,0.15)' },
                      }}>
                      Add Category
                    </Button>
                  </Box>
                  <FormControl fullWidth size="small" error={touch.category && Boolean(err.category)}>
                    <Autocomplete
                      options={categories}
                      getOptionLabel={(c) => c.label}
                      isOptionEqualToValue={(a, b) => a.value === b.value}
                      value={categories.find(c => c.value === formik.values.category) ?? null}
                      onChange={(_e, newValue) => formik.setFieldValue('category', newValue?.value ?? '')}
                      loading={categoriesLoading}
                      noOptionsText="No categories found"
                      ListboxProps={{
                        onScroll: handleCatScroll,
                        sx: { maxHeight: 300 },
                      }}
                      renderOption={(props, option) => (
                        <MenuItem {...props} key={option.value} sx={{ fontSize: 14 }}>{option.label}</MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          placeholder="Select Category"
                          sx={inputSx}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <>
                                <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} /></InputAdornment>
                                {params.InputProps.startAdornment}
                              </>
                            ),
                            endAdornment: (
                              <>
                                {categoriesLoading ? <CircularProgress size={14} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                    {touch.category && err.category && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>{err.category}</Typography>
                    )}
                  </FormControl>
                </Box>

              </Box>
            </Box>

            {/* Row 2: Pricing */}
            <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2.5 }}>
              <Typography variant="body2" fontWeight={700} color="text.secondary" textTransform="uppercase" letterSpacing="0.06em" fontSize={11} mb={2}>
                Pricing & Inventory
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' }, gap: 2 }}>
                <Box>
                  <Label text="Item Unit" />
                  <FormControl fullWidth size="small">
                    <Autocomplete
                      options={unitOptions}
                      getOptionLabel={(u) => u.label}
                      isOptionEqualToValue={(a, b) => String(a.value) === String(b.value)}
                      value={unitOptions.find(u => String(u.value) === formik.values.unit) ?? null}
                      onChange={(_e, newValue) => formik.setFieldValue('unit', newValue ? String(newValue.value) : '')}
                      loading={unitsLoading}
                      noOptionsText="No units found"
                      ListboxProps={{ sx: { maxHeight: 300 } }}
                      renderOption={(props, option) => (
                        <MenuItem {...props} key={option.value} sx={{ fontSize: 14 }}>{option.label}</MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          placeholder="Select Unit"
                          sx={inputSx}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {unitsLoading ? <CircularProgress size={14} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                  </FormControl>
                </Box>
                <Box>
                  <Label text="Purchase Price" />
                  <TextField fullWidth size="small" type="text" inputMode="decimal" placeholder="0.00"
                    {...formik.getFieldProps('purchasePrice')}
                    onChange={handleAmountChange('purchasePrice')}
                    error={touch.purchasePrice && Boolean(err.purchasePrice)}
                    helperText={touch.purchasePrice && err.purchasePrice}
                    inputProps={{ inputMode: 'decimal', maxLength: 17, style: { textAlign: 'right' } }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Typography variant="body2" color="text.disabled" fontWeight={600}>₹</Typography></InputAdornment>, sx: inputSx }} />
                </Box>
                <Box>
                  <Label text="MRP" />
                  <TextField fullWidth size="small" type="text" inputMode="decimal" placeholder="0.00"
                    {...formik.getFieldProps('mrp')}
                    onChange={handleAmountChange('mrp')}
                    error={touch.mrp && Boolean(err.mrp)}
                    helperText={touch.mrp && err.mrp}
                    inputProps={{ inputMode: 'decimal', maxLength: 17, style: { textAlign: 'right' } }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Typography variant="body2" color="text.disabled" fontWeight={600}>₹</Typography></InputAdornment>, sx: inputSx }} />
                </Box>
                <Box>
                  <Label text="Selling Rate" required />
                  <TextField fullWidth size="small" type="text" inputMode="decimal" placeholder="0.00"
                    {...formik.getFieldProps('rate')}
                    onChange={handleAmountChange('rate')}
                    error={touch.rate && Boolean(err.rate)}
                    helperText={touch.rate && err.rate}
                    inputProps={{ inputMode: 'decimal', maxLength: 17, style: { textAlign: 'right' } }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Typography variant="body2" color="primary.main" fontWeight={700}>₹</Typography></InputAdornment>, sx: { ...inputSx, fontWeight: 700 } }} />
                </Box>
              </Box>
            </Box>

            {/* Row 3: Inventory (collapsible) */}
           

            {/* Row 4: Tax */}
       <Box sx={{ bgcolor: 'action.hover', borderRadius: 1.5, p: 2.5 }}>
  <Typography variant="body2" fontWeight={700} color="text.secondary" textTransform="uppercase" letterSpacing="0.06em" fontSize={11} mb={2}>
    Tax Information
  </Typography>
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.5fr auto 1.5fr' }, gap: 2.5, alignItems: 'center' }}>
    <Box>
      <Label text="Tax Type"/>
      <FormControl fullWidth size="small" error={touch.gstId && Boolean(err.gstId)}>
        <Autocomplete
          options={gstSelectOptions}
          getOptionLabel={(g) => g.label}
          isOptionEqualToValue={(a, b) => String(a.value) === String(b.value)}
          value={gstSelectOptions.find(g => String(g.value) === String(formik.values.gstId)) ?? null}
          onChange={(_e, newValue) => formik.setFieldValue('gstId', newValue ? String(newValue.value) : '')}
          loading={gstLoading}
          noOptionsText="No tax types found"
          ListboxProps={{ sx: { maxHeight: 300 } }}
          renderOption={(props, option) => (
            <MenuItem {...props} key={option.value} sx={{ fontSize: 14 }}>{option.label}</MenuItem>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder="Select Tax"
              sx={{ ...inputSx, bgcolor: 'background.paper' }}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {gstLoading ? <CircularProgress size={14} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />
      </FormControl>
    </Box>

    {formik.values.gstId && formik.values.gstId !== "none" ? (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography variant="body2" fontWeight={600} whiteSpace="nowrap" sx={{ mb: 0.75, fontSize: 12 }}>Tax Inclusion</Typography>
        <ToggleButtonGroup exclusive value={formik.values.taxInclusion}
          onChange={(_e, v) => v && formik.setFieldValue('taxInclusion', v)}
          sx={{ bgcolor: 'rgba(0,0,0,0.08)', borderRadius: '999px', p: '3px', gap: '3px', height: 40, '& .MuiToggleButtonGroup-grouped': { margin: 0 } }}>
          {(['Incl.', 'Excl.'] as const).map(v => (
            <ToggleButton key={v} value={v}
              sx={{ border: 'none !important', borderRadius: '999px !important', textTransform: 'none', fontSize: 12, fontWeight: 600, px: 1.8, color: 'text.secondary', '&.Mui-selected': { bgcolor: 'background.paper', color: 'text.primary', boxShadow: '0 1px 3px rgba(0,0,0,0.15)', '&:hover': { bgcolor: 'background.paper' } }, '&:hover': { bgcolor: 'transparent' } }}>
              {v}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
    ) : (
      <Box />
    )}

    <Box>
      <Label text="HSN Code" />
      <TextField fullWidth size="small" placeholder="Enter HSN/SAC"
        {...formik.getFieldProps('hsn')}
        error={touch.hsn && Boolean(err.hsn)}
        helperText={touch.hsn && err.hsn}
        inputProps={{ maxLength: HSN_CODE_MAX_LENGTH }}
        InputProps={{ sx: { ...inputSx, bgcolor: 'background.paper' } }} />
    </Box>
  </Box>
</Box>

            {!isService && (
              <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, px: 2.5, py: 1.5, bgcolor: 'action.hover' }}>
                  <InventoryIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Typography variant="body2" fontWeight={700} color="text.secondary" textTransform="uppercase" letterSpacing="0.06em" fontSize={11}>
                    Inventory
                  </Typography>
                  <Box sx={{ ml: 1, px: 1, py: 0.2, bgcolor: 'action.selected', borderRadius: 5 }}>
                    <Typography sx={{ fontSize: 9, fontWeight: 700, color: 'text.secondary', letterSpacing: '0.04em' }}>OPTIONAL</Typography>
                  </Box>
                </Box>
                <Box sx={{ px: 2.5, py: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                  <Box>
                    <Label text="Opening Stock" />
                    <TextField fullWidth size="small" type="text" inputMode="decimal" placeholder="0"
                      {...formik.getFieldProps('openingStock')}
                      onChange={handleAmountChange('openingStock')}
                      disabled={isEditMode}
                      error={touch.openingStock && Boolean(err.openingStock)}
                      helperText={touch.openingStock && err.openingStock}
                      inputProps={{ inputMode: 'decimal', maxLength: 17 }}
                      InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" color="text.disabled" fontWeight={600}>{unitOptions.find(u => String(u.value) === formik.values.unit)?.shortName ?? 'UNIT'}</Typography></InputAdornment>, sx: inputSx }} />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                      Current stock quantity at the time of adding this item
                    </Typography>
                  </Box>
                  <Box>
                    <Label text="Low Stock Alert" />
                    <TextField fullWidth size="small" type="text" inputMode="decimal" placeholder="e.g. 10"
                      {...formik.getFieldProps('lowStockAlert')}
                      onChange={handleAmountChange('lowStockAlert')}
                      disabled={isEditMode}
                      error={touch.lowStockAlert && Boolean(err.lowStockAlert)}
                      helperText={touch.lowStockAlert && err.lowStockAlert}
                      inputProps={{ inputMode: 'decimal', maxLength: 17 }}
                      InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" color="text.disabled" fontWeight={600}>{unitOptions.find(u => String(u.value) === formik.values.unit)?.shortName ?? 'UNIT'}</Typography></InputAdornment>, sx: inputSx }} />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                      Alert when stock falls below this quantity
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}

          </Box>
        </DialogContent>

        {/* ── Footer ── */}
        <DialogActions sx={{ px: 3, py: 2.5, borderTop: '1px solid', borderColor: 'divider', gap: 1.5, justifyContent: 'flex-end' }}>
          <Button onClick={handleClose} variant="outlined" disabled={isSaving}
            sx={{ borderRadius: 1, textTransform: 'none', fontWeight: 600, px: 3, height: 42, borderColor: 'divider', color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (itemIdError) {
                setToastSeverity('error');
                setSuccessMsg(itemIdError);
                return;
              }
              const errors = await formik.validateForm();
              if (Object.keys(errors).length > 0) {
                formik.setTouched(
                  Object.keys(INITIAL_VALUES).reduce((acc, k) => ({ ...acc, [k]: true }), {})
                );
                const firstError = Object.values(errors)[0];
                setToastSeverity('error');
                setSuccessMsg(typeof firstError === 'string' ? firstError : 'Please fill all required fields');
                return;
              }
              formik.submitForm();
            }}
            variant="contained"
            disabled={isSaving}
            startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            sx={{ borderRadius: 1, textTransform: 'none', fontWeight: 700, px: 4, height: 42, boxShadow: '0 4px 14px rgba(210,18,46,0.25)', '&:active': { transform: 'scale(0.98)' } }}>
            {saving ? 'Saving…' : 'Save Item'}
          </Button>
        </DialogActions>
      </SidePanel>

      <CameraBarcodeScanner
        open={cameraScanOpen}
        onClose={() => setCameraScanOpen(false)}
        onScan={(code) => { applyScannedCode(code, scanField); setCameraScanOpen(false); }}
        title={`Scan ${SCAN_FIELD_LABEL[scanField]}`}
      />

      <AddCategoryDialog
        open={catDialogOpen}
        serviceType={formik.values.serviceType}
        onClose={() => setCatDialogOpen(false)}
        onAdded={handleCategoryAdded}
      />

      <SuccessToast message={successMsg} onClose={() => setSuccessMsg("")} severity={toastSeverity} />
    </>
  );
};

export default AddItemModal;