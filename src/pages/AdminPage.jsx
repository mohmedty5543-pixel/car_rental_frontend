import {
  Container,
  Typography,
  Grid,
  Paper,
  Stack,
  Tabs,
  Tab,
  Box,
  Avatar,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  Chip,
  Button,
  IconButton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Snackbar,
  Tooltip,
  useTheme,
  alpha,
  Card,
  CardContent,
  Divider,
  Fade,
  Zoom,
} from "@mui/material";
import { useEffect, useState } from "react";
import PeopleIcon from "@mui/icons-material/PeopleRounded";
import StoreIcon from "@mui/icons-material/StorefrontRounded";
import BookmarksIcon from "@mui/icons-material/BookmarksRounded";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutlineRounded";
import VerifiedIcon from "@mui/icons-material/VerifiedRounded";
import ShieldIcon from "@mui/icons-material/ShieldOutlined";
import InfoIcon from "@mui/icons-material/InfoOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUpRounded";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import CancelIcon from "@mui/icons-material/CancelRounded";
import CheckCircleIcon from "@mui/icons-material/CheckCircleRounded";
import { motion, AnimatePresence } from "framer-motion";
import { AdminAPI } from "../api";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency, formatDate } from "../lib/format";
import StatusChip from "../components/StatusChip";
import { PageSpinner } from "../components/Loading";

