import {
  Container,
  Typography,
  Paper,
  Stack,
  Tabs,
  Tab,
  Box,
  Avatar,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  IconButton,
  Chip,
  Tooltip,
  CircularProgress,
  Alert,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Divider,
  useTheme,
  alpha,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import EventAvailableIcon from "@mui/icons-material/EventAvailableRounded";
import PaidIcon from "@mui/icons-material/PaidRounded";
import TrendingUpIcon from "@mui/icons-material/TrendingUpRounded";
import CheckIcon from "@mui/icons-material/CheckRounded";
import CloseIcon from "@mui/icons-material/CloseRounded";
import EditIcon from "@mui/icons-material/EditRounded";
import DeleteIcon from "@mui/icons-material/DeleteOutlineRounded";
import GroupAddIcon from "@mui/icons-material/GroupAddRounded";
import GroupIcon from "@mui/icons-material/GroupRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import AddIcon from "@mui/icons-material/AddRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import LocalShippingIcon from "@mui/icons-material/LocalShippingRounded";
import StarIcon from "@mui/icons-material/StarRounded";
import LogoutIcon from "@mui/icons-material/LogoutRounded";
import { motion, AnimatePresence } from "framer-motion";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "../store/useAuthStore";
import StatusChip from "../components/StatusChip";
import AddCarDialog from "../components/AddCarDialog";
import InviteMemberDialog from "../components/InviteMemberDialog";
import { formatCurrency, formatDate } from "../lib/format";
import {
  VehiclesAPI,
  VendorMembersAPI,
  BookingsAPI,
  DriversAPI,
  UsersAPI,
  VendorsAPI,
  AuthAPI,
} from "../api";

// KPI Card - modern with minimal rounding
function Kpi({ icon: Icon, label, value, tint, delay = 0, trend }) {
  const theme = useTheme();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25 }}
      style={{ flex: 1, minWidth: 180 }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          border: `1px solid ${alpha(tint, 0.15)}`,
          borderRadius: 2,
          transition: "all 0.2s ease",
          backgroundColor: alpha(tint, 0.02),
          "&:hover": {
            borderColor: tint,
            transform: "translateY(-2px)",
          },
        }}
      >
        <Stack spacing={0.75}>
          <Typography variant="caption" sx={{ color: alpha(theme.palette.text.secondary, 0.7), fontWeight: 600, letterSpacing: 0.5 }}>
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={800} sx={{ color: tint, lineHeight: 1.2 }}>
            {value}
          </Typography>
          
        </Stack>
        <Box
          sx={{
            width: 48,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: alpha(tint, 0.1),
            color: tint,
            borderRadius: 1.5,
          }}
        >
          <Icon sx={{ fontSize: 26 }} />
        </Box>
      </Paper>
    </motion.div>
  );
}

// Vehicle Card - clean with subtle rounding
function VehicleCard({ vehicle, onEdit, onDelete, language }) {
  const theme = useTheme();
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      style={{ flex: "1 1 calc(33.333% - 20px)", minWidth: 260 }}
    >
      <Paper
        elevation={0}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          borderRadius: 2.5,
          overflow: "hidden",
          transition: "all 0.25s ease",
          "&:hover": {
            borderColor: theme.palette.primary.main,
            transform: "translateY(-4px)",
            boxShadow: theme.shadows[4],
          },
        }}
      >
        <Box sx={{ position: "relative", height: 170, backgroundColor: alpha(theme.palette.common.black, 0.04) }}>
          <Box
            component="img"
            src={vehicle.image}
            alt={vehicle.name}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <Box sx={{ position: "absolute", top: 12, right: 12 }}>
            <Chip
              size="small"
              label={vehicle.status}
              sx={{
                fontWeight: 600,
                fontSize: "0.7rem",
                height: 24,
                borderRadius: 1,
                bgcolor: vehicle.status === "ACTIVE" ? "#10b981" : theme.palette.grey[700],
                color: "white",
              }}
            />
          </Box>
        </Box>

        <Box sx={{ p: 2.5, flex: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap>
                {vehicle.name}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                  {vehicle.year || "—"}
                </Typography>
                <Box sx={{ width: 3, height: 3, borderRadius: "50%", bgcolor: "text.disabled" }} />
                <Typography variant="caption" color="text.secondary" noWrap>
                  {vehicle.licensePlate}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="h6" fontWeight={800} color="primary.main">
                {formatCurrency(vehicle.pricePerDay, language)}
              </Typography>
              <Typography variant="caption" color="text.secondary">/ day</Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Typography variant="body2" sx={{ fontSize: "1rem" }}>📍</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {vehicle.location}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", mt: 0.75 }}>
            <StarIcon sx={{ fontSize: 14, color: "#fbbf24" }} />
            <Typography variant="caption" fontWeight={600}>
              {vehicle.rating}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              (128 reviews)
            </Typography>
          </Box>
        </Box>

        <Divider />

        <Box sx={{ p: 1.5, display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            size="small"
            startIcon={<EditIcon sx={{ fontSize: 16 }} />}
            onClick={() => onEdit(vehicle.raw)}
            sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 500 }}
          >
            Edit
          </Button>
          <Button
            fullWidth
            variant="outlined"
            size="small"
            color="error"
            startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
            onClick={() => onDelete(vehicle.id)}
            sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 500 }}
          >
            Delete
          </Button>
        </Box>
      </Paper>
    </motion.div>
  );
}

