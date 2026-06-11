import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Stack,
  Box,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  Chip,
  alpha,
  useTheme,
  Divider,
  InputAdornment,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/CloseRounded";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import UploadIcon from "@mui/icons-material/CloudUploadRounded";
import AttachMoneyIcon from "@mui/icons-material/AttachMoneyRounded";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumberRounded";
import LocationOnIcon from "@mui/icons-material/LocationOnRounded";
import CalendarTodayIcon from "@mui/icons-material/CalendarTodayRounded";
import DriveEtaIcon from "@mui/icons-material/DriveEtaRounded";
import BuildIcon from "@mui/icons-material/BuildRounded";
import { z } from "zod";
import { VehiclesAPI, VehicleImagesAPI, IS_MOCK } from "../api";

const STATUSES = ["DRAFT", "ACTIVE", "INACTIVE", "MAINTENANCE"];
const CURRENT_YEAR = new Date().getFullYear();

const VehicleSchema = z.object({
  make: z.string().trim().min(1, "Make is required").max(80),
  model: z.string().trim().min(1, "Model is required").max(80),
  year: z.coerce
    .number()
    .int()
    .min(1980, "Year too old")
    .max(CURRENT_YEAR + 1, "Year too far"),
  license_plate: z
    .string()
    .trim()
    .min(2, "Plate required")
    .max(32)
    .regex(/^[A-Za-z0-9\- ]+$/, "Only letters, digits, dash"),
  daily_rate: z.coerce.number().positive("Must be > 0").max(100000),
  status: z.enum(STATUSES),
  location: z.string().trim().max(255).optional().or(z.literal("")),
});

const EMPTY = {
  make: "",
  model: "",
  year: CURRENT_YEAR,
  license_plate: "",
  daily_rate: "",
  status: "DRAFT",
  location: "",
};

