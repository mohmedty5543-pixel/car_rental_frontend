import {
  Container,
  Paper,
  Stack,
  Typography,
  Avatar,
  Box,
  Chip,
  Divider,
  Button,
  TextField,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/PersonOutlineRounded";
import LogoutIcon from "@mui/icons-material/LogoutRounded";
import { useState, useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { AuthAPI, VendorsAPI } from "../api";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const vendor = useAuthStore((s) => s.vendor);
  const logout = useAuthStore((s) => s.logout);
  const hydrate = useAuthStore((s) => s.hydrate);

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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteInfo, setDeleteInfo] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [vendorForm, setVendorForm] = useState({ name: "", type: "INDIVIDUAL" });
  const [vendorLoading, setVendorLoading] = useState(false);
  const [vendorError, setVendorError] = useState("");
  const setVendor = useAuthStore((s) => s.setVendor);

  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    if (user) {
      setProfileForm({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (vendor) {
      setVendorForm({
        name: vendor.name || "",
        type: vendor.type || "INDIVIDUAL",
      });
    }
  }, [vendor]);

  const showMessage = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await AuthAPI.updateMe(profileForm);
      await hydrate();
      showMessage("Profile updated successfully.");
    } catch (err) {
      showMessage(err.message || "Failed to update profile.", "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    try {
      await AuthAPI.changePassword(passwordForm);
      showMessage("Password changed successfully.");
      setPasswordForm({ old_password: "", new_password: "" });
    } catch (err) {
      showMessage(err.message || "Failed to change password.", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleVendorSubmit = async (e) => {
    e.preventDefault();
    if (!vendor) return;
    setVendorError("");
    setVendorLoading(true);
    try {
      const updatedVendor = await VendorsAPI.update(vendor.id, vendorForm);
      setVendor({
        id: updatedVendor.id,
        name: updatedVendor.name,
        type: updatedVendor.type,
      });
      showMessage("Vendor details updated successfully.");
    } catch (err) {
      setVendorError(err.message || "Failed to update vendor information.");
      showMessage(err.message || "Failed to update vendor information.", "error");
    } finally {
      setVendorLoading(false);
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

  const initials = (user?.full_name || user?.email || "?")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" spacing={2} alignItems="center" mb={3}>
        <Avatar sx={{ width: 64, height: 64, bgcolor: "primary.main", fontWeight: 700 }}>
          {initials || <PersonIcon />}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" fontWeight={800} noWrap>
            {user?.full_name || user?.email || "Your profile"}
          </Typography>
          <Stack direction="row" spacing={1} mt={0.75} flexWrap="wrap">
            {user?.role && <Chip size="small" label={user.role.replace("_", " ")} />}
            {vendor?.name && <Chip size="small" variant="outlined" label={vendor.name} />}
          </Stack>
        </Box>
      </Stack>

      <Paper sx={{ p: { xs: 2.5, sm: 3.5 }, mb: 4, borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
        <Typography variant="h6" fontWeight={700} mb={2}>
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
                sx={{ px: 4, py: 1, fontWeight: 700 }}
              >
                Save Changes
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>

      {vendor && (
        <Paper sx={{ p: { xs: 2.5, sm: 3.5 }, mb: 4, borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Vendor Info
          </Typography>
          <Box component="form" onSubmit={handleVendorSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Vendor name"
                value={vendorForm.name}
                onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                fullWidth
                required
              />
              <TextField
                select
                label="Vendor type"
                value={vendorForm.type}
                onChange={(e) => setVendorForm({ ...vendorForm, type: e.target.value })}
                fullWidth
              >
                <MenuItem value="INDIVIDUAL">Individual</MenuItem>
                <MenuItem value="COMPANY">Company</MenuItem>
              </TextField>
              <Typography color="text.secondary">
                <strong>Status:</strong> {vendor.is_verified ? "Verified" : "Pending verification"}
              </Typography>
              {vendorError && <Alert severity="error">{vendorError}</Alert>}
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={vendorLoading}
                  sx={{ fontWeight: 700 }}
                >
                  {vendorLoading ? "Updating..." : "Save vendor changes"}
                </Button>
              </Box>
            </Stack>
          </Box>
        </Paper>
      )}

      <Paper sx={{ p: { xs: 2.5, sm: 3.5 }, mb: 4, borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
        <Typography variant="h6" fontWeight={700} mb={2}>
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
                sx={{ px: 4, py: 1, fontWeight: 700 }}
              >
                Update Password
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <Box sx={{ display: "flex", justifyContent: "center", flexDirection: "column", gap: 2 }}>
        <Button
          color="error"
          variant="outlined"
          startIcon={<LogoutIcon />}
          onClick={() => logout({ redirect: true })}
          sx={{ fontWeight: 700, borderRadius: 2 }}
        >
          Sign out
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={() => setDeleteDialogOpen(true)}
          sx={{ fontWeight: 700, borderRadius: 2 }}
        >
          Delete account
        </Button>
      </Box>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete account</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography color="text.secondary">
              Enter your password to confirm. Account deletion requires backend support and may not be available yet.
            </Typography>
            <TextField
              label="Password"
              type="password"
              fullWidth
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              error={Boolean(deleteError)}
              helperText={deleteError}
            />
            {deleteInfo && <Alert severity="info">{deleteInfo}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleteLoading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deleteLoading}
            onClick={handleDeleteAccount}
          >
            {deleteLoading ? <CircularProgress size={18} /> : "Confirm delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%", fontWeight: 500 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
