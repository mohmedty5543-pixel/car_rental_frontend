import {
  Box,
  Container,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Button,
  Paper,
  Chip,
  Grid,
  alpha,
  useTheme,
  InputAdornment,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CAR_TYPES, CARS as OFFLINE_CARS } from "../data/cars";
import CarCard from "../components/CarCard";
import { CarGridSkeleton } from "../components/Loading";
import { VehiclesAPI } from "../api";

export default function HomePage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [location, setLocation] = useState("");
  const [pickup, setPickup] = useState(today);
  const [ret, setRet] = useState(today);
  const [keyword, setKeyword] = useState("");
  const { data, isLoading: loading, error, refetch } = useQuery({
    queryKey: ["vehicles", "home"],
    queryFn: () => VehiclesAPI.list({ page: 1, ordering: "-created_at" }),
  });

  const isOffline = !!error;
  const vehicles = data?.results ?? (isOffline ? OFFLINE_CARS : []);
  const list = useMemo(() => vehicles.slice(0, 8), [vehicles]);

  const onSearch = () => {
    navigate({
      to: "/search",
      search: { location, pickup, return: ret, search: keyword },
    });
  };

  return (
    <Box>
      {/* Hero Section - Improved gradient */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          pt: { xs: 6, md: 10 },
          pb: { xs: 8, md: 12 },
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)}, ${alpha(theme.palette.secondary.main, 0.85)})`,
          color: "#fff",
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "url(https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.15,
          }}
        />
        <Container maxWidth="lg" sx={{ position: "relative" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: 38, md: 56 },
                fontWeight: 800,
                maxWidth: 720,
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
              }}
            >
              {t("home.heroTitle")}
            </Typography>
            <Typography sx={{ mt: 2, opacity: 0.9, maxWidth: 540, fontSize: "1.1rem" }}>
              {t("home.heroSubtitle")}
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Paper
              elevation={0}
              sx={{
                mt: 5,
                p: { xs: 2.5, md: 3 },
                borderRadius: 2.5,
                bgcolor: alpha(theme.palette.background.paper, 0.98),
                backdropFilter: "blur(8px)",
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label={t("home.location")}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Dubai"
                    size="medium"
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: 1.5 },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationOnRoundedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6} md={2.5}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("home.pickup")}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ min: today }}
                    value={pickup}
                    onChange={(e) => {
                      setPickup(e.target.value);
                      if (ret && e.target.value >= ret) {
                        const next = new Date(e.target.value);
                        next.setDate(next.getDate() + 1);
                        setRet(next.toISOString().slice(0, 10));
                      }
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: 1.5 },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarTodayRoundedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6} md={2.5}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("home.return")}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: pickup
                        ? new Date(new Date(pickup).getTime() + 86400000)
                            .toISOString()
                            .slice(0, 10)
                        : today,
                    }}
                    value={ret}
                    onChange={(e) => setRet(e.target.value)}
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: 1.5 },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarTodayRoundedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tesla, BMW..."
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: 1.5 },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <Button
                    fullWidth
                    size="large"
                    variant="contained"
                    color="secondary"
                    startIcon={<SearchRoundedIcon />}
                    onClick={onSearch}
                    sx={{
                      py: 1.5,
                      borderRadius: 1.5,
                      fontWeight: 700,
                      textTransform: "none",
                      fontSize: "0.95rem",
                    }}
                  >
                    {t("home.search")}
                  </Button>
                </Grid>
              </Grid>
            </Paper>
          </motion.div>
        </Container>
      </Box>

      {/* Trust Strip - Improved cards */}
      <Container maxWidth="lg" sx={{ mt: { xs: 5, md: 7 } }}>
        <Grid container spacing={2.5}>
          {[
            {
              icon: <VerifiedRoundedIcon />,
              title: "Verified vendors",
              desc: "Every fleet reviewed by our team.",
            },
            {
              icon: <BoltRoundedIcon />,
              title: "Instant confirmation",
              desc: "Skip the wait — book in seconds.",
            },
            {
              icon: <ShieldRoundedIcon />,
              title: "Full insurance",
              desc: "Drive covered, every kilometer.",
            },
          ].map((f, idx) => (
            <Grid item xs={12} md={4} key={f.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
              >
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    display: "flex",
                    gap: 2.5,
                    alignItems: "flex-start",
                    height: "100%",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: theme.palette.secondary.main,
                      boxShadow: theme.shadows[2],
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: alpha(theme.palette.secondary.main, 0.1),
                      color: theme.palette.secondary.main,
                    }}
                  >
                    {f.icon}
                  </Box>
                  <Box>
                    <Typography fontWeight={700} mb={0.5}>
                      {f.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                      {f.desc}
                    </Typography>
                  </Box>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Cars Section */}
      <Container maxWidth="lg" sx={{ mt: { xs: 6, md: 8 }, mb: 10 }}>
        <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb={3}>
          <Box>
            <Typography variant="overline" color="secondary.main" fontWeight={700} sx={{ letterSpacing: 1 }}>
              Hand-picked
            </Typography>
            <Typography variant="h4" fontWeight={800}>
              {t("home.featured")}
            </Typography>
          </Box>
          <Button
            onClick={() => navigate({ to: "/search" })}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            View all →
          </Button>
        </Stack>

        {isOffline && (
          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 2,
              mb: 3,
              display: "flex",
              gap: 2,
              alignItems: "center",
              bgcolor: alpha(theme.palette.warning.main, 0.05),
              borderColor: alpha(theme.palette.warning.main, 0.2),
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" fontWeight={700}>
                Showing demo vehicles
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Backend unreachable ({error?.message || "network error"}). Connect your Django API
                to load live data.
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              onClick={refetch}
              sx={{ borderRadius: 1.5, textTransform: "none" }}
            >
              Retry
            </Button>
          </Paper>
        )}

        {loading ? (
          <CarGridSkeleton count={8} />
        ) : list.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{
              p: 6,
              borderRadius: 2,
              textAlign: "center",
              bgcolor: alpha(theme.palette.background.default, 0.5),
            }}
          >
            <Typography fontWeight={700} mb={1}>
              No vehicles yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Vendors haven't published any cars. Check back soon.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {list.slice(0, 8).map((car, i) => (
              <Grid key={car.id} item xs={12} sm={6} md={3}>
                <CarCard car={car} index={i} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}