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
  Chip,
  Button,
  Alert,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import PeopleIcon from "@mui/icons-material/PeopleRounded";
import StoreIcon from "@mui/icons-material/StorefrontRounded";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import PaidIcon from "@mui/icons-material/PaidRounded";
import VerifiedIcon from "@mui/icons-material/VerifiedRounded";
import { motion, AnimatePresence } from "framer-motion";
import {
  users as seedUsers,
  vendors as seedVendors,
  vehicles as seedVehicles,
  bookings as seedBookings,
  reviews as seedReviews,
} from "../data";
import { useAppStore } from "../store/useAppStore";
import { useApi } from "../hooks/useApi";
import { UsersAPI, VendorsAPI, VehiclesAPI, BookingsAPI, ReviewsAPI } from "../api";
import { formatCurrency, formatDate } from "../lib/format";
import StatusChip from "../components/StatusChip";
import { PageSpinner } from "../components/Loading";

function Kpi({ icon: Icon, label, value, tint, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <Paper
        sx={{
          p: 3,
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${tint}08, transparent 80%)`,
          borderLeft: `4px solid ${tint}`,
          boxShadow: "0 4px 20px rgba(0,0,0,0.01)",
          transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          "&:hover": { boxShadow: "0 8px 30px rgba(0,0,0,0.05)" },
        }}
      >
        <Stack direction="row" spacing={2.5} alignItems="center">
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: tint,
              color: "#fff",
              width: 46,
              height: 46,
              boxShadow: `0 8px 20px -8px ${tint}`,
            }}
          >
            <Icon />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={850} sx={{ mt: 0.25 }}>
              {value}
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </motion.div>
  );
}

const normalize = (v) => ({
  id: v.id,
  raw: v,
  name: `${v.make || v.brand || ""} ${v.model || ""}`.trim() || "Unknown Car",
  image:
    (typeof v.images?.[0] === "string" ? v.images?.[0] : v.images?.[0]?.image) ||
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  location: v.location || v.city || "—",
  dailyRate: Number(v.daily_rate ?? v.price_per_day ?? v.pricePerDay ?? 0),
  year: v.year,
  licensePlate: v.license_plate || v.plate_number || "—",
  status: v.status || "DRAFT",
});

export default function AdminPanelPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState(0);
  const { language } = useAppStore();

  const { data: remoteUsers, loading: loadingUsers } = useApi(
    () => UsersAPI.list().catch(() => []),
    [],
  );
  const {
    data: remoteVendors,
    loading: loadingVendors,
    refetch: refetchVendors,
  } = useApi(() => VendorsAPI.list().catch(() => []), []);
  const { data: remoteVehicles, loading: loadingVehicles } = useApi(
    () => VehiclesAPI.list().catch(() => []),
    [],
  );
  const { data: remoteBookings, loading: loadingBookings } = useApi(
    () => BookingsAPI.list().catch(() => []),
    [],
  );
  const { data: remoteReviews, loading: loadingReviews } = useApi(
    () => ReviewsAPI.list().catch(() => []),
    [],
  );

  const loading =
    loadingUsers || loadingVendors || loadingVehicles || loadingBookings || loadingReviews;

  const usersList = useMemo(() => {
    return remoteUsers && remoteUsers.length > 0 ? remoteUsers : seedUsers;
  }, [remoteUsers]);

  const vehiclesList = useMemo(() => {
    return remoteVehicles && remoteVehicles.length > 0
      ? remoteVehicles.map(normalize)
      : seedVehicles.map(normalize);
  }, [remoteVehicles]);

  const bookingsList = useMemo(() => {
    const list = remoteBookings && remoteBookings.length > 0 ? remoteBookings : seedBookings;
    return list.map((b) => {
      const u = usersList.find((usr) => usr.id === b.user || usr.id === b.user_id);
      const v = vehiclesList.find((veh) => veh.id === b.vehicle || veh.id === b.vehicle_id);
      return {
        id: b.id,
        vehicleName: v ? v.name : b.vehicle || b.vehicle_id,
        customerName: u ? u.full_name || u.username || u.email : "Customer",
        pickup: formatDate(b.start_at || b.start_date, "DD MMM YYYY", language),
        ret: formatDate(b.end_at || b.end_date, "DD MMM YYYY", language),
        total: b.total_amount || b.total_price || b.total,
        status: b.status,
      };
    });
  }, [remoteBookings, usersList, vehiclesList, language]);

  const vendorsList = useMemo(() => {
    const list = remoteVendors && remoteVendors.length > 0 ? remoteVendors : seedVendors;
    return list.map((v) => {
      return {
        ...v,
        cars: vehiclesList.filter((veh) => veh.raw?.vendor === v.id || veh.raw?.vendor_id === v.id)
          .length,
        trips: bookingsList.filter((b) => b.raw?.vendor === v.id || b.raw?.vendor_id === v.id)
          .length,
        rating: v.rating ?? 4.8,
      };
    });
  }, [remoteVendors, vehiclesList, bookingsList]);

  const reviewsList = useMemo(() => {
    return remoteReviews && remoteReviews.length > 0 ? remoteReviews : seedReviews;
  }, [remoteReviews]);

  const gmv = useMemo(() => {
    return bookingsList.reduce((s, b) => s + (Number(b.total) || 0), 0);
  }, [bookingsList]);

  const handleToggleVerify = async (v) => {
    try {
      await VendorsAPI.update(v.id, { is_verified: !v.is_verified });
      refetchVendors();
    } catch (e) {
      alert(e.message || "Failed to toggle vendor verification");
    }
  };

  const verificationQueue = useMemo(() => {
    return vendorsList.filter((v) => !v.is_verified);
  }, [vendorsList]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <PageSpinner label="Loading admin panel data..." />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={850} sx={{ letterSpacing: "-0.03em" }}>
          {t("admin.title")}
        </Typography>
        <Typography color="text.secondary" variant="body1" sx={{ mt: 0.5 }}>
          {t("admin.subtitle")}
        </Typography>
      </Box>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Kpi
            icon={PeopleIcon}
            label={t("admin.kpiUsers")}
            value={usersList.filter((u) => u.role === "CUSTOMER").length}
            tint="#1E3A8A"
            delay={0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Kpi
            icon={StoreIcon}
            label={t("admin.kpiVendors")}
            value={vendorsList.length}
            tint="#10B981"
            delay={0.05}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Kpi
            icon={DirectionsCarIcon}
            label={t("admin.kpiCars")}
            value={vehiclesList.length}
            tint="#0EA5E9"
            delay={0.1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Kpi
            icon={PaidIcon}
            label={t("admin.kpiGmv")}
            value={formatCurrency(gmv, language)}
            tint="#F59E0B"
            delay={0.15}
          />
        </Grid>
      </Grid>

      <Paper
        variant="outlined"
        sx={{ overflow: "hidden", border: (th) => `1px solid ${th.palette.divider}` }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ px: 2.5, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label={t("admin.tabOverview")} sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="Users" sx={{ fontWeight: 700, py: 2 }} />
          <Tab label={t("admin.tabVendors")} sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="Vehicles" sx={{ fontWeight: 700, py: 2 }} />
          <Tab label={t("admin.tabBookings")} sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="Reviews" sx={{ fontWeight: 700, py: 2 }} />
        </Tabs>

        <Box sx={{ p: { xs: 2.5, md: 4 } }}>
          <AnimatePresence mode="wait">
            {tab === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                key="overview"
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Paper variant="outlined" sx={{ p: 3, height: "100%", borderRadius: 3 }}>
                      <Typography fontWeight={800} variant="subtitle1" mb={2.5}>
                        Verification Queue
                      </Typography>
                      {verificationQueue.length === 0 ? (
                        <Alert severity="success" sx={{ borderRadius: 2 }}>
                          All vendors are verified.
                        </Alert>
                      ) : (
                        <Stack spacing={2}>
                          {verificationQueue.slice(0, 4).map((v) => (
                            <Stack
                              key={v.name}
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar
                                  sx={{
                                    width: 32,
                                    height: 32,
                                    bgcolor: "warning.main",
                                    fontSize: 13,
                                    fontWeight: 750,
                                  }}
                                >
                                  {v.name[0]}
                                </Avatar>
                                <Box>
                                  <Typography variant="body2" fontWeight={700}>
                                    {v.name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Pending verification
                                  </Typography>
                                </Box>
                              </Stack>
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                onClick={() => handleToggleVerify(v)}
                              >
                                Verify
                              </Button>
                            </Stack>
                          ))}
                        </Stack>
                      )}
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Paper variant="outlined" sx={{ p: 3, height: "100%", borderRadius: 3 }}>
                      <Typography fontWeight={800} variant="subtitle1" mb={2.5}>
                        Top Vendors
                      </Typography>
                      <Stack spacing={2}>
                        {vendorsList.slice(0, 4).map((v) => (
                          <Stack
                            key={v.name}
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: "primary.main",
                                  fontSize: 13,
                                  fontWeight: 750,
                                }}
                              >
                                {v.name[0]}
                              </Avatar>
                              <Box>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <Typography variant="body2" fontWeight={700}>
                                    {v.name}
                                  </Typography>
                                  {v.is_verified && (
                                    <VerifiedIcon color="primary" sx={{ fontSize: 16 }} />
                                  )}
                                </Stack>
                                <Typography variant="caption" color="text.secondary">
                                  ★ {v.rating} rating
                                </Typography>
                              </Box>
                            </Stack>
                            <Typography variant="body2" fontWeight={700} color="text.secondary">
                              {v.cars} vehicles
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </Paper>
                  </Grid>
                </Grid>
              </motion.div>
            )}

            {tab === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="users">
                <Box sx={{ overflowX: "auto" }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>User</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Phone</TableCell>
                        <TableCell>Role</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {usersList.map((u) => (
                        <TableRow key={u.id} hover>
                          <TableCell>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Avatar src={u.avatar} sx={{ width: 32, height: 32 }}>
                                {(u.full_name || u.username || u.email)[0]}
                              </Avatar>
                              <Typography fontWeight={700} variant="body2">
                                {u.full_name || u.username || u.email}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{u.phone || "—"}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={u.role}
                              color="primary"
                              variant="outlined"
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              color={u.is_active !== false ? "success" : "default"}
                              label={u.is_active !== false ? "Active" : "Disabled"}
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </motion.div>
            )}

            {tab === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="vendors">
                <Box sx={{ overflowX: "auto" }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Vendor</TableCell>
                        <TableCell>Cars</TableCell>
                        <TableCell>Rating</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {vendorsList.map((v) => (
                        <TableRow key={v.name} hover>
                          <TableCell>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: "primary.main",
                                  fontSize: 13,
                                  fontWeight: 750,
                                }}
                              >
                                {v.name[0]}
                              </Avatar>
                              <Typography fontWeight={700} variant="body2">
                                {v.name}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{v.cars}</TableCell>
                          <TableCell>★ {v.rating}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={v.is_verified ? "Verified" : "Pending"}
                              color={v.is_verified ? "success" : "warning"}
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              color={v.is_verified ? "error" : "success"}
                              variant="outlined"
                              onClick={() => handleToggleVerify(v)}
                            >
                              {v.is_verified ? t("admin.suspend") : t("admin.verify")}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </motion.div>
            )}

            {tab === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="vehicles">
                <Box sx={{ overflowX: "auto" }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Plate</TableCell>
                        <TableCell>City</TableCell>
                        <TableCell>Price / day</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {vehiclesList.map((v) => (
                        <TableRow key={v.id} hover>
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Box
                                component="img"
                                src={v.image}
                                sx={{ width: 64, height: 44, objectFit: "cover", borderRadius: 2 }}
                              />
                              <Box>
                                <Typography fontWeight={700} variant="body2">
                                  {v.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {v.year}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell>{v.licensePlate}</TableCell>
                          <TableCell>{v.location}</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {formatCurrency(v.dailyRate, language)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={v.status}
                              color={
                                v.status === "ACTIVE" || v.status === "AVAILABLE"
                                  ? "success"
                                  : "default"
                              }
                              sx={{ fontWeight: 700 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </motion.div>
            )}

            {tab === 4 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="bookings">
                {bookingsList.length === 0 ? (
                  <Box sx={{ p: 6, textAlign: "center" }}>
                    <Typography color="text.secondary">No bookings yet.</Typography>
                  </Box>
                ) : (
                  <Box sx={{ overflowX: "auto" }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>ID</TableCell>
                          <TableCell>Customer</TableCell>
                          <TableCell>Car</TableCell>
                          <TableCell>Dates</TableCell>
                          <TableCell>Total</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {bookingsList.map((b) => (
                          <TableRow key={b.id} hover>
                            <TableCell>#{b.id.slice(-6)}</TableCell>
                            <TableCell>{b.customerName}</TableCell>
                            <TableCell>{b.vehicleName}</TableCell>
                            <TableCell>
                              {b.pickup} → {b.ret}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>
                              {formatCurrency(b.total, language)}
                            </TableCell>
                            <TableCell>
                              <StatusChip status={b.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                )}
              </motion.div>
            )}

            {tab === 5 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="reviews">
                <Stack spacing={2.5}>
                  {reviewsList.length === 0 ? (
                    <Box sx={{ p: 6, textAlign: "center" }}>
                      <Typography color="text.secondary">No reviews yet.</Typography>
                    </Box>
                  ) : (
                    reviewsList.map((r) => {
                      const vendor = vendorsList.find(
                        (v) => v.id === r.vendor || v.id === r.vendor_id,
                      );
                      const user = usersList.find((u) => u.id === r.user || u.id === r.user_id);
                      return (
                        <Paper key={r.id} variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                          <Stack direction="row" spacing={2.5} alignItems="flex-start">
                            <Avatar sx={{ bgcolor: "secondary.main", fontWeight: 750 }}>
                              {(user?.full_name || user?.username || user?.email || "?")[0]}
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography fontWeight={800}>
                                  {user?.full_name || user?.username || user?.email || "Guest"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  on {vendor?.name || "this host"}
                                </Typography>
                              </Stack>
                              <Typography color="warning.main" fontWeight={800} sx={{ mt: 0.5 }}>
                                {"★".repeat(r.rating)}
                                {"☆".repeat(5 - r.rating)}
                              </Typography>
                              {r.comment && (
                                <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
                                  {r.comment}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </Paper>
                      );
                    })
                  )}
                </Stack>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Paper>
    </Container>
  );
}
