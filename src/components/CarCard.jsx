import { 
  Card, 
  CardActionArea, 
  CardMedia, 
  Box, 
  Typography, 
  Chip, 
  Stack,
  alpha,
  useTheme,
  Divider,
} from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency } from "../lib/format";

export default function CarCard({ car, index = 0 }) {
  const { t } = useTranslation();
  const { language } = useAppStore();
  const theme = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -6 }}
      style={{ height: "100%", display: "flex" }}
    >
      <Card
        elevation={0}
        sx={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: 420, // حجم ثابت للبطاقة بالكامل
          overflow: "hidden",
          borderRadius: 2.5,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          bgcolor: theme.palette.background.paper,
          "&:hover": {
            borderColor: theme.palette.primary.main,
            boxShadow: theme.shadows[4],
          },
        }}
      >
        <CardActionArea
          component={Link}
          to="/cars/$carId"
          params={{ carId: car.id }}
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "flex-start",
            height: "100%",
          }}
        >
          {/* Image Section - حجم ثابت */}
          <Box sx={{ position: "relative", height: 180, flexShrink: 0 }}>
            <CardMedia
              component="img"
              image={car.image}
              alt={car.name}
              sx={{ 
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transition: "transform 0.4s ease",
                "&:hover": {
                  transform: "scale(1.05)",
                },
              }}
            />
            
            {/* Instant Book Badge */}
            {car.instantBook && (
              <Chip
                icon={<BoltRoundedIcon sx={{ fontSize: 14 }} />}
                label="Instant Book"
                size="small"
                sx={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  color: "white",
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  bgcolor: alpha("#10b981", 0.95),
                  backdropFilter: "blur(4px)",
                  borderRadius: 1,
                  height: 24,
                  "& .MuiChip-icon": { color: "white", fontSize: 14 },
                }}
              />
            )}
            
            {/* Rating Badge */}
            <Chip
              icon={<StarRoundedIcon sx={{ fontSize: 14, color: "#fbbf24" }} />}
              label={car.rating}
              size="small"
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                fontWeight: 700,
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                backdropFilter: "blur(4px)",
                borderRadius: 1,
                height: 24,
              }}
            />
          </Box>

          {/* Content Section - ارتفاع مرن */}
          <Box sx={{ 
            p: 2.5, 
            flex: 1, 
            display: "flex", 
            flexDirection: "column", 
            gap: 1,
            minHeight: 0,
          }}>
            {/* Car Name */}
            <Typography
              variant="h6"
              fontWeight={800}
              noWrap
              sx={{ letterSpacing: "-0.02em", mb: 0.5 }}
            >
              {car.name}
            </Typography>
            
            {/* Car Type & Location */}
            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
              <Chip
                label={car.type}
                size="small"
                sx={{ 
                  borderRadius: 1, 
                  height: 22, 
                  fontSize: "0.7rem",
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                }}
              />
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <LocationOnRoundedIcon sx={{ fontSize: 14, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary" noWrap>
                  {car.location}
                </Typography>
              </Stack>
            </Stack>
            
            <Divider sx={{ my: 0.5 }} />
            
            {/* Specifications - صف ثابت */}
            <Stack direction="row" spacing={2} alignItems="center" sx={{ flexShrink: 0 }}>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <PeopleIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="caption" color="text.secondary">
                  {car.seats || 4} seats
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <SettingsIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="caption" color="text.secondary">
                  {car.transmission || "Auto"}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LocalGasStationIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="caption" color="text.secondary">
                  {car.fuel || "Petrol"}
                </Typography>
              </Stack>
            </Stack>
          </Box>

          {/* Footer Section - Vendor & Price - حجم ثابت */}
          <Box sx={{ p: 2.5, pt: 0, flexShrink: 0 }}>
            <Divider sx={{ mb: 1.5 }} />
            
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              {/* Vendor Info */}
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Typography variant="caption" color="text.secondary">
                  Host:
                </Typography>
                {car.vendor?.id ? (
                  <Typography
                    component={Link}
                    to="/vendors/$vendorId"
                    params={{ vendorId: car.vendor.id }}
                    variant="caption"
                    fontWeight={700}
                    sx={{
                      color: theme.palette.secondary.main,
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                      "&:hover": { 
                        textDecoration: "underline", 
                        color: theme.palette.secondary.dark,
                      },
                    }}
                  >
                    {car.vendor.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" fontWeight={600} color="text.primary">
                    {car.vendor?.name || "Professional Host"}
                  </Typography>
                )}
              </Stack>

              {/* Price */}
              <Stack direction="row" alignItems="baseline" spacing={0.5}>
                <Typography variant="h5" fontWeight={800} color="primary.main">
                  {formatCurrency(car.pricePerDay, language)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  / day
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </CardActionArea>
      </Card>
    </motion.div>
  );
}