// Enhanced KPI Card
function Kpi({ icon: Icon, label, value, tint, delay = 0, trend }) {
  const theme = useTheme();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{ height: "100%" }}
    >
      <Card
        elevation={0}
        sx={{
          height: "100%",
          borderRadius: 2.5,
          border: `1px solid ${alpha(tint, 0.15)}`,
          background: `linear-gradient(135deg, ${alpha(tint, 0.03)} 0%, transparent 100%)`,
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: tint,
            boxShadow: `0 8px 24px ${alpha(tint, 0.12)}`,
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack spacing={0.75}>
              <Typography variant="caption" sx={{ color: alpha(theme.palette.text.secondary, 0.7), fontWeight: 600, letterSpacing: 0.5 }}>
                {label}
              </Typography>
              <Typography variant="h3" fontWeight={800} sx={{ color: tint }}>
                {value}
              </Typography>
             
            </Stack>
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: alpha(tint, 0.12),
                color: tint,
                width: 56,
                height: 56,
                borderRadius: 2,
              }}
            >
              <Icon sx={{ fontSize: 28 }} />
            </Avatar>
          </Stack>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function AdminPage() {
  const theme = useTheme();
  const { language } = useAppStore();

  const [tab, setTab] = useState(0);

  const handleTabChange = (_, newTab) => {
    setTab(newTab);
  };

  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);

  const [usersPage, setUsersPage] = useState(0);
  const [usersRowsPerPage, setUsersRowsPerPage] = useState(20);
  const [vendorsPage, setVendorsPage] = useState(0);
  const [vendorsRowsPerPage, setVendorsRowsPerPage] = useState(20);
  const [bookingsPage, setBookingsPage] = useState(0);
  const [bookingsRowsPerPage, setBookingsRowsPerPage] = useState(20);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const [editRoleOpen, setEditRoleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("CUSTOMER");
  const [deleteUserOpen, setDeleteUserOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersData = await AdminAPI.listUsers({ page: usersPage + 1, page_size: usersRowsPerPage });
      setUsers(usersData.results || usersData || []);
      setTotalUsers(usersData.count || (Array.isArray(usersData) ? usersData.length : 0));

      const vendorsData = await AdminAPI.listVendors({ page: vendorsPage + 1, page_size: vendorsRowsPerPage });
      setVendors(vendorsData.results || vendorsData || []);
      setTotalVendors(vendorsData.count || (Array.isArray(vendorsData) ? vendorsData.length : 0));

      const bookingsData = await AdminAPI.listBookings({ page: bookingsPage + 1, page_size: bookingsRowsPerPage });
      setBookings(bookingsData.results || bookingsData || []);
      setTotalBookings(bookingsData.count || (Array.isArray(bookingsData) ? bookingsData.length : 0));
    } catch (e) {
      console.error(e);
      setSnackbar({ open: true, message: "Failed to load admin dashboard data.", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [usersPage, usersRowsPerPage, vendorsPage, vendorsRowsPerPage, bookingsPage, bookingsRowsPerPage]);

  const refetchTab = async (targetTab) => {
    try {
      if (targetTab === 0) {
        const usersData = await AdminAPI.listUsers({ page: usersPage + 1, page_size: usersRowsPerPage });
        setUsers(usersData.results || usersData || []);
        setTotalUsers(usersData.count || (Array.isArray(usersData) ? usersData.length : 0));
      } else if (targetTab === 1) {
        const vendorsData = await AdminAPI.listVendors({ page: vendorsPage + 1, page_size: vendorsRowsPerPage });
        setVendors(vendorsData.results || vendorsData || []);
        setTotalVendors(vendorsData.count || (Array.isArray(vendorsData) ? vendorsData.length : 0));
      } else if (targetTab === 2) {
        const bookingsData = await AdminAPI.listBookings({ page: bookingsPage + 1, page_size: bookingsRowsPerPage });
        setBookings(bookingsData.results || bookingsData || []);
        setTotalBookings(bookingsData.count || (Array.isArray(bookingsData) ? bookingsData.length : 0));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await AdminAPI.updateUserRole(selectedUser.id, selectedRole);
      setSnackbar({ open: true, message: "User role updated successfully.", severity: "success" });
      setEditRoleOpen(false);
      refetchTab(0);
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to update role.", severity: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await AdminAPI.deleteUser(selectedUser.id);
      setSnackbar({ open: true, message: "User deleted successfully.", severity: "success" });
      setDeleteUserOpen(false);
      refetchTab(0);
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to delete user.", severity: "error" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleVerify = async (vendor) => {
    try {
      await AdminAPI.verifyVendor(vendor.id, !vendor.is_verified);
      setSnackbar({
        open: true,
        message: `Vendor ${vendor.name} is now ${!vendor.is_verified ? "Verified" : "Unverified"}.`,
        severity: "success",
      });
      refetchTab(1);
    } catch (err) {
      setSnackbar({ open: true, message: err.message || "Failed to update vendor verification.", severity: "error" });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <PageSpinner label="Loading admin dashboard..." />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: alpha(theme.palette.background.default, 0.4), minHeight: "100vh" }}>
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Header */}
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} mb={4}>
          <Box>
            <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 700, letterSpacing: 1 }}>
              Administration
            </Typography>
            <Typography variant="h4" fontWeight={800}>
              Admin Console
            </Typography>
            
          </Box>
          <Chip
            icon={<ShieldIcon />}
            label="Superuser Mode"
            color="secondary"
            sx={{ fontWeight: 700, borderRadius: 1.5, px: 1 }}
          />
        </Stack>

        {/* KPI Stats Row */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={4}>
            <Kpi icon={PeopleIcon} label="Total Users" value={totalUsers.toLocaleString()} tint="#2563eb" delay={0} trend={12} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Kpi icon={StoreIcon} label="Registered Vendors" value={totalVendors.toLocaleString()} tint="#10b981" delay={0.05} trend={8} />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Kpi icon={BookmarksIcon} label="Total Bookings" value={totalBookings.toLocaleString()} tint="#f59e0b" delay={0.1} trend={24} />
          </Grid>
        </Grid>

        {/* Data Panel */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            overflow: "hidden",
            bgcolor: theme.palette.background.paper,
          }}
        >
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
                fontSize: "0.9rem",
                py: 2,
                minHeight: 56,
              },
            }}
          >
            <Tab icon={<PeopleIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="Users & Roles" />
            <Tab icon={<StoreIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="Vendors" />
            <Tab icon={<BookmarksIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="Bookings" />
          </Tabs>

          <Box sx={{ p: { xs: 2, md: 3 } }}>
            <AnimatePresence mode="wait">
              {/* Users Tab */}
              {tab === 0 && (
                <motion.div
                  key="users-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Box sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 800 }}>
                      <TableHead>
                        <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                          <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Permissions</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {users.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                              <Typography color="text.secondary">No users registered yet.</Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          users.map((u, idx) => (
                            <TableRow key={u.id} hover sx={{ "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
                              <TableCell>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: "primary.main", width: 36, height: 36, fontWeight: 600 }}>
                                    {(u.full_name || u.email || "?")[0].toUpperCase()}
                                  </Avatar>
                                  <Typography fontWeight={600} variant="body2">
                                    {u.full_name || "—"}
                                  </Typography>
                                </Stack>
                              </TableCell>
                              <TableCell>{u.email}</TableCell>
                              <TableCell>{u.phone || "—"}</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={u.role}
                                  color={u.role === "ADMIN" ? "secondary" : u.role.startsWith("VENDOR") ? "info" : "default"}
                                  sx={{ fontWeight: 600, borderRadius: 1 }}
                                />
                              </TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={0.5}>
                                  {u.is_superuser && (
                                    <Chip size="small" label="Superuser" color="success" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1 }} />
                                  )}
                                  {u.is_staff && (
                                    <Chip size="small" label="Staff" color="primary" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1 }} />
                                  )}
                                  {!u.is_superuser && !u.is_staff && (
                                    <Typography variant="body2" color="text.secondary">—</Typography>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell align="right">
                                <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                  <Tooltip title="Edit Role">
                                    <IconButton
                                      size="small"
                                      sx={{ borderRadius: 1, "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.08) } }}
                                      onClick={() => {
                                        setSelectedUser(u);
                                        setSelectedRole(u.role);
                                        setEditRoleOpen(true);
                                      }}
                                    >
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Delete Account">
                                    <IconButton
                                      size="small"
                                      color="error"
                                      sx={{ borderRadius: 1 }}
                                      onClick={() => {
                                        setSelectedUser(u);
                                        setDeleteUserOpen(true);
                                      }}
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Box>
                  <TablePagination
                    component="div"
                    count={totalUsers}
                    page={usersPage}
                    onPageChange={(_, p) => setUsersPage(p)}
                    rowsPerPage={usersRowsPerPage}
                    onRowsPerPageChange={(e) => {
                      setUsersRowsPerPage(parseInt(e.target.value, 10));
                      setUsersPage(0);
                    }}
                    rowsPerPageOptions={[10, 20, 50]}
                    sx={{ mt: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}
                  />
                </motion.div>
              )}

              {/* Vendors Tab */}
              {tab === 1 && (
                <motion.div
                  key="vendors-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Box sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 800 }}>
                      <TableHead>
                        <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                          <TableCell sx={{ fontWeight: 700 }}>Vendor</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Owner</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {vendors.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                              <Typography color="text.secondary">No vendors registered yet.</Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          vendors.map((v) => (
                            <TableRow key={v.id} hover sx={{ "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
                              <TableCell>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: "success.main", width: 36, height: 36, fontWeight: 600 }}>
                                    {v.name[0].toUpperCase()}
                                  </Avatar>
                                  <Typography fontWeight={600} variant="body2">
                                    {v.name}
                                  </Typography>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={v.type}
                                  variant="outlined"
                                  color={v.type === "COMPANY" ? "primary" : "default"}
                                  sx={{ fontWeight: 600, borderRadius: 1 }}
                                />
                              </TableCell>
                              <TableCell>{v.owner_name || v.owner_email || "—"}</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={v.is_verified ? "Verified" : "Pending"}
                                  color={v.is_verified ? "success" : "warning"}
                                  icon={v.is_verified ? <CheckCircleIcon sx={{ fontSize: 14 }} /> : <CancelIcon sx={{ fontSize: 14 }} />}
                                  sx={{ fontWeight: 600, borderRadius: 1 }}
                                />
                              </TableCell>
                              <TableCell align="right">
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color={v.is_verified ? "warning" : "success"}
                                  onClick={() => handleToggleVerify(v)}
                                  sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
                                >
                                  {v.is_verified ? "Revoke" : "Verify"}
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Box>
                  <TablePagination
                    component="div"
                    count={totalVendors}
                    page={vendorsPage}
                    onPageChange={(_, p) => setVendorsPage(p)}
                    rowsPerPage={vendorsRowsPerPage}
                    onRowsPerPageChange={(e) => {
                      setVendorsRowsPerPage(parseInt(e.target.value, 10));
                      setVendorsPage(0);
                    }}
                    rowsPerPageOptions={[10, 20, 50]}
                    sx={{ mt: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}
                  />
                </motion.div>
              )}

              {/* Bookings Tab */}
              {tab === 2 && (
                <motion.div
                  key="bookings-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Box sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 900 }}>
                      <TableHead>
                        <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                          <TableCell sx={{ fontWeight: 700 }}>Booking ID</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Vehicle</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Period</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {bookings.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                              <Typography color="text.secondary">No bookings recorded yet.</Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          bookings.map((b) => (
                            <TableRow key={b.id} hover sx={{ "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
                              <TableCell>
                                <Typography variant="body2" fontFamily="monospace" fontWeight={700}>
                                  #{String(b.id).slice(-8).toUpperCase()}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                  {b.user_name || b.user_email || b.user || "—"}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {b.vehicle_name || b.vehicle || "—"}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="caption" display="block" fontWeight={500}>
                                  {formatDate(b.start_at, "DD MMM YYYY", language)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  → {formatDate(b.end_at, "DD MMM YYYY", language)}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography fontWeight={700} color="primary.main">
                                  {formatCurrency(b.total_amount, language)}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={b.type === "WITH_DRIVER" ? "With Driver" : "Self Drive"}
                                  variant="outlined"
                                  color={b.type === "WITH_DRIVER" ? "primary" : "default"}
                                  sx={{ fontWeight: 500, borderRadius: 1 }}
                                />
                              </TableCell>
                              <TableCell>
                                <StatusChip status={b.status} />
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Box>
                  <TablePagination
                    component="div"
                    count={totalBookings}
                    page={bookingsPage}
                    onPageChange={(_, p) => setBookingsPage(p)}
                    rowsPerPage={bookingsRowsPerPage}
                    onRowsPerPageChange={(e) => {
                      setBookingsRowsPerPage(parseInt(e.target.value, 10));
                      setBookingsPage(0);
                    }}
                    rowsPerPageOptions={[10, 20, 50]}
                    sx={{ mt: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Box>
        </Paper>

        {/* Edit Role Dialog */}
        <Dialog open={editRoleOpen} onClose={() => !actionLoading && setEditRoleOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Update Account Role</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, mt: 1 }}>
              Change permissions for <strong>{selectedUser?.full_name || selectedUser?.email}</strong>.
            </Typography>
            <TextField
              select
              fullWidth
              label="Account Role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              disabled={actionLoading}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
            >
              <MenuItem value="CUSTOMER">Customer</MenuItem>
              <MenuItem value="VENDOR_OWNER">Vendor Owner</MenuItem>
              <MenuItem value="VENDOR_STAFF">Vendor Staff</MenuItem>
              <MenuItem value="ADMIN">System Administrator</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
            <Button onClick={() => setEditRoleOpen(false)} disabled={actionLoading} sx={{ borderRadius: 1.5, textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleUpdateRole}
              disabled={actionLoading || selectedUser?.role === selectedRole}
              sx={{ borderRadius: 1.5, textTransform: "none", px: 3 }}
            >
              {actionLoading ? <CircularProgress size={20} /> : "Update Role"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete User Dialog */}
        <Dialog open={deleteUserOpen} onClose={() => !actionLoading && setDeleteUserOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Confirm Deletion</DialogTitle>
          <DialogContent>
            <Stack direction="row" spacing={2} sx={{ mb: 2, mt: 1 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.error.main, 0.1), color: "error.main", width: 48, height: 48 }}>
                <DeleteIcon />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Are you sure you want to permanently delete the account of
                </Typography>
                <Typography variant="subtitle2" fontWeight={700}>
                  {selectedUser?.full_name || selectedUser?.email}?
                </Typography>
                <Typography variant="caption" color="error.main" sx={{ display: "block", mt: 1 }}>
                  This action cannot be undone.
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
            <Button onClick={() => setDeleteUserOpen(false)} disabled={actionLoading} sx={{ borderRadius: 1.5, textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteUser}
              disabled={actionLoading}
              sx={{ borderRadius: 1.5, textTransform: "none", px: 3 }}
            >
              {actionLoading ? <CircularProgress size={20} /> : "Delete Account"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%", borderRadius: 2 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}