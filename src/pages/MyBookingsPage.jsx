import {
  Container,
  Typography,
  Paper,
  Stack,
  Box,
  Button,
  Divider,
  Collapse,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  alpha,
  useTheme,
  Chip,
  Avatar,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import ReceiptRoundedIcon from "@mui/icons-material/ReceiptRounded";
import StarBorderRoundedIcon from "@mui/icons-material/StarBorderRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { BookingsAPI, VehiclesAPI, PaymentsAPI, ReviewsAPI } from "../api";
import { useApi } from "../hooks/useApi";
import { PageSpinner } from "../components/Loading";
import { formatCurrency, formatDate } from "../lib/format";
import StatusChip from "../components/StatusChip";
import BookingStatusTimeline from "../components/BookingStatusTimeline";
import ReviewDialog from "../components/ReviewDialog";
import EmptyState from "../components/EmptyState";

export default function MyBookingsPage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { language } = useAppStore();
  const [reviewTarget, setReviewTarget] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const {
    data: bookings,
    loading: bookingsLoading,
    refetch: refetchBookings,
  } = useApi(() => BookingsAPI.list(), []);
  const { data: vehicles, loading: vehiclesLoading } = useApi(() => VehiclesAPI.list(), []);
  const {
    data: payments,
    loading: paymentsLoading,
    refetch: refetchPayments,
  } = useApi(() => PaymentsAPI.list(), []);
  const {
    data: reviews,
    loading: reviewsLoading,
    refetch: refetchReviews,
  } = useApi(() => ReviewsAPI.list(), []);

  const loading = bookingsLoading || vehiclesLoading || paymentsLoading || reviewsLoading;

  const resolvedBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings.map((b) => {
      const vehicle = vehicles?.find((v) => v.id === b.vehicle);
      const bookingPayments = payments?.filter((p) => p.booking === b.id) || [];
      const isPaid = bookingPayments.some((p) => p.status === "PAID");
      const hasReview = reviews?.some((r) => r.booking === b.id);
      const days = Math.max(
        1,
        Math.round((new Date(b.end_at) - new Date(b.start_at)) / 86400000) || 1,
      );

      return {
        ...b,
        vehicleDetails: vehicle,
        isPaid,
        payments: bookingPayments,
        hasReview,
        days,
      };
    });
  }, [bookings, vehicles, payments, reviews]);

  const handlePaymentSubmit = async (method) => {
    if (!payTarget) return;
    const p = await PaymentsAPI.create({
      booking: payTarget.id,
      amount: payTarget.total_amount,
      method: method,
    });
    if (method === "CARD" || method === "WALLET" || method === "BANK_TRANSFER") {
      await PaymentsAPI.markPaid(p.id);
      setReviewTarget(payTarget);
    }
    refetchPayments();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <PageSpinner label="Loading bookings..." />
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: alpha(theme.palette.background.default, 0.4), minHeight: "100vh" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        {/* Header */}
        <Stack  direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} mb={4}>
          <Box style={{ display: "flex", flexDirection: "column", gap: 4 }} >
            
            <Typography variant="h4" fontWeight={800}>
              MY Bookings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {resolvedBookings.length} {resolvedBookings.length === 1 ? "booking" : "bookings"} found
            </Typography>
          </Box>
          <Button
            style={{ margineLeft: "auto" }}
            component={Link}
            to="/search"
            variant="outlined"
            startIcon={<DirectionsCarFilledRoundedIcon />}
            sx={{ borderRadius: 1.5, textTransform: "none" }}
          >
            Book a New Car
          </Button>
        </Stack>

        {resolvedBookings.length === 0 ? (
          <EmptyState
            icon={<EventRoundedIcon sx={{ fontSize: 64 }} />}
            title="No bookings yet"
            description="Ready for your next adventure? Browse our selection of premium vehicles."
            action={
              <Button
                component={Link}
                to="/search"
                variant="contained"
                color="secondary"
                sx={{ mt: 2, borderRadius: 1.5, textTransform: "none" }}
              >
                Browse Cars
              </Button>
            }
          />
        ) : (
          <Stack spacing={2.5}>
            {resolvedBookings.map((b, index) => {
              const display = b.vehicleDetails || {
                name: "Vehicle #" + b.vehicle.slice(-6),
                image: null,
              };
              const isOpen = expanded === b.id;
              
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                      overflow: "hidden",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: theme.palette.primary.main,
                        boxShadow: theme.shadows[2],
                      },
                    }}
                  >
                    {/* Main Content */}
                    <Box sx={{ p: 2.5 }}>
                      <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} alignItems={{ md: "center" }}>
                        {/* Car Image */}
                        {display?.image ? (
                          <Box
                            component="img"
                            src={display.image}
                            alt={display.name}
                            sx={{
                              width: { xs: "100%", md: 120 },
                              height: 80,
                              objectFit: "cover",
                              borderRadius: 1.5,
                            }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: { xs: "100%", md: 120 },
                              height: 80,
                              borderRadius: 1.5,
                              bgcolor: alpha(theme.palette.primary.main, 0.06),
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <DirectionsCarFilledRoundedIcon sx={{ color: "text.secondary", fontSize: 32 }} />
                          </Box>
                        )}

                        {/* Booking Info */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} mb={1}>
                            <Typography variant="subtitle1" fontWeight={800}>
                              {display?.name}
                            </Typography>
                            <StatusChip status={b.status} />
                            {b.isPaid && (
                              <Chip
                                label="Paid"
                                size="small"
                                sx={{ bgcolor: "#10b981", color: "white", fontWeight: 600, borderRadius: 1 }}
                              />
                            )}
                          </Stack>
                          
                          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mb={1}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <CalendarTodayRoundedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                              <Typography variant="body2" color="text.secondary">
                                {formatDate(b.start_at, "DD MMM YYYY", language)} → {formatDate(b.end_at, "DD MMM YYYY", language)}
                              </Typography>
                            </Stack>
                            <Chip label={`${b.days} days`} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                          </Stack>
                          
                          <Stack direction="row" spacing={1} alignItems="center">
                            <PersonRoundedIcon sx={{ fontSize: 14, color: "text.secondary" }} />
                            <Typography variant="caption" color="text.secondary">
                              Driver: <strong>{b.type === "WITH_DRIVER" ? "Requested" : "Not requested"}</strong>
                              {b.type === "WITH_DRIVER" && (
                                <span> · Status: <strong>{b.driver ? "Assigned" : "Waiting"}</strong></span>
                              )}
                            </Typography>
                          </Stack>
                        </Box>

                        {/* Right Side - Price & Actions */}
                        <Box sx={{ textAlign: { xs: "left", md: "right" }, minWidth: 160 }}>
                          <Typography variant="h5" fontWeight={800} color="primary.main">
                            {formatCurrency(b.total_amount, language)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                            #{b.id.slice(-8)}
                          </Typography>
                          
                          <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: { xs: "flex-start", md: "flex-end" } }}>
                            {(b.status === "COMPLETED" || b.status === "ACTIVE" || b.isPaid) && (
                              <>
                                {b.hasReview ? (
                                  <Chip
                                    icon={<StarRoundedIcon sx={{ fontSize: 16 }} />}
                                    label="Reviewed"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                    sx={{ borderRadius: 1 }}
                                  />
                                ) : (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<StarBorderRoundedIcon />}
                                    onClick={() => setReviewTarget(b)}
                                    sx={{ borderRadius: 1.5, textTransform: "none" }}
                                  >
                                    Review
                                  </Button>
                                )}
                              </>
                            )}
                            {b.status === "APPROVED" && !b.isPaid && (
                              <Button
                                size="small"
                                variant="contained"
                                color="secondary"
                                startIcon={<CreditCardRoundedIcon />}
                                onClick={() => setPayTarget(b)}
                                sx={{ borderRadius: 1.5, textTransform: "none" }}
                              >
                                Pay
                              </Button>
                            )}
                            <IconButton
                              size="small"
                              onClick={() => setExpanded(isOpen ? null : b.id)}
                              sx={{
                                transform: isOpen ? "rotate(180deg)" : "none",
                                transition: "transform 0.2s ease",
                                bgcolor: alpha(theme.palette.primary.main, 0.04),
                              }}
                            >
                              <ExpandMoreRoundedIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </Box>
                      </Stack>
                    </Box>

                    {/* Expanded Timeline */}
                    <Collapse in={isOpen} unmountOnExit>
                      <Divider />
                      <Box sx={{ p: 3, bgcolor: alpha(theme.palette.background.default, 0.3) }}>
                        <Typography variant="subtitle2" fontWeight={700} mb={2.5}>
                          Trip Timeline
                        </Typography>
                        <BookingStatusTimeline status={b.status} booking={b} />
                      </Box>
                    </Collapse>
                  </Paper>
                </motion.div>
              );
            })}
          </Stack>
        )}
      </Container>

      <ReviewDialog
        open={!!reviewTarget}
        booking={reviewTarget}
        vehicleName={reviewTarget?.vehicleDetails?.name}
        onClose={() => setReviewTarget(null)}
        onSubmitSuccess={refetchReviews}
      />

      <PaymentDialog
        open={!!payTarget}
        booking={payTarget}
        onClose={() => setPayTarget(null)}
        onSubmit={handlePaymentSubmit}
        language={language}
      />
    </Box>
  );
}

