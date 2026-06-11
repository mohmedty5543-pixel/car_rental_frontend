import {
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Box,
  Typography,
  Stack,
  TextField,
  Button,
  Divider,
  Avatar,
  Chip,
  Switch,
  FormControlLabel,
  alpha,
  useTheme,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Tooltip,
  Fade,
  Alert,
  InputAdornment,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import CalendarTodayIcon from "@mui/icons-material/CalendarTodayRounded";
import PersonIcon from "@mui/icons-material/PersonRounded";
import LocalShippingIcon from "@mui/icons-material/LocalShippingRounded";
import ArrowBackIcon from "@mui/icons-material/ArrowBackRounded";
import { useState } from "react";
import { useParams, useSearch, useNavigate, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { VehiclesAPI, BookingsAPI, DeliveriesAPI } from "../api";
import { useApi } from "../hooks/useApi";
import { PageSpinner } from "../components/Loading";
import { formatCurrency, formatDate } from "../lib/format";
import BookingStatusTimeline from "../components/BookingStatusTimeline";

export default function BookingPage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { carId } = useParams({ strict: false });
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const { language } = useAppStore();

  const { data: car, loading, error: carError } = useApi(() => VehiclesAPI.get(carId), [carId]);

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [pickup, setPickup] = useState(search?.pickup || today);
  const [ret, setRet] = useState(search?.return || tomorrow);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const [checkingOverlap, setCheckingOverlap] = useState(false);
  const [overlapError, setOverlapError] = useState("");
  const [withDriver, setWithDriver] = useState(false);
  const [deliveryRequired, setDeliveryRequired] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryError, setDeliveryError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 10 }}>
        <PageSpinner label="Loading vehicle details..." />
      </Container>
    );
  }

  if (!car || carError) {
    return (
      <Container sx={{ py: 10, textAlign: "center" }}>
        <Typography variant="h5">Car not found</Typography>
        <Button component={Link} to="/search" sx={{ mt: 2 }}>
          Browse Available Cars
        </Button>
      </Container>
    );
  }

  const days = Math.max(1, Math.round((new Date(ret) - new Date(pickup)) / 86400000) || 1);
  const DRIVER_RATE = 50;
  const driverFee = withDriver ? DRIVER_RATE * days : 0;
  const baseRental = car.pricePerDay * days;
  const subtotal = baseRental + driverFee;
  const fee = Math.round(subtotal * 0.1);
  const DELIVERY_FEE = 25;
  const deliveryFee = deliveryRequired ? DELIVERY_FEE : 0;
  const total = subtotal + fee + deliveryFee;
  const durationLabel = days === 1 ? "1 day" : `${days} days`;

  const steps = [
    { label: "Select Dates", Icon: EventRoundedIcon },
    { label: "Add Extras", Icon: ReceiptLongRoundedIcon },
    { label: "Confirm Booking", Icon: SendRoundedIcon },
  ];

  const datesValid = pickup && ret && new Date(ret) > new Date(pickup) && new Date(pickup) >= new Date(today);

  const handleNext = async () => {
    if (step === 0) {
      setCheckingOverlap(true);
      setOverlapError("");
      try {
        const bookingsList = await BookingsAPI.list({ vehicle: carId });
        const pickDate = new Date(`${pickup}T10:00:00Z`);
        const retDate = new Date(`${ret}T10:00:00Z`);

        const hasOverlap = bookingsList.some((b) => {
          if (!["PENDING", "APPROVED", "ACTIVE"].includes(b.status)) return false;
          const start = new Date(b.start_at);
          const end = new Date(b.end_at);
          return pickDate < end && retDate > start;
        });

        if (hasOverlap) {
          setOverlapError("This vehicle is already booked for the selected dates.");
          setCheckingOverlap(false);
          return;
        }
      } catch (err) {
        console.error("Failed to check overlap", err);
      }
      setCheckingOverlap(false);
    }
    setStep((s) => s + 1);
  };

  return (
    <Box sx={{ bgcolor: alpha(theme.palette.background.default, 0.5), minHeight: "100vh" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Header with back button */}
        <Stack direction="row" alignItems="center" spacing={2} mb={3}>
          <IconButton
            onClick={() => navigate({ to: "/search" })}
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.12) },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 600, letterSpacing: 1 }}>
              COMPLETE YOUR BOOKING
            </Typography>
            <Typography variant="h4" fontWeight={800}>
              Reserve Your Ride
            </Typography>
          </Box>
        </Stack>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
                {/* Left Column - Car Details */}
                <Box sx={{ flex: 1 }}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                      overflow: "hidden",
                      position: "sticky",
                      top: 24,
                    }}
                  >
                    <CardMedia
                      component="img"
                      height={220}
                      image={car.image}
                      alt={car.name}
                      sx={{ objectFit: "cover" }}
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight={800} gutterBottom>
                        {car.name}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                        <LocationOnRoundedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                        <Typography variant="body2" color="text.secondary">
                          {car.location}
                        </Typography>
                        <Chip label={car.type} size="small" sx={{ borderRadius: 1 }} />
                      </Stack>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Stack spacing={1.5}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Daily Rate</Typography>
                          <Typography fontWeight={700}>{formatCurrency(car.pricePerDay, language)}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Security Deposit</Typography>
                          <Typography fontWeight={700}>{formatCurrency(500, language)}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Free Cancellation</Typography>
                          <Chip label="Up to 24h" size="small" color="success" sx={{ borderRadius: 1 }} />
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>

                {/* Right Column - Booking Form */}
                <Box sx={{ flex: 2 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                      overflow: "hidden",
                    }}
                  >
                    {/* Stepper */}
                    <Box sx={{ px: { xs: 2, md: 4 }, pt: 4 }}>
                      <Stepper activeStep={step} alternativeLabel>
                        {steps.map(({ label, Icon }) => (
                          <Step key={label}>
                            <StepLabel
                              StepIconComponent={({ active, completed }) => (
                                <Box
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 2,
                                    display: "grid",
                                    placeItems: "center",
                                    bgcolor: completed
                                      ? "success.main"
                                      : active
                                        ? "secondary.main"
                                        : alpha(theme.palette.grey[500], 0.15),
                                    color: completed || active ? "#fff" : "text.disabled",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  <Icon sx={{ fontSize: 22 }} />
                                </Box>
                              )}
                            >
                              <Typography variant="caption" fontWeight={600} sx={{ mt: 1 }}>
                                {label}
                              </Typography>
                            </StepLabel>
                          </Step>
                        ))}
                      </Stepper>
                    </Box>

                    <Box sx={{ p: { xs: 2, md: 4 } }}>
                      <AnimatePresence mode="wait">
                        {/* Step 1 - Dates */}
                        {step === 0 && (
                          <motion.div
                            key="step1"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Stack spacing={3}>
                              <Typography variant="h6" fontWeight={700}>
                                When would you like to pick up the car?
                              </Typography>
                              
                              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5}>
                                <TextField
                                  fullWidth
                                  type="date"
                                  label="Pickup Date"
                                  InputLabelProps={{ shrink: true }}
                                  inputProps={{ min: today }}
                                  value={pickup}
                                  onChange={(e) => {
                                    setPickup(e.target.value);
                                    setOverlapError("");
                                    if (ret && e.target.value >= ret) {
                                      const next = new Date(e.target.value);
                                      next.setDate(next.getDate() + 1);
                                      setRet(next.toISOString().slice(0, 10));
                                    }
                                  }}
                                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                  InputProps={{
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <CalendarTodayIcon sx={{ color: "text.secondary" }} />
                                      </InputAdornment>
                                    ),
                                  }}
                                />
                                <TextField
                                  fullWidth
                                  type="date"
                                  label="Return Date"
                                  InputLabelProps={{ shrink: true }}
                                  inputProps={{
                                    min: pickup
                                      ? new Date(new Date(pickup).getTime() + 86400000).toISOString().slice(0, 10)
                                      : today,
                                  }}
                                  value={ret}
                                  onChange={(e) => {
                                    setRet(e.target.value);
                                    setOverlapError("");
                                  }}
                                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                  InputProps={{
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <CalendarTodayIcon sx={{ color: "text.secondary" }} />
                                      </InputAdornment>
                                    ),
                                  }}
                                />
                              </Stack>

                              <Box
                                sx={{
                                  p: 2,
                                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                                  borderRadius: 2,
                                }}
                              >
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Typography variant="body2" color="text.secondary">
                                    Rental Duration
                                  </Typography>
                                  <Chip label={durationLabel} color="primary" sx={{ fontWeight: 600, borderRadius: 1 }} />
                                </Stack>
                              </Box>

                              {!datesValid && (
                                <Alert severity="error" sx={{ borderRadius: 2 }}>
                                  Please select valid dates. Return date must be after pickup date.
                                </Alert>
                              )}
                              
                              {overlapError && (
                                <Alert severity="error" sx={{ borderRadius: 2 }}>
                                  {overlapError}
                                </Alert>
                              )}
                            </Stack>
                          </motion.div>
                        )}

                        {/* Step 2 - Extras */}
                        {step === 1 && (
                          <motion.div
                            key="step2"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Stack spacing={3}>
                              <Typography variant="h6" fontWeight={700}>
                                Customize your booking
                              </Typography>

                              <Paper
                                variant="outlined"
                                sx={{
                                  p: 2,
                                  borderRadius: 2,
                                  bgcolor: alpha(theme.palette.background.default, 0.5),
                                }}
                              >
                                <FormControlLabel
                                  control={
                                    <Switch
                                      checked={withDriver}
                                      onChange={(e) => setWithDriver(e.target.checked)}
                                      color="secondary"
                                    />
                                  }
                                  label={
                                    <Box>
                                      <Typography fontWeight={600}>Professional Driver</Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        +{formatCurrency(DRIVER_RATE, language)}/day
                                      </Typography>
                                    </Box>
                                  }
                                  sx={{ width: "100%", justifyContent: "space-between", mx: 0 }}
                                />
                              </Paper>

                              <Paper
                                variant="outlined"
                                sx={{
                                  p: 2,
                                  borderRadius: 2,
                                  bgcolor: alpha(theme.palette.background.default, 0.5),
                                }}
                              >
                                <FormControlLabel
                                  control={
                                    <Switch
                                      checked={deliveryRequired}
                                      onChange={(e) => {
                                        setDeliveryRequired(e.target.checked);
                                        if (!e.target.checked) {
                                          setDeliveryAddress("");
                                          setDeliveryError("");
                                        }
                                      }}
                                      color="secondary"
                                    />
                                  }
                                  label={
                                    <Box>
                                      <Typography fontWeight={600}>Home Delivery</Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        +{formatCurrency(DELIVERY_FEE, language)} - We'll bring the car to you
                                      </Typography>
                                    </Box>
                                  }
                                  sx={{ width: "100%", justifyContent: "space-between", mx: 0 }}
                                />
                              </Paper>

                              {deliveryRequired && (
                                <Fade in>
                                  <TextField
                                    fullWidth
                                    label="Delivery Address"
                                    placeholder="Enter your full address"
                                    value={deliveryAddress}
                                    onChange={(e) => {
                                      setDeliveryAddress(e.target.value);
                                      setDeliveryError("");
                                    }}
                                    error={Boolean(deliveryError)}
                                    helperText={deliveryError}
                                    multiline
                                    rows={2}
                                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                  />
                                </Fade>
                              )}

                              {/* Price Breakdown */}
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle2" fontWeight={700} mb={2}>
                                  Price Breakdown
                                </Typography>
                                <Stack spacing={1.5}>
                                  <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="body2" color="text.secondary">
                                      Car Rental ({days} days × {formatCurrency(car.pricePerDay, language)})
                                    </Typography>
                                    <Typography fontWeight={500}>{formatCurrency(baseRental, language)}</Typography>
                                  </Stack>
                                  {withDriver && (
                                    <Stack direction="row" justifyContent="space-between">
                                      <Typography variant="body2" color="text.secondary">
                                        Driver Service
                                      </Typography>
                                      <Typography fontWeight={500}>{formatCurrency(driverFee, language)}</Typography>
                                    </Stack>
                                  )}
                                  {deliveryRequired && (
                                    <Stack direction="row" justifyContent="space-between">
                                      <Typography variant="body2" color="text.secondary">
                                        Delivery Fee
                                      </Typography>
                                      <Typography fontWeight={500}>{formatCurrency(deliveryFee, language)}</Typography>
                                    </Stack>
                                  )}
                                  <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="body2" color="text.secondary">
                                      Service Fee
                                    </Typography>
                                    <Typography fontWeight={500}>{formatCurrency(fee, language)}</Typography>
                                  </Stack>
                                  <Divider />
                                  <Stack direction="row" justifyContent="space-between">
                                    <Typography variant="subtitle1" fontWeight={700}>
                                      Total
                                    </Typography>
                                    <Typography variant="h6" fontWeight={800} color="secondary.main">
                                      {formatCurrency(total, language)}
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Box>
                            </Stack>
                          </motion.div>
                        )}

                        {/* Step 3 - Confirmation */}
                        {step === 2 && (
                          <motion.div
                            key="step3"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Stack spacing={3}>
                              <Typography variant="h6" fontWeight={700}>
                                Review your booking
                              </Typography>

                              <Paper
                                variant="outlined"
                                sx={{
                                  p: 2.5,
                                  borderRadius: 2,
                                  bgcolor: alpha(theme.palette.primary.main, 0.02),
                                }}
                              >
                                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                  Rental Period
                                </Typography>
                                <Stack direction="row" spacing={2} mb={2}>
                                  <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" color="text.secondary">Pickup</Typography>
                                    <Typography fontWeight={600}>{formatDate(pickup, "DD MMM YYYY", language)}</Typography>
                                  </Box>
                                  <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" color="text.secondary">Return</Typography>
                                    <Typography fontWeight={600}>{formatDate(ret, "DD MMM YYYY", language)}</Typography>
                                  </Box>
                                </Stack>
                                <Divider />
                                <Box sx={{ mt: 2 }}>
                                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                    Extras
                                  </Typography>
                                  <Stack direction="row" spacing={2}>
                                    <Chip
                                      label={withDriver ? "✓ Driver Included" : "✗ No Driver"}
                                      size="small"
                                      color={withDriver ? "primary" : "default"}
                                      variant={withDriver ? "filled" : "outlined"}
                                      sx={{ borderRadius: 1 }}
                                    />
                                    <Chip
                                      label={deliveryRequired ? "✓ Delivery Included" : "✗ Standard Pickup"}
                                      size="small"
                                      color={deliveryRequired ? "primary" : "default"}
                                      variant={deliveryRequired ? "filled" : "outlined"}
                                      sx={{ borderRadius: 1 }}
                                    />
                                  </Stack>
                                  {deliveryRequired && deliveryAddress && (
                                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                                      📍 {deliveryAddress}
                                    </Typography>
                                  )}
                                </Box>
                              </Paper>

                              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Typography variant="subtitle1" fontWeight={700}>
                                    Total Amount
                                  </Typography>
                                  <Typography variant="h5" fontWeight={800} color="secondary.main">
                                    {formatCurrency(total, language)}
                                  </Typography>
                                </Stack>
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                                  You'll only be charged if the vendor approves your request
                                </Typography>
                              </Paper>
                            </Stack>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {submitError && (
                        <Alert severity="error" sx={{ mt: 3, borderRadius: 2 }}>
                          {submitError}
                        </Alert>
                      )}

                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 4 }}>
                        <Button
                          onClick={() => setStep((s) => Math.max(0, s - 1))}
                          disabled={step === 0 || submitting}
                          sx={{ borderRadius: 2, textTransform: "none" }}
                        >
                          Back
                        </Button>
                        {step < 2 ? (
                          <Button
                            variant="contained"
                            color="secondary"
                            size="large"
                            onClick={handleNext}
                            disabled={(step === 0 && !datesValid) || checkingOverlap}
                            sx={{ borderRadius: 2, textTransform: "none", px: 4 }}
                          >
                            {checkingOverlap ? "Checking Availability..." : "Continue"}
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            color="secondary"
                            size="large"
                            startIcon={<SendRoundedIcon />}
                            disabled={submitting}
                            onClick={async () => {
                              setSubmitting(true);
                              setSubmitError("");
                              setDeliveryError("");
                              if (deliveryRequired && !deliveryAddress.trim()) {
                                setDeliveryError("Delivery address is required");
                                setSubmitting(false);
                                return;
                              }
                              try {
                                const booking = await BookingsAPI.create({
                                  vehicle: car.id,
                                  start_at: `${pickup}T10:00:00Z`,
                                  end_at: `${ret}T10:00:00Z`,
                                  with_driver: withDriver,
                                });
                                if (deliveryRequired && booking?.id) {
                                  await DeliveriesAPI.create({
                                    booking: booking.id,
                                    type: "DROPOFF",
                                    address: deliveryAddress.trim(),
                                    fee: DELIVERY_FEE,
                                  });
                                }
                                setDone(true);
                              } catch (err) {
                                console.error("Failed to create booking", err);
                                setSubmitError(err.message || "Failed to create booking request.");
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            sx={{ borderRadius: 2, textTransform: "none", px: 4 }}
                          >
                            {submitting ? "Submitting..." : "Confirm Booking"}
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  </Paper>
                </Box>
              </Stack>
            </motion.div>
          ) : (
            // Success Screen
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 4, md: 6 },
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
                  textAlign: "center",
                  maxWidth: 600,
                  mx: "auto",
                }}
              >
                                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 3,
                  }}
                >
                  <CheckCircleRoundedIcon sx={{ fontSize: 48, color: "success.main" }} />
                </Box>
                <Typography variant="h4" fontWeight={800} mb={1}>
                  Booking Request Sent!
                </Typography>
                <Typography color="text.secondary" mb={3}>
                  The vendor will review your request and confirm availability
                </Typography>
                
                <Box sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                  <BookingStatusTimeline status="PENDING" />
                </Box>
                
                <Stack direction="row" spacing={2} justifyContent="center">
                  <Button component={Link} to="/bookings" variant="contained" color="secondary" sx={{ borderRadius: 2, textTransform: "none" }}>
                    View My Bookings
                  </Button>
                  <Button component={Link} to="/search" variant="outlined" sx={{ borderRadius: 2, textTransform: "none" }}>
                    Browse More Cars
                  </Button>
                </Stack>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </Box>
  );
}