// Booking Row Component
function BookingRow({ booking, drivers, onApprove, onReject, onComplete, onAssignDriver, language }) {
  const theme = useTheme();
  
  return (
    <TableRow hover sx={{ "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.02) } }}>
      <TableCell sx={{ py: 1.5 }}>
        <Typography fontFamily="monospace" variant="body2" fontWeight={600}>
          #{String(booking.id).slice(-8)}
        </Typography>
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: "0.75rem", bgcolor: alpha(theme.palette.primary.main, 0.1), borderRadius: 1.5 }}>
            {booking.customerName.charAt(0)}
          </Avatar>
          <Typography variant="body2" fontWeight={500}>{booking.customerName}</Typography>
        </Box>
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>{booking.carName}</TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <Typography variant="caption" display="block" fontWeight={500}>
          {formatDate(booking.start_at, "DD MMM YYYY", language)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          → {formatDate(booking.end_at, "DD MMM YYYY", language)}
        </Typography>
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <Typography fontWeight={700} color="success.main">
          {formatCurrency(booking.total_amount, language)}
        </Typography>
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <Chip
          label={booking.type === "WITH_DRIVER" ? "With Driver" : "Self Drive"}
          size="small"
          color={booking.type === "WITH_DRIVER" ? "primary" : "default"}
          variant="outlined"
          sx={{ borderRadius: 1, fontWeight: 500 }}
        />
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <StatusChip status={booking.status} />
      </TableCell>
      <TableCell align="right" sx={{ py: 1.5 }}>
        <Box sx={{ display: "flex", gap: 0.75, justifyContent: "flex-end" }}>
          {booking.type === "WITH_DRIVER" && ["PENDING", "APPROVED", "ACTIVE"].includes(booking.status) && (
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <Select
                value={booking.driver ?? ""}
                displayEmpty
                onChange={(e) => onAssignDriver(booking.id, e.target.value)}
                sx={{ borderRadius: 1, fontSize: "0.75rem" }}
              >
                <MenuItem value="">Assign Driver</MenuItem>
                {drivers.map((d) => (
                  <MenuItem key={d.id} value={d.id}>{d.full_name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          {booking.status === "PENDING" && (
            <Box sx={{ display: "flex", gap: 0.5 }}>
              <Tooltip title="Approve">
                <IconButton size="small" color="success" onClick={() => onApprove(booking.id)}>
                  <CheckIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Reject">
                <IconButton size="small" color="error" onClick={() => onReject(booking.id)}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
          
          {(booking.status === "APPROVED" || booking.status === "ACTIVE") && (
            <Button size="small" variant="contained" onClick={() => onComplete(booking.id)} sx={{ borderRadius: 1.5, textTransform: "none" }}>
              Complete
            </Button>
          )}
        </Box>
      </TableCell>
    </TableRow>
  );
}

// Normalize vehicle data
const normalize = (v, vendor) => ({
  id: v.id,
  raw: v,
  name: `${v.make || v.brand || ""} ${v.model || ""}`.trim(),
  image:
    (typeof v.images?.[0] === "string" ? v.images?.[0] : v.images?.[0]?.image) ||
    "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800",
  location: v.location || v.city || "—",
  pricePerDay: Number(v.daily_rate ?? v.price_per_day ?? v.pricePerDay ?? 0),
  year: v.year,
  licensePlate: v.license_plate || "—",
  status: v.status || "DRAFT",
  rating: vendor?.rating ?? 4.8,
});

export default function VendorDashboardPage() {
  const theme = useTheme();
  const search = useSearch({ strict: false });
  const navigate = useNavigate({ from: "/vendor" });
  const { user, vendor, logout, hydrate, setVendor, language } = useAuthStore();
  
  const isCompany = vendor?.type === "COMPANY";
  
  const tabMap = useMemo(() => ({ overview: 0, fleet: 1, bookings: 2, earnings: 3, profile: 4, staff: 5 }), []);
  const reverseTabMap = useMemo(() => ({ 0: "overview", 1: "fleet", 2: "bookings", 3: "earnings", 4: "profile", 5: "staff" }), []);
  
  const initialTab = useMemo(() => {
    const tabValue = tabMap[search.tab];
    return tabValue !== undefined ? tabValue : 0;
  }, [search.tab, tabMap]);
  
  const [tab, setTab] = useState(initialTab);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  
  useEffect(() => {
    const nextTab = tabMap[search.tab];
    if (nextTab !== undefined && nextTab !== tab) setTab(nextTab);
  }, [search.tab, tab, tabMap]);
  
  const handleTabChange = (_, newTab) => {
    setTab(newTab);
    navigate({ search: (prev) => ({ ...prev, tab: reverseTabMap[newTab] }), replace: true });
  };
  
  const VENDOR_ID = vendor?.id;
  
  const initials = (user?.full_name || user?.email || "?")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  
  // State
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [remoteBookings, setRemoteBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [members, setMembers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [users, setUsers] = useState([]);
  const [carDialog, setCarDialog] = useState({ open: false, vehicle: null });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [profileName, setProfileName] = useState(vendor?.name || "");
  const [profileDesc, setProfileDesc] = useState(vendor?.description || "");
  const [profileType, setProfileType] = useState(vendor?.type || "INDIVIDUAL");
  const [profileSaving, setProfileSaving] = useState(false);
  const [vendorDetails, setVendorDetails] = useState(null);
  const [loadingVendorDetails, setLoadingVendorDetails] = useState(false);

  const [profileForm, setProfileForm] = useState({
    full_name: "",
    email: "",
    phone: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    old_password: "",
    new_password: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteInfo, setDeleteInfo] = useState("");
  const [addDriverOpen, setAddDriverOpen] = useState(false);
  const [driverName, setDriverName] = useState("");
  const [driverLicense, setDriverLicense] = useState("");
  const [driverSubmitting, setDriverSubmitting] = useState(false);
  const [driverError, setDriverError] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  
  // Load functions
  const loadVehicles = async () => {
    if (!VENDOR_ID) return;
    setLoadingVehicles(true);
    try {
      const data = await VehiclesAPI.list({ vendor: VENDOR_ID });
      const list = Array.isArray(data) ? data : [];
      setVehicles(list.map((v) => normalize(v, vendor)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingVehicles(false);
    }
  };
  
  const loadBookings = async () => {
    setLoadingBookings(true);
    try {
      const data = await BookingsAPI.list();
      setRemoteBookings(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBookings(false);
    }
  };
  
  const loadMembers = async () => {
    if (vendor?.type !== "COMPANY") return;
    try {
      const data = await VendorMembersAPI.list({ vendor: VENDOR_ID });
      setMembers(Array.isArray(data) ? data : []);
    } catch {
      setMembers([]);
    }
  };
  
  const loadDrivers = async () => {
    if (!VENDOR_ID) return;
    try {
      const data = await DriversAPI.list({ vendor: VENDOR_ID });
      setDrivers(Array.isArray(data) ? data : []);
    } catch {
      setDrivers([]);
    }
  };
  
  const loadUsers = async () => {
    try {
      const data = await UsersAPI.list();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setUsers([]);
    }
  };
  
  const loadVendorDetails = async () => {
    if (!VENDOR_ID) return;
    setLoadingVendorDetails(true);
    try {
      const data = await VendorsAPI.get(VENDOR_ID);
      setVendorDetails(data);
      if (data) {
        setProfileName(data.name || "");
        setProfileDesc(data.description || "");
        setProfileType(data.type || "INDIVIDUAL");
      }
    } catch (e) {
      console.error("Failed to load vendor details:", e);
    } finally {
      setLoadingVendorDetails(false);
    }
  };
  
  useEffect(() => {
    loadVehicles();
    loadBookings();
    loadMembers();
    loadDrivers();
    loadUsers();
    loadVendorDetails();
  }, [vendor?.id]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);
  
  useEffect(() => setPage(0), [vehicles.length]);
  
  const paged = vehicles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  
  const resolvedBookings = useMemo(() => {
    return remoteBookings.map((b) => {
      const v = vehicles.find((veh) => veh.id === b.vehicle) || { name: `Vehicle #${String(b.vehicle).slice(-6)}` };
      const u = users.find((usr) => usr.id === b.user);
      const driverId = b.driver && typeof b.driver === "object" ? b.driver.id : b.driver;
      const d = drivers.find((drv) => drv.id === driverId);
      const days = Math.max(1, Math.round((new Date(b.end_at) - new Date(b.start_at)) / 86400000) || 1);
      
      return {
        id: b.id,
        vehicle: b.vehicle,
        driver: driverId,
        driverName: b.driver_name || (d ? d.full_name : null),
        type: b.type,
        status: b.status,
        start_at: b.start_at,
        end_at: b.end_at,
        total_amount: b.total_amount,
        carName: v.name,
        customerName: u ? u.full_name || u.email : "Customer",
        days,
      };
    });
  }, [remoteBookings, vehicles, users, drivers]);
  
  const pending = useMemo(() => resolvedBookings.filter((b) => b.status === "PENDING"), [resolvedBookings]);
  const activeTrips = useMemo(() => resolvedBookings.filter((b) => b.status === "APPROVED" || b.status === "ACTIVE"), [resolvedBookings]);
  const revenue = useMemo(() => resolvedBookings.filter((b) => b.status !== "REJECTED" && b.status !== "CANCELLED").reduce((s, b) => s + (Number(b.total_amount) || 0), 0), [resolvedBookings]);
  
  const handleApprove = async (id) => {
    try {
      await BookingsAPI.approve(id);
      loadBookings();
      setSnackbar({ open: true, message: "Booking approved", severity: "success" });
    } catch (e) {
      setSnackbar({ open: true, message: e.message || "Failed to approve", severity: "error" });
    }
  };
  
  const handleReject = async (id) => {
    try {
      await BookingsAPI.reject(id);
      loadBookings();
      setSnackbar({ open: true, message: "Booking rejected", severity: "info" });
    } catch (e) {
      setSnackbar({ open: true, message: e.message || "Failed to reject", severity: "error" });
    }
  };
  
  const handleComplete = async (id) => {
    try {
      await BookingsAPI.complete(id);
      loadBookings();
      setSnackbar({ open: true, message: "Trip completed", severity: "success" });
    } catch (e) {
      setSnackbar({ open: true, message: e.message || "Failed to complete", severity: "error" });
    }
  };
  
  const handleAssignDriver = async (bookingId, driverId) => {
    try {
      await BookingsAPI.assignDriver(bookingId, driverId || null);
      loadBookings();
      setSnackbar({ open: true, message: "Driver assigned", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to assign driver", severity: "error" });
    }
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this vehicle?")) return;
    try {
      await VehiclesAPI.remove(id);
      setVehicles((arr) => arr.filter((v) => v.id !== id));
      setSnackbar({ open: true, message: "Vehicle deleted", severity: "success" });
    } catch (e) {
      setSnackbar({ open: true, message: e.message || "Failed to delete", severity: "error" });
    }
  };
  
  const handleAddDriver = async (e) => {
    e.preventDefault();
    if (!driverName.trim() || !driverLicense.trim()) return;
    setDriverSubmitting(true);
    setDriverError("");
    try {
      const newDriver = await DriversAPI.create({
        vendor: VENDOR_ID,
        full_name: driverName.trim(),
        license_number: driverLicense.trim(),
        is_active: true,
      });
      setDrivers((arr) => [...arr, newDriver]);
      setAddDriverOpen(false);
      setDriverName("");
      setDriverLicense("");
      setSnackbar({ open: true, message: "Driver added", severity: "success" });
    } catch (err) {
      setDriverError(err.message || "Failed to add driver");
    } finally {
      setDriverSubmitting(false);
    }
  };
  
  const handleDeleteDriver = async (id) => {
    if (!window.confirm("Remove this driver?")) return;
    try {
      await DriversAPI.remove(id);
      setDrivers((arr) => arr.filter((d) => d.id !== id));
      setSnackbar({ open: true, message: "Driver removed", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to remove driver", severity: "error" });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await AuthAPI.updateMe(profileForm);
      await hydrate();
      setSnackbar({ open: true, message: "Profile updated successfully.", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to update profile.", severity: "error" });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    try {
      await AuthAPI.changePassword(passwordForm);
      setSnackbar({ open: true, message: "Password changed successfully.", severity: "success" });
      setPasswordForm({ old_password: "", new_password: "" });
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to change password.", severity: "error" });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError("");
    setDeleteInfo("");
    if (!deletePassword.trim()) {
      setDeleteError("Please enter your password to confirm account deletion.");
      return;
    }
    setDeleteLoading(true);
    try {
      await AuthAPI.deleteAccount({ password: deletePassword });
      logout({ redirect: true });
    } catch (err) {
      const message = err.response?.data?.password?.[0] || err.response?.data?.detail || err.message || "Unable to process account deletion at this time.";
      setDeleteError(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleVendorSubmit = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    setProfileSaving(true);
    try {
      const updated = await VendorsAPI.update(VENDOR_ID, {
        name: profileName.trim(),
        description: profileDesc.trim(),
        type: profileType,
      });
      setVendor({ id: updated.id, type: updated.type, name: updated.name });
      setVendorDetails(updated);
      setSnackbar({ open: true, message: "Vendor details updated successfully.", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to update vendor details.", severity: "error" });
    } finally {
      setProfileSaving(false);
    }
  };
  
  if (!vendor) {
    return <CreateVendorForm />;
  }
  
  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", py: 4, px: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 4 }}>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
              fontWeight: 700,
              fontSize: "1.5rem",
              borderRadius: 2,
            }}
          >
            {vendor.name?.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              {vendor.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {vendor.type === "COMPANY" ? "Company Account" : "Individual Owner"}
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCarDialog({ open: true, vehicle: null })}
          sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, px: 3, py: 1 }}
        >
          Add Vehicle
        </Button>
      </Box>
      
      <AddCarDialog open={carDialog.open} vehicle={carDialog.vehicle} vendorId={VENDOR_ID} onClose={() => setCarDialog({ open: false, vehicle: null })} onSaved={() => loadVehicles()} />
      <InviteMemberDialog open={inviteOpen} onClose={() => setInviteOpen(false)} vendorId={VENDOR_ID} members={members} onInvited={(m) => setMembers((arr) => [...arr, m])} onRemoved={(id) => setMembers((arr) => arr.filter((m) => m.id !== id))} />
      
      {/* KPI Row - Flex with equal distribution */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 4 }}>
        <Kpi icon={DirectionsCarIcon} label="Active Vehicles" value={vehicles.length} tint="#2563eb" delay={0} trend={12} />
        <Kpi icon={EventAvailableIcon} label="Pending Bookings" value={pending.length} tint="#f59e0b" delay={0.05} trend={-5} />
        <Kpi icon={LocalShippingIcon} label="Active Trips" value={activeTrips.length} tint="#10b981" delay={0.1} trend={8} />
        <Kpi icon={PaidIcon} label="Total Revenue" value={formatCurrency(revenue, language)} tint="#8b5cf6" delay={0.15} trend={24} />
      </Box>
      
      {/* Tabs - Spread evenly across width - Hide Team tab for Individual */}
      <Paper elevation={0} sx={{ border: `1px solid ${alpha(theme.palette.divider, 0.6)}`, borderRadius: 2.5, overflow: "hidden", mb: 3 }}>
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.875rem",
              minHeight: 56,
              py: 1.5,
            },
          }}
        >
          <Tab label="Overview" />
          <Tab label={`Fleet (${vehicles.length})`} />
          <Tab label={`Bookings${pending.length ? ` • ${pending.length}` : ""}`} />
          <Tab label="Earnings" />
          <Tab label="Profile" />
          {/* Only show Team tab for Company accounts */}
          {isCompany && <Tab label="Team" />}
        </Tabs>
      </Paper>
      
      {/* Main Content */}
      <AnimatePresence mode="wait">
        {/* Overview Tab */}
        {tab === 0 && (
          <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} mb={2.5}>Recent Vehicles</Typography>
                {vehicles.length === 0 ? (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>No vehicles added yet.</Alert>
                ) : (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    {vehicles.slice(0, 4).map((vehicle) => (
                      <Paper key={vehicle.id} variant="outlined" sx={{ p: 2, display: "flex", gap: 2, flex: "1 1 calc(50% - 16px)", minWidth: 260, borderRadius: 2 }}>
                        <Box component="img" src={vehicle.image} alt={vehicle.name} sx={{ width: 80, height: 60, objectFit: "cover", borderRadius: 1.5 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight={700}>{vehicle.name}</Typography>
                          <Typography variant="caption" color="text.secondary" display="block">{vehicle.location}</Typography>
                          <Typography variant="caption" fontWeight={600} color="primary.main">{formatCurrency(vehicle.pricePerDay, language)}/day</Typography>
                        </Box>
                      </Paper>
                    ))}
                  </Box>
                )}
              </Box>
              
              <Box>
                <Typography variant="subtitle1" fontWeight={700} mb={2.5}>Recent Bookings</Typography>
                {resolvedBookings.length === 0 ? (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>No bookings yet.</Alert>
                ) : (
                  <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "auto" }}>
                    <Table sx={{ minWidth: 600 }}>
                      <TableHead>
                        <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.04) }}>
                          <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Dates</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {resolvedBookings.slice(0, 5).map((booking) => (
                          <TableRow key={booking.id} hover>
                            <TableCell><Typography fontFamily="monospace" variant="body2">#{String(booking.id).slice(-6)}</Typography></TableCell>
                            <TableCell>{booking.customerName}</TableCell>
                            <TableCell>{booking.carName}</TableCell>
                            <TableCell>{formatDate(booking.start_at, "DD MMM", language)} - {formatDate(booking.end_at, "DD MMM", language)}</TableCell>
                            <TableCell>{formatCurrency(booking.total_amount, language)}</TableCell>
                            <TableCell><StatusChip status={booking.status} /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                )}
              </Box>
            </Box>
          </motion.div>
        )}
        
        {/* Fleet Tab */}
        {tab === 1 && (
          <motion.div key="fleet" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {loadingVehicles ? (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.5 }}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Box key={i} sx={{ flex: "1 1 calc(33.333% - 20px)", minWidth: 260 }}>
                    <Skeleton variant="rounded" height={340} sx={{ borderRadius: 2.5 }} />
                  </Box>
                ))}
              </Box>
            ) : vehicles.length === 0 ? (
              <Paper sx={{ py: 8, textAlign: "center", borderRadius: 2 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>No vehicles in your fleet</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCarDialog({ open: true, vehicle: null })} sx={{ mt: 2, borderRadius: 2 }}>Add Your First Vehicle</Button>
              </Paper>
            ) : (
              <>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.5 }}>
                  <AnimatePresence mode="popLayout">
                    {paged.map((vehicle) => (
                      <VehicleCard key={vehicle.id} vehicle={vehicle} onEdit={(v) => setCarDialog({ open: true, vehicle: v })} onDelete={handleDelete} language={language} />
                    ))}
                  </AnimatePresence>
                </Box>
                <TablePagination
                  component="div"
                  count={vehicles.length}
                  page={page}
                  onPageChange={(_, p) => setPage(p)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                  rowsPerPageOptions={[6, 12, 24]}
                  sx={{ mt: 3 }}
                />
              </>
            )}
          </motion.div>
        )}
        
        {/* Bookings Tab */}
        {tab === 2 && (
          <motion.div key="bookings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {loadingBookings ? (
              <Box sx={{ py: 6, textAlign: "center" }}><CircularProgress size={40} /></Box>
            ) : resolvedBookings.length === 0 ? (
              <Paper sx={{ py: 8, textAlign: "center", borderRadius: 2 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>No bookings yet</Typography>
              </Paper>
            ) : (
              <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "auto" }}>
                <Table sx={{ minWidth: 1000 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.04) }}>
                      <TableCell sx={{ fontWeight: 600 }}>Booking ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Period</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {resolvedBookings.map((booking) => (
                      <BookingRow
                        key={booking.id}
                        booking={booking}
                        drivers={drivers}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onComplete={handleComplete}
                        onAssignDriver={handleAssignDriver}
                        language={language}
                      />
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            )}
          </motion.div>
        )}
        
        {/* Earnings Tab */}
        {tab === 3 && (
          <motion.div key="earnings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              <Box sx={{ flex: "1 1 320px" }}>
                <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: "hidden" }}>
                  <Box sx={{ p: 3, backgroundColor: alpha(theme.palette.success.main, 0.04) }}>
                    <Typography variant="overline" sx={{ color: "text.secondary", fontWeight: 600 }}>Total Revenue</Typography>
                    <Typography variant="h2" fontWeight={800} color="success.main" gutterBottom>
                      {formatCurrency(revenue, language)}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
                      <Chip icon={<TrendingUpIcon />} label="+24% vs last month" size="small" color="success" variant="outlined" sx={{ borderRadius: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        {resolvedBookings.filter((b) => b.status === "COMPLETED").length} completed trips
                      </Typography>
                    </Box>
                  </Box>
                  <Divider />
                  <Box sx={{ p: 3 }}>
                    <Typography variant="subtitle2" fontWeight={700} mb={2.5}>Earnings Breakdown</Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" color="text.secondary">Total Bookings</Typography>
                        <Typography fontWeight={600}>{resolvedBookings.length}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" color="text.secondary">Completed Trips</Typography>
                        <Typography fontWeight={600} color="success.main">{resolvedBookings.filter((b) => b.status === "COMPLETED").length}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" color="text.secondary">Pending Approval</Typography>
                        <Typography fontWeight={600} color="warning.main">{pending.length}</Typography>
                      </Box>
                      <Divider />
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" color="text.secondary">Average per Trip</Typography>
                        <Typography fontWeight={700}>
                          {resolvedBookings.filter((b) => b.status === "COMPLETED").length > 0
                            ? formatCurrency(revenue / resolvedBookings.filter((b) => b.status === "COMPLETED").length, language)
                            : formatCurrency(0, language)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              </Box>
              
              <Box sx={{ flex: "2 1 480px" }}>
                <Typography variant="subtitle1" fontWeight={700} mb={2}>Transaction History</Typography>
                {resolvedBookings.filter((b) => b.status === "COMPLETED").length === 0 ? (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>No completed transactions yet.</Alert>
                ) : (
                  <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "auto" }}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.04) }}>
                          <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Period</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>Amount</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {resolvedBookings.filter((b) => b.status === "COMPLETED").map((booking) => (
                          <TableRow key={booking.id} hover>
                            <TableCell><Typography fontFamily="monospace" variant="body2">#{String(booking.id).slice(-6)}</Typography></TableCell>
                            <TableCell>{booking.carName}</TableCell>
                            <TableCell>{booking.customerName}</TableCell>
                            <TableCell>{formatDate(booking.start_at, "DD MMM", language)} - {formatDate(booking.end_at, "DD MMM", language)}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: "success.main" }}>+{formatCurrency(booking.total_amount, language)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                )}
              </Box>
            </Box>
          </motion.div>
        )}
        
        {/* Profile Tab */}
        {tab === 4 && (
          <motion.div key="profile" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3.5, alignItems: "flex-start" }}>
              {/* Left Column - Forms */}
              <Box sx={{ flex: "2 1 500px", display: "flex", flexDirection: "column", gap: 3.5 }}>
                {/* Profile Details Card */}
                <Paper variant="outlined" sx={{ borderRadius: 2.5, p: 3 }}>
                  <Typography variant="h6" fontWeight={700} mb={2.5}>
                    Profile Details
                  </Typography>
                  <Box component="form" onSubmit={handleProfileSubmit}>
                    <Stack spacing={2.5}>
                      <TextField
                        label="Full Name"
                        value={profileForm.full_name}
                        onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                        fullWidth
                      />
                      <TextField
                        label="Email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        fullWidth
                      />
                      <TextField
                        label="Phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        fullWidth
                      />
                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                          type="submit"
                          variant="contained"
                          disabled={profileLoading}
                          startIcon={profileLoading && <CircularProgress size={20} />}
                          sx={{ px: 4, py: 1, fontWeight: 700, borderRadius: 2, textTransform: "none" }}
                        >
                          Save Changes
                        </Button>
                      </Box>
                    </Stack>
                  </Box>
                </Paper>

                {/* Vendor Information Card */}
                <Paper variant="outlined" sx={{ borderRadius: 2.5, p: 3 }}>
                  <Typography variant="h6" fontWeight={700} mb={2.5}>
                    Vendor Information
                  </Typography>
                  <Box component="form" onSubmit={handleVendorSubmit}>
                    <Stack spacing={2.5}>
                      <TextField
                        label="Vendor Name"
                        required
                        fullWidth
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        disabled={profileSaving}
                      />
                      <TextField
                        select
                        label="Vendor Type"
                        value={profileType}
                        onChange={(e) => setProfileType(e.target.value)}
                        fullWidth
                        disabled={profileSaving}
                      >
                        <MenuItem value="INDIVIDUAL">Individual Owner (Private Fleet)</MenuItem>
                        <MenuItem value="COMPANY">Registered Business (Agency / Dealership)</MenuItem>
                      </TextField>
                      <TextField
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        value={profileDesc}
                        onChange={(e) => setProfileDesc(e.target.value)}
                        disabled={profileSaving}
                        placeholder="Tell customers about your fleet, services, and experience..."
                      />
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1 }}>
                        <Typography color="text.secondary" variant="body2">
                          <strong>Verification Status:</strong>{" "}
                          {vendorDetails?.is_verified ? (
                            <Chip label="Verified" color="success" size="small" sx={{ borderRadius: 1, fontWeight: 600 }} />
                          ) : (
                            <Chip label="Pending Verification" color="warning" size="small" sx={{ borderRadius: 1, fontWeight: 600 }} />
                          )}
                        </Typography>
                        <Button
                          type="submit"
                          variant="contained"
                          disabled={profileSaving}
                          startIcon={profileSaving && <CircularProgress size={20} />}
                          sx={{ px: 4, py: 1, fontWeight: 700, borderRadius: 2, textTransform: "none" }}
                        >
                          Save Vendor Info
                        </Button>
                      </Box>
                    </Stack>
                  </Box>
                </Paper>

                {/* Change Password Card */}
                <Paper variant="outlined" sx={{ borderRadius: 2.5, p: 3 }}>
                  <Typography variant="h6" fontWeight={700} mb={2.5}>
                    Change Password
                  </Typography>
                  <Box component="form" onSubmit={handlePasswordSubmit}>
                    <Stack spacing={2.5}>
                      <TextField
                        label="Current Password"
                        type="password"
                        value={passwordForm.old_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                        fullWidth
                        required
                      />
                      <TextField
                        label="New Password"
                        type="password"
                        value={passwordForm.new_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                        fullWidth
                        required
                        helperText="Must be at least 8 characters long."
                      />
                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                          type="submit"
                          variant="contained"
                          color="secondary"
                          disabled={passwordLoading}
                          startIcon={passwordLoading && <CircularProgress size={20} />}
                          sx={{ px: 4, py: 1, fontWeight: 700, borderRadius: 2, textTransform: "none" }}
                        >
                          Update Password
                        </Button>
                      </Box>
                    </Stack>
                  </Box>
                </Paper>
              </Box>

              {/* Right Column - User Summary & Account Metadata */}
              <Box sx={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 3.5 }}>
                {/* User Summary Sidebar */}
                <Paper variant="outlined" sx={{ borderRadius: 2.5, p: 3, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: "primary.main",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "2rem",
                      mb: 2,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  >
                    {initials}
                  </Avatar>
                  <Typography variant="h6" fontWeight={800} noWrap sx={{ maxWidth: "100%" }}>
                    {user?.full_name || "Your Account"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom noWrap sx={{ maxWidth: "100%", mb: 2 }}>
                    {user?.email}
                  </Typography>
                  
                  <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center" gap={1}>
                    {user?.role && (
                      <Chip
                        size="small"
                        label={user.role.replace("_", " ")}
                        sx={{ fontWeight: 600, textTransform: "capitalize" }}
                      />
                    )}
                    {vendor?.name && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={vendor.name}
                        color="primary"
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </Stack>
                </Paper>

                {/* Account Details & Settings Card */}
                <Paper variant="outlined" sx={{ borderRadius: 2.5, p: 3 }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={2.5}>
                    Account Details
                  </Typography>
                  
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mb: 3.5 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, display: "block" }}>
                        Account Type
                      </Typography>
                      <Chip
                        label={vendor?.type === "COMPANY" ? "Company Account" : "Individual Owner"}
                        color={vendor?.type === "COMPANY" ? "primary" : "default"}
                        size="small"
                        sx={{ mt: 0.5, fontWeight: 600, borderRadius: 1 }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, display: "block" }}>
                        Member Since
                      </Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
                        2024
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, display: "block" }}>
                        Account Status
                      </Typography>
                      <Chip
                        label="Active"
                        color="success"
                        size="small"
                        sx={{ mt: 0.5, borderRadius: 1, fontWeight: 600 }}
                      />
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <Button
                      color="error"
                      variant="outlined"
                      startIcon={<LogoutIcon />}
                      onClick={() => logout({ redirect: true })}
                      sx={{ fontWeight: 600, borderRadius: 2, textTransform: "none", py: 1 }}
                    >
                      Sign out
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => setDeleteDialogOpen(true)}
                      sx={{ fontWeight: 600, borderRadius: 2, textTransform: "none", py: 1 }}
                    >
                      Delete account
                    </Button>
                  </Box>
                </Paper>
              </Box>
            </Box>
          </motion.div>
        )}
        
        {/* Staff/Drivers Tab - Only shown for Company accounts */}
        {tab === 5 && isCompany && (
          <motion.div key="staff" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
              <Typography variant="h6" fontWeight={700}>Team Members</Typography>
              <Button variant="contained" startIcon={<GroupAddIcon />} onClick={() => setInviteOpen(true)} sx={{ borderRadius: 2, textTransform: "none" }}>
                Invite Member
              </Button>
            </Box>
            
            {members.length === 0 && (
              <Paper variant="outlined" sx={{ p: 6, textAlign: "center", borderRadius: 2.5 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>No team members yet</Typography>
                <Button variant="contained" startIcon={<GroupAddIcon />} onClick={() => setInviteOpen(true)} sx={{ mt: 2, borderRadius: 2 }}>Invite Your First Teammate</Button>
              </Paper>
            )}
            
            {members.length > 0 && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                {members.map((member) => (
                  <Paper key={member.id} variant="outlined" sx={{ p: 2, display: "flex", alignItems: "center", gap: 2, flex: "1 1 calc(33.333% - 16px)", minWidth: 280, borderRadius: 2 }}>
                    <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main, borderRadius: 1.5 }}>
                      {(member.email || "U").charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={600} noWrap>{member.email || member.user}</Typography>
                      <Typography variant="caption" color="text.secondary">Added {member.created_at?.slice(0, 10) || "recently"}</Typography>
                    </Box>
                    <Chip size="small" label={member.role} color={member.role === "MANAGER" ? "primary" : "default"} sx={{ borderRadius: 1 }} />
                    <IconButton size="small" color="error" onClick={async () => {
                      if (!window.confirm(`Remove ${member.email || member.user}?`)) return;
                      try {
                        await VendorMembersAPI.remove(member.id);
                        setMembers((arr) => arr.filter((x) => x.id !== member.id));
                        setSnackbar({ open: true, message: "Member removed", severity: "success" });
                      } catch (err) {
                        setSnackbar({ open: true, message: err.message || "Failed to remove", severity: "error" });
                      }
                    }}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Paper>
                ))}
              </Box>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Add Driver Dialog - Only shown for Company */}
      <Dialog open={addDriverOpen} onClose={() => setAddDriverOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1, fontWeight: 700 }}>Add New Driver</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleAddDriver} sx={{ mt: 1 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <TextField label="Full Name" required fullWidth value={driverName} onChange={(e) => setDriverName(e.target.value)} disabled={driverSubmitting} />
              <TextField label="License Number" required fullWidth value={driverLicense} onChange={(e) => setDriverLicense(e.target.value)} disabled={driverSubmitting} helperText="Driver's license identification number" />
              {driverError && <Alert severity="error" sx={{ borderRadius: 2 }}>{driverError}</Alert>}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setAddDriverOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddDriver} disabled={driverSubmitting || !driverName.trim() || !driverLicense.trim()} sx={{ borderRadius: 2 }}>
            {driverSubmitting ? "Adding..." : "Add Driver"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 1, fontWeight: 700 }}>Delete Account</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This action cannot be undone. Enter your password to confirm account deletion.
          </Typography>
          <TextField
            label="Current password"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            fullWidth
            required
            disabled={deleteLoading}
          />
          {deleteError && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{deleteError}</Alert>}
          {deleteInfo && <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>{deleteInfo}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleteLoading}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAccount}
            disabled={deleteLoading || !deletePassword.trim()}
            sx={{ borderRadius: 2 }}
          >
            {deleteLoading ? "Deleting..." : "Delete Account"}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} variant="filled" sx={{ width: "100%", borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Create Vendor Form Component
function CreateVendorForm({ onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("INDIVIDUAL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const newVendor = await VendorsAPI.create({ name, description, type });
      useAuthStore.getState().setVendor({ id: newVendor.id, type: newVendor.type, name: newVendor.name });
      if (onCreated) onCreated(newVendor);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to create vendor profile.");
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ borderRadius: 3, p: 4 }}>
        <Typography variant="h5" fontWeight={800} mb={1}>Create Vendor Profile</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>To start listing vehicles and managing bookings, please set up your vendor profile.</Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <TextField label="Vendor Name" required fullWidth value={name} onChange={(e) => setName(e.target.value)} disabled={submitting} />
            <TextField label="Description" fullWidth multiline rows={3} value={description} onChange={(e) => setDescription(e.target.value)} disabled={submitting} placeholder="Tell customers about your fleet..." />
            <FormControl fullWidth>
              <InputLabel>Vendor Type</InputLabel>
              <Select value={type} label="Vendor Type" onChange={(e) => setType(e.target.value)} disabled={submitting}>
                <MenuItem value="INDIVIDUAL">Individual Owner (Private Fleet)</MenuItem>
                <MenuItem value="COMPANY">Registered Business (Agency / Dealership)</MenuItem>
              </Select>
            </FormControl>
            {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}
            <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ borderRadius: 2, py: 1.2, textTransform: "none" }}>
              {submitting ? "Creating Profile..." : "Create Profile"}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}