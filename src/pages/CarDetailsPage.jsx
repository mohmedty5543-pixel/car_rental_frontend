import {
  Container,
  Grid,
  Typography,
  Stack,
  Box,
  Paper,
  Chip,
  Avatar,
  Divider,
  Button,
  TextField,
  alpha,
  useTheme,
} from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import EventSeatRoundedIcon from "@mui/icons-material/EventSeatRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LocalGasStationRoundedIcon from "@mui/icons-material/LocalGasStationRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import { useState } from "react";
import { useParams, useNavigate, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { VehiclesAPI } from "../api";
import { useApi } from "../hooks/useApi";
import { PageSpinner } from "../components/Loading";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency } from "../lib/format";

function SpecItem({ icon, label, value }) {
  const theme = useTheme();
  
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box
        sx={{
          width: 44,
          height: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: alpha(theme.palette.primary.main, 0.06),
          color: theme.palette.primary.main,
          borderRadius: 1.5,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.25, fontWeight: 500 }}>
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={700}>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function CarDetailsPage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { carId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { language } = useAppStore();
  const { data: car, loading, error } = useApi(() => VehiclesAPI.get(carId), [carId]);

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [pickup, setPickup] = useState(today);
  const [ret, setRet] = useState(tomorrow);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <PageSpinner label="Loading vehicle details..." />
      </Container>
    );
  }

  if (!car || error) {
    return (
      <Container sx={{ py: 10, textAlign: "center" }}>
        <Typography variant="h5" fontWeight={700} mb={2}>
          Car not found
        </Typography>
        <Button component={Link} to="/search" variant="contained" color="secondary">
          Browse cars
        </Button>
      </Container>
    );
  }

  const days = Math.max(1, Math.round((new Date(ret) - new Date(pickup)) / 86400000) || 1);
  const subtotal = car.pricePerDay * days;
  const fee = Math.round(subtotal * 0.1);
  const total = subtotal + fee;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Hero Image - Improved */}
        <Box
          sx={{
            position: "relative",
            borderRadius: 2.5,
            overflow: "hidden",
            aspectRatio: { xs: "4/3", sm: "16/9", md: "21/9" },
            mb: 5,
            boxShadow: theme.shadows[4],
          }}
        >
          <Box
            component="img"
            src={car.image}
            alt={car.name}
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </Box>

        <Grid container spacing={4}>
          {/* Left Column - Details */}
          <Grid item xs={12} md={7}>
            {/* Title & Rating - Improved layout */}
            <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
              <Chip
                label={car.type}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 700, borderRadius: 1 }}
              />
              <Stack direction="row" spacing={0.5} alignItems="center">
                <StarRoundedIcon sx={{ fontSize: 20, color: "warning.main" }} />
                <Typography variant="body2" fontWeight={800}>
                  {car.rating}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ({car.reviews} {t("car.reviews")})
                </Typography>
              </Stack>
            </Stack>

            <Typography variant="h3" fontWeight={800} sx={{ letterSpacing: "-0.02em", mb: 1 }}>
              {car.name}
            </Typography>

            <Typography color="text.secondary" variant="body1" mb={4}>
              📍 {car.location}
            </Typography>

            {/* Specifications Section - Improved styling */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 3, md: 4 },
                mb: 4,
                borderRadius: 2.5,
                bgcolor: theme.palette.background.paper,
              }}
            >
              <Typography variant="h6" fontWeight={800} mb={3}>
                {t("car.specs")}
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <SpecItem
                    icon={<EventSeatRoundedIcon fontSize="small" />}
                    label={t("car.seats")}
                    value={car.seats}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <SpecItem
                    icon={<SettingsRoundedIcon fontSize="small" />}
                    label={t("car.transmission")}
                    value={car.transmission}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <SpecItem
                    icon={<LocalGasStationRoundedIcon fontSize="small" />}
                    label={t("car.fuel")}
                    value={car.fuel}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <SpecItem
                    icon={<CalendarMonthRoundedIcon fontSize="small" />}
                    label={t("car.year")}
                    value={car.year}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Vendor Section - Improved styling */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 2.5,
                bgcolor: theme.palette.background.paper,
              }}
            >
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ fontWeight: 700, letterSpacing: "0.05em" }}
              >
                {t("car.vendor")}
              </Typography>
              {car.vendor?.id ? (
                <Box
                  component={Link}
                  to="/vendors/$vendorId"
                  params={{ vendorId: car.vendor.id }}
                  sx={{
                    textDecoration: "none",
                    color: "inherit",
                    display: "block",
                    mt: 2,
                    "&:hover .vendor-name": { color: "secondary.main" },
                  }}
                >
                  <Stack direction="row" spacing={2.5} alignItems="center">
                    <Avatar
                      sx={{
                        bgcolor: "primary.main",
                        width: 60,
                        height: 60,
                        fontWeight: 700,
                        fontSize: 24,
                        boxShadow: theme.shadows[2],
                      }}
                    >
                      {car.vendor.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Typography variant="h6" fontWeight={800} className="vendor-name" sx={{ transition: "color 0.2s ease" }}>
                          {car.vendor.name}
                        </Typography>
                        {car.vendor.verified && (
                          <VerifiedRoundedIcon sx={{ color: "primary.main", fontSize: 20 }} />
                        )}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        ★ {car.vendor.rating}
                        {car.vendor.trips ? ` · ${car.vendor.trips} trips` : ""}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              ) : (
                <Stack direction="row" spacing={2.5} alignItems="center" mt={2}>
                  <Avatar
                    sx={{
                      bgcolor: "primary.main",
                      width: 60,
                      height: 60,
                      fontWeight: 700,
                      fontSize: 24,
                      boxShadow: theme.shadows[2],
                    }}
                  >
                    {car.vendor?.name?.charAt(0) || "?"}
                  </Avatar>
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      <Typography variant="h6" fontWeight={800}>
                        {car.vendor?.name || "Unknown vendor"}
                      </Typography>
                      {car.vendor?.verified && (
                        <VerifiedRoundedIcon sx={{ color: "primary.main", fontSize: 20 }} />
                      )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      ★ {car.vendor?.rating || 4.8}
                      {car.vendor?.trips ? ` · ${car.vendor.trips} trips` : ""}
                    </Typography>
                  </Box>
                </Stack>
              )}
            </Paper>
          </Grid>

          {/* Right Column - Booking Card - Improved sticky design */}
          <Grid item xs={12} md={5}>
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 3, md: 4 },
                position: { md: "sticky" },
                top: { md: 100 },
                borderRadius: 2.5,
                bgcolor: theme.palette.background.paper,
                boxShadow: theme.shadows[3],
              }}
            >
              <Stack direction="row" alignItems="baseline" spacing={0.5} mb={3}>
                <Typography variant="h4" fontWeight={800} color="primary.main">
                  {formatCurrency(car.pricePerDay, language)}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  {t("car.perDay")}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} mb={3}>
                <TextField
                  fullWidth
                  type="date"
                  label={t("booking.pickup")}
                  InputLabelProps={{ shrink: true }}
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                />
                <TextField
                  fullWidth
                  type="date"
                  label={t("booking.return")}
                  InputLabelProps={{ shrink: true }}
                  value={ret}
                  onChange={(e) => setRet(e.target.value)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                />
              </Stack>

              <Stack spacing={2} mb={3}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" variant="body2">
                    {formatCurrency(car.pricePerDay, language)} × {t("booking.days", { count: days })}
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formatCurrency(subtotal, language)}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" variant="body2">
                    {t("booking.serviceFee")}
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formatCurrency(fee, language)}
                  </Typography>
                </Stack>
                <Divider sx={{ my: 1 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography fontWeight={800} variant="subtitle1">
                    {t("booking.total")}
                  </Typography>
                  <Typography fontWeight={800} variant="h5" color="secondary.main">
                    {formatCurrency(total, language)}
                  </Typography>
                </Stack>
              </Stack>

              <Button
                fullWidth
                size="large"
                variant="contained"
                color="secondary"
                onClick={() =>
                  navigate({
                    to: "/book/$carId",
                    params: { carId: car.id },
                    search: { pickup, return: ret },
                  })
                }
                sx={{
                  py: 1.6,
                  fontWeight: 700,
                  borderRadius: 1.5,
                }}
              >
                {t("car.book")}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
}