export default function AddCarDialog({ open, onClose, vendorId, vehicle, onSaved }) {
  const theme = useTheme();
  const isEdit = Boolean(vehicle?.id);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      setForm({
        make: vehicle.make ?? vehicle.brand ?? "",
        model: vehicle.model ?? "",
        year: vehicle.year ?? CURRENT_YEAR,
        license_plate: vehicle.license_plate ?? "",
        daily_rate: vehicle.daily_rate ?? vehicle.pricePerDay ?? vehicle.price_per_day ?? "",
        status: vehicle.status ?? "DRAFT",
        location: vehicle.location ?? vehicle.city ?? "",
      });
      setPreviews((vehicle.images || []).map((im) => (typeof im === "string" ? im : im.image)));
    } else {
      setForm(EMPTY);
      setPreviews([]);
    }
    setFiles([]);
    setErrors({});
    setServerError(null);
  }, [open, isEdit, vehicle]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const MAX_FILES = 8;
  const MAX_SIZE = 5 * 1024 * 1024;
  const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const issues = [];
    const valid = [];
    for (const f of picked) {
      if (!ALLOWED.includes(f.type)) {
        issues.push(`${f.name}: must be JPG, PNG or WEBP`);
        continue;
      }
      if (f.size > MAX_SIZE) {
        issues.push(`${f.name}: exceeds 5 MB`);
        continue;
      }
      valid.push(f);
    }
    setFiles((arr) => {
      const next = [...arr, ...valid].slice(0, MAX_FILES);
      if (arr.length + valid.length > MAX_FILES) {
        issues.push(`Only the first ${MAX_FILES} images are kept.`);
      }
      return next;
    });
    setServerError(issues.length ? issues.join(" • ") : null);
    e.target.value = "";
  };

  const submit = async (e) => {
    e?.preventDefault?.();
    setServerError(null);
    const parsed = VehicleSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((i) => {
        fieldErrors[i.path[0]] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});

    const payload = { ...parsed.data, vendor: vendorId };
    setSubmitting(true);
    try {
      const saved = isEdit
        ? await VehiclesAPI.update(vehicle.id, payload)
        : await VehiclesAPI.create(payload);

      if (!IS_MOCK && saved?.id && files.length) {
        for (const file of files) {
          try {
            await VehicleImagesAPI.upload(saved.id, file);
          } catch (err) {
            console.warn("Image upload failed", err);
          }
        }
      }
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setServerError(err.message || "Failed to save vehicle");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "ACTIVE": return "#10b981";
      case "DRAFT": return "#6b7280";
      case "INACTIVE": return "#ef4444";
      case "MAINTENANCE": return "#f59e0b";
      default: return "#6b7280";
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ 
        sx: { 
          borderRadius: 2.5,
          overflow: "hidden",
          bgcolor: theme.palette.background.paper,
        } 
      }}
      TransitionProps={{ timeout: 250 }}
    >
      {/* Header with Gradient */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.secondary.main, 0.04)})`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
        }}
      >
        <DialogTitle sx={{ pr: 7, py: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1.5,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DirectionsCarIcon sx={{ fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800} lineHeight={1.2}>
                {isEdit ? "Edit Vehicle" : "Add New Vehicle"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isEdit ? "Update vehicle details and images" : "Fill in the details to list your car"}
              </Typography>
            </Box>
          </Stack>
          <IconButton
            onClick={handleClose}
            sx={{ 
              position: "absolute", 
              right: 12, 
              top: 12,
              borderRadius: 1.5,
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.08) },
            }}
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
      </Box>

      <DialogContent dividers sx={{ p: 3 }}>
        {IS_MOCK && (
          <Alert 
            severity="info" 
            sx={{ 
              mb: 3, 
              borderRadius: 1.5,
              borderLeft: `4px solid ${theme.palette.info.main}`,
            }}
          >
            <Typography variant="body2" fontWeight={600}>Demo Mode Active</Typography>
            <Typography variant="caption">Set VITE_API_BASE_URL to your Django backend to persist real vehicles and upload images.</Typography>
          </Alert>
        )}
        
        {serverError && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3, 
              borderRadius: 1.5,
              borderLeft: `4px solid ${theme.palette.error.main}`,
            }}
          >
            {serverError}
          </Alert>
        )}

        <Box component="form" onSubmit={submit} noValidate>
          {/* Basic Information Section */}
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <DriveEtaIcon sx={{ fontSize: 18, color: "primary.main" }} />
            Basic Information
          </Typography>
          
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Make"
                value={form.make}
                onChange={update("make")}
                error={Boolean(errors.make)}
                helperText={errors.make}
                placeholder="e.g., Toyota, BMW, Mercedes"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <DriveEtaIcon sx={{ fontSize: 20, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Model"
                value={form.model}
                onChange={update("model")}
                error={Boolean(errors.model)}
                helperText={errors.model}
                placeholder="e.g., Camry, X5, C-Class"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BuildIcon sx={{ fontSize: 20, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={form.year}
                onChange={update("year")}
                error={Boolean(errors.year)}
                helperText={errors.year}
                inputProps={{ min: 1980, max: CURRENT_YEAR + 1 }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                required
                label="Daily Rate"
                type="number"
                value={form.daily_rate}
                onChange={update("daily_rate")}
                error={Boolean(errors.daily_rate)}
                helperText={errors.daily_rate}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AttachMoneyIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          {/* Registration & Location Section */}
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <ConfirmationNumberIcon sx={{ fontSize: 18, color: "primary.main" }} />
            Registration & Location
          </Typography>

          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="License Plate"
                value={form.license_plate}
                onChange={update("license_plate")}
                error={Boolean(errors.license_plate)}
                helperText={errors.license_plate || "Unique identifier for the vehicle"}
                placeholder="ABC-1234"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Status"
                value={form.status}
                onChange={update("status")}
                error={Boolean(errors.status)}
                helperText={errors.status}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
              >
                {STATUSES.map((s) => (
                  <MenuItem key={s} value={s}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          bgcolor: getStatusColor(s),
                        }}
                      />
                      <Typography>{s}</Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location"
                value={form.location}
                onChange={update("location")}
                error={Boolean(errors.location)}
                helperText={errors.location || "Where is this vehicle located?"}
                placeholder="e.g., Dubai, UAE"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOnIcon sx={{ fontSize: 20, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          {/* Photos Section */}
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
            <UploadIcon sx={{ fontSize: 18, color: "primary.main" }} />
            Vehicle Photos
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Button 
              component="label" 
              variant="outlined" 
              startIcon={<UploadIcon />} 
              size="medium"
              sx={{ 
                borderRadius: 1.5, 
                textTransform: "none",
                px: 3,
                "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.04) },
              }}
            >
              Upload Images
              <input hidden type="file" accept="image/*" multiple onChange={onPickFiles} />
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
              JPG, PNG, WEBP • Max 5MB each • Up to {MAX_FILES} images
            </Typography>
          </Box>

          {(files.length > 0 || previews.length > 0) && (
            <Stack direction="row" spacing={1.5} mt={1.5} flexWrap="wrap" useFlexGap>
              {previews.map((src, i) => (
                <Box
                  key={`p-${i}`}
                  component="img"
                  src={src}
                  alt=""
                  sx={{
                    width: 100,
                    height: 70,
                    objectFit: "cover",
                    borderRadius: 1.5,
                    border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "scale(1.02)" },
                  }}
                />
              ))}
              {files.map((f, i) => (
                <Box key={`f-${i}`} sx={{ position: "relative" }}>
                  <Box
                    component="img"
                    src={URL.createObjectURL(f)}
                    alt={f.name}
                    sx={{
                      width: 100,
                      height: 70,
                      objectFit: "cover",
                      borderRadius: 1.5,
                      border: `2px solid ${theme.palette.primary.main}`,
                      transition: "transform 0.2s ease",
                      "&:hover": { transform: "scale(1.02)" },
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => setFiles((arr) => arr.filter((_, j) => j !== i))}
                    sx={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      bgcolor: theme.palette.error.main,
                      color: "white",
                      width: 20,
                      height: 20,
                      "&:hover": { bgcolor: theme.palette.error.dark },
                    }}
                  >
                    <CloseIcon sx={{ fontSize: 12 }} />
                  </IconButton>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2.5, gap: 1.5 }}>
        <Button 
          onClick={handleClose} 
          disabled={submitting}
          sx={{ 
            borderRadius: 1.5, 
            textTransform: "none",
            color: "text.secondary",
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.05) },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          disabled={submitting}
          sx={{ 
            borderRadius: 1.5, 
            textTransform: "none",
            px: 3,
            fontWeight: 600,
          }}
          startIcon={submitting ? <CircularProgress size={18} /> : null}
        >
          {submitting ? "Saving..." : isEdit ? "Save Changes" : "Publish Vehicle"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}