function PaymentDialog({ open, onClose, booking, onSubmit, language }) {
  const theme = useTheme();
  const [method, setMethod] = useState("CARD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(method);
      onClose();
    } catch (e) {
      console.error(e);
      setError(e.message || "Payment failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
        Confirm Payment
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Choose a payment method to complete booking #{booking?.id?.slice(-6)}.
          </Typography>
          
          <FormControl fullWidth>
            <InputLabel>Payment Method</InputLabel>
            <Select
              value={method}
              label="Payment Method"
              onChange={(e) => setMethod(e.target.value)}
              disabled={submitting}
              sx={{ borderRadius: 1.5 }}
            >
              <MenuItem value="CARD">💳 Credit / Debit Card</MenuItem>
              <MenuItem value="WALLET">📱 Digital Wallet</MenuItem>
              <MenuItem value="BANK_TRANSFER">🏦 Bank Transfer</MenuItem>
              <MenuItem value="CASH">💰 Cash on Delivery</MenuItem>
            </Select>
          </FormControl>
          
          <Divider />
          
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="subtitle2" fontWeight={700}>Amount to Pay:</Typography>
            <Typography variant="h5" fontWeight={800} color="secondary.main">
              {formatCurrency(booking?.total_amount, language)}
            </Typography>
          </Stack>
          
          {error && (
            <Alert severity="error" sx={{ borderRadius: 1.5 }}>
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ borderRadius: 1.5, textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="secondary"
          disabled={submitting}
          sx={{ borderRadius: 1.5, textTransform: "none", px: 3 }}
        >
          {submitting ? "Processing..." : "Pay Now"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}