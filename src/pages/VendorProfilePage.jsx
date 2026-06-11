import {
  Container,
  Paper,
  Typography,
  Stack,
  Box,
  Avatar,
  Chip,
  Grid,
  Divider,
  Skeleton,
  Alert,
  Button,
  Rating,
  alpha,
  useTheme,
  IconButton,
  Tooltip,
} from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ShareRoundedIcon from "@mui/icons-material/ShareRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import BusinessCenterRoundedIcon from "@mui/icons-material/BusinessCenterRounded";
import { useParams, useNavigate, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { VendorsAPI, VehiclesAPI, ReviewsAPI } from "../api";
import { useApi } from "../hooks/useApi";
import { PageSpinner } from "../components/Loading";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency } from "../lib/format";
import CarCard from "../components/CarCard";

export default function VendorProfilePage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { vendorId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { language } = useAppStore();

  const {
    data: vendor,
    loading: vendorLoading,
    error: vendorError,
  } = useApi(() => VendorsAPI.get(vendorId), [vendorId]);

  const {
    data: vehicles,
    loading: vehiclesLoading,
  } = useApi(() => VehiclesAPI.list({ vendor: vendorId }), [vendorId]);

  const {
    data: reviews,
    loading: reviewsLoading,
  } = useApi(() => ReviewsAPI.list({ booking__vehicle__vendor: vendorId }), [vendorId]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  if (vendorLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <PageSpinner label="Loading vendor profile..." />
      </Container>
    );
  }

  if (!vendor || vendorError) {
    return (
      <Container maxWidth="sm" sx={{ py: 10, textAlign: "center" }}>
        <Typography variant="h5" fontWeight={800} mb={2}>
          Vendor Not Found
        </Typography>
        <Typography color="text.secondary" mb={3}>
          This vendor profile doesn't exist or may have been removed.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate({ to: "/search" })}
          sx={{ borderRadius: 1.5, textTransform: "none" }}
        >
          Browse Cars
        </Button>
      </Container>
    );
  }

  const isCompany = vendor.type === "COMPANY";
  const activeVehicles = Array.isArray(vehicles)
    ? vehicles.filter((v) => v.status === "ACTIVE" || v.instantBook)
    : [];
  const allVehicles = Array.isArray(vehicles) ? vehicles : [];
  
  const averageRating = Array.isArray(reviews) && reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const memberSince = vendor.created_at
    ? new Date(vendor.created_at).toLocaleDateString(language === "ar" ? "ar-DZ" : "en-US", {
        year: "numeric",
        month: "long",
      })
    : "—";

  return (
    <Box sx={{ bgcolor: alpha(theme.palette.background.default, 0.4), minHeight: "100vh" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Back button */}
          <Button
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate({ to: "/search" })}
            sx={{ 
              mb: 3, 
              color: "text.secondary",
              borderRadius: 1.5,
              textTransform: "none",
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.05) },
            }}
          >
            Back to Search
          </Button>

          {/* Header Card */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              mb: 4,
              borderRadius: 2.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.secondary.main, 0.01)} 100%)`,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Decorative elements */}
            <Box
              sx={{
                position: "absolute",
                top: -80,
                right: -80,
                width: 200,
                height: 200,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.08)}, transparent 70%)`,
                pointerEvents: "none",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -60,
                left: -60,
                width: 150,
                height: 150,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.06)}, transparent 70%)`,
                pointerEvents: "none",
              }}
            />

            <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems={{ md: "center" }}>
              {/* Vendor Avatar */}
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: theme.palette.primary.main,
                  width: 96,
                  height: 96,
                  fontWeight: 800,
                  fontSize: 40,
                  borderRadius: 2.5,
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                }}
              >
                {vendor.name?.charAt(0)?.toUpperCase() || "?"}
              </Avatar>

              {/* Vendor Info */}
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} mb={1}>
                  <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: "-0.02em" }}>
                    {vendor.name}
                  </Typography>
                  {vendor.is_verified && (
                    <Tooltip title="Verified Vendor">
                      <VerifiedRoundedIcon sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
                    </Tooltip>
                  )}
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" gap={1.5} mb={2}>
                  <Chip
                    icon={isCompany ? <StorefrontRoundedIcon /> : <PersonRoundedIcon />}
                    label={isCompany ? "Company" : "Individual"}
                    size="small"
                    color={isCompany ? "primary" : "default"}
                    variant="outlined"
                    sx={{ borderRadius: 1, fontWeight: 600 }}
                  />
                  <Chip
                    icon={<CalendarMonthRoundedIcon />}
                    label={`Member since ${memberSince}`}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 1 }}
                  />
                  <Chip
                    icon={<DirectionsCarFilledRoundedIcon />}
                    label={`${allVehicles.length} vehicles`}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 1 }}
                  />
                  {averageRating && (
                    <Chip
                      icon={<StarRoundedIcon sx={{ fontSize: 16 }} />}
                      label={`${averageRating} · ${reviews?.length || 0} reviews`}
                      size="small"
                      sx={{ 
                        borderRadius: 1, 
                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                        color: theme.palette.warning.main,
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Stack>

                {vendor.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.7, maxWidth: 680 }}
                  >
                    {vendor.description}
                  </Typography>
                )}
              </Box>

              {/* Action Buttons */}
              <Stack direction="row" spacing={1}>
                <Tooltip title="Share Profile">
                  <IconButton
                    onClick={handleShare}
                    sx={{ 
                      borderRadius: 1.5,
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                    }}
                  >
                    <ShareRoundedIcon />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="outlined"
                  startIcon={<EmailRoundedIcon />}
                  component="a"
                  href={`mailto:${vendor.email || ''}`}
                  sx={{ borderRadius: 1.5, textTransform: "none" }}
                >
                  Contact
                </Button>
              </Stack>
            </Stack>
          </Paper>

          {/* Fleet Section */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <BusinessCenterRoundedIcon sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
              <Typography variant="h5" fontWeight={800}>
                Available Vehicles
              </Typography>
              <Chip
                label={allVehicles.length}
                size="small"
                color="primary"
                sx={{ fontWeight: 700, borderRadius: 1 }}
              />
            </Stack>
          </Stack>

          {vehiclesLoading ? (
            <Grid container spacing={3}>
              {[0, 1, 2, 3].map((i) => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Skeleton variant="rounded" height={320} sx={{ borderRadius: 2.5 }} animation="wave" />
                </Grid>
              ))}
            </Grid>
          ) : allVehicles.length === 0 ? (
            <Paper
              variant="outlined"
              sx={{
                p: 6,
                textAlign: "center",
                borderRadius: 2.5,
                borderStyle: "dashed",
                bgcolor: alpha(theme.palette.background.default, 0.5),
              }}
            >
              <DirectionsCarFilledRoundedIcon
                sx={{ fontSize: 56, color: "text.disabled", mb: 2, opacity: 0.5 }}
              />
              <Typography variant="h6" color="text.secondary" fontWeight={600}>
                No vehicles available
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This vendor hasn't listed any vehicles yet.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {allVehicles.map((car, index) => (
                <Grid item xs={12} sm={6} md={4} key={car.id}>
                  <CarCard car={car} index={index} />
                </Grid>
              ))}
            </Grid>
          )}

          {/* Reviews Section */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" mt={6} mb={3}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <StarRoundedIcon sx={{ color: theme.palette.warning.main, fontSize: 28 }} />
              <Typography variant="h5" fontWeight={800}>
                Customer Reviews
              </Typography>
              {reviews?.length > 0 && (
                <Chip
                  label={reviews.length}
                  size="small"
                  color="warning"
                  sx={{ fontWeight: 700, borderRadius: 1 }}
                />
              )}
            </Stack>
          </Stack>

          {reviewsLoading ? (
            <Grid container spacing={3}>
              {[0, 1, 2].map((i) => (
                <Grid item xs={12} sm={6} key={i}>
                  <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2.5 }} animation="wave" />
                </Grid>
              ))}
            </Grid>
          ) : !Array.isArray(reviews) || reviews.length === 0 ? (
            <Paper
              variant="outlined"
              sx={{
                p: 6,
                textAlign: "center",
                borderRadius: 2.5,
                borderStyle: "dashed",
                bgcolor: alpha(theme.palette.background.default, 0.5),
              }}
            >
              <StarRoundedIcon sx={{ fontSize: 56, color: "text.disabled", mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" fontWeight={600}>
                No reviews yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This vendor hasn't received any reviews.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {reviews.slice(0, 6).map((rev, index) => (
                <Grid item xs={12} sm={6} key={rev.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 3,
                        borderRadius: 2.5,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: theme.palette.primary.main,
                          boxShadow: theme.shadows[2],
                        },
                      }}
                    >
                      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main, borderRadius: 1.5 }}>
                          {rev.user_name?.[0] || rev.user?.[0] || "U"}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight={700}>
                            {rev.user_name || `Customer #${rev.user?.slice(0, 6) || "Unknown"}`}
                          </Typography>
                          <Rating value={rev.rating} size="small" readOnly />
                        </Box>
                        {rev.created_at && (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(rev.created_at).toLocaleDateString()}
                          </Typography>
                        )}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                        {rev.comment || "No comment provided."}
                      </Typography>
                    </Paper>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </motion.div>
      </Container>
    </Box>
  );
}