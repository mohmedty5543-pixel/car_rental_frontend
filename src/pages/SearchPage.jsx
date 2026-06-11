import {
  Container,
  Grid,
  Typography,
  Stack,
  Paper,
  Slider,
  MenuItem,
  TextField,
  Box,
  Chip,
  Divider,
  Alert,
  Button,
  alpha,
  useTheme,
  InputAdornment,
  IconButton,
  Drawer,
  useMediaQuery,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import ClearRoundedIcon from "@mui/icons-material/ClearRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useMemo, useState, useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { CARS as OFFLINE_CARS } from "../data/cars";
import CarCard from "../components/CarCard";
import { VehiclesAPI } from "../api";
import { CarGridSkeleton } from "../components/Loading";
import EmptyState from "../components/EmptyState";

export default function SearchPage() {
  const theme = useTheme();
  const { t } = useTranslation();
  const search = useSearch({ strict: false });
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  
  const [location, setLocation] = useState(search?.location || "");
  const [keyword, setKeyword] = useState(search?.search || "");
  const [price, setPrice] = useState([0, 1000]);
  const [transmission, setTransmission] = useState("");
  const [seats, setSeats] = useState("");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [keyword, location, price, transmission, seats, sort]);

  let ordering = "-created_at";
  if (sort === "priceLow") ordering = "daily_rate";
  if (sort === "priceHigh") ordering = "-daily_rate";

  const { data, isLoading: loading, error, refetch } = useQuery({
    queryKey: ["vehicles", keyword, location, sort, page],
    queryFn: () =>
      VehiclesAPI.list({
        search: keyword || location || undefined,
        ordering,
        page: page + 1,
      }),
  });

  const isOffline = !!error;
  const vehicles = data?.results || [];
  const totalCount = data?.count ?? (isOffline ? OFFLINE_CARS.length : 0);
  const totalPages = Math.ceil(totalCount / 20);

  const filtered = useMemo(() => {
    const source = isOffline ? OFFLINE_CARS : vehicles;
    let list = source.filter(
      (c) =>
        c.pricePerDay >= price[0] &&
        c.pricePerDay <= price[1] &&
        (!transmission || c.transmission === transmission) &&
        (!seats || c.seats >= Number(seats))
    );
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [vehicles, isOffline, price, transmission, seats, sort]);

  const hasActiveFilters = location || keyword || transmission || seats || price[0] > 20 || price[1] < 350;

  const clearFilters = () => {
    setLocation("");
    setKeyword("");
    setPrice([30, 350]);
    setTransmission("");
    setSeats("");
  };

  const FilterContent = () => (
    <Stack spacing={2.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" spacing={1} alignItems="center">
          <TuneRoundedIcon sx={{ fontSize: 20, color: "text.secondary" }} />
          <Typography variant="subtitle1" fontWeight={700}>
            Filters
          </Typography>
        </Stack>
        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<ClearRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={clearFilters}
            sx={{ textTransform: "none", borderRadius: 1 }}
          >
            Clear all
          </Button>
        )}
        {isMobile && (
          <IconButton onClick={() => setMobileFiltersOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        )}
      </Stack>

      <Divider />

      {/* Keyword & Location Row - Horizontal */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          fullWidth
          size="small"
          label="Search cars"
          placeholder="Tesla, BMW..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          fullWidth
          size="small"
          label="Location"
          placeholder="Dubai, Abu Dhabi..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LocationOnRoundedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      {/* Price Range Row */}
      <Box>
        <Typography variant="body2" fontWeight={600} mb={1.5}>
          Price Range (per day)
        </Typography>
        <Slider
          value={price}
          onChange={(_, v) => setPrice(v)}
          min={20}
          max={400}
          valueLabelDisplay="auto"
          valueLabelFormat={(v) => `$${v}`}
          sx={{
            color: theme.palette.secondary.main,
            "& .MuiSlider-thumb": { borderRadius: 1 },
          }}
        />
        <Stack direction="row" justifyContent="space-between">
          <Chip label={`$${price[0]}`} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
          <Chip label={`$${price[1]}`} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
        </Stack>
      </Box>

      {/* Transmission & Seats Row - Horizontal */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          select
          fullWidth
          size="small"
          label="Transmission"
          value={transmission}
          onChange={(e) => setTransmission(e.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
        >
          <MenuItem value="">Any</MenuItem>
          <MenuItem value="Automatic">Automatic</MenuItem>
          <MenuItem value="Manual">Manual</MenuItem>
        </TextField>

        <TextField
          select
          fullWidth
          size="small"
          label="Seats"
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
        >
          <MenuItem value="">Any</MenuItem>
          <MenuItem value="2">2+ seats</MenuItem>
          <MenuItem value="4">4+ seats</MenuItem>
          <MenuItem value="5">5+ seats</MenuItem>
          <MenuItem value="7">7+ seats</MenuItem>
        </TextField>
      </Stack>
    </Stack>
  );

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      {/* Header */}
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Browse Cars
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {filtered.length} vehicles available
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2} alignItems="center">
          {/* Sort Dropdown */}
          <TextField
            select
            size="small"
            label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{ minWidth: 180, "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
          >
            <MenuItem value="recommended">Recommended</MenuItem>
            <MenuItem value="priceLow">Price: Low to High</MenuItem>
            <MenuItem value="priceHigh">Price: High to Low</MenuItem>
            <MenuItem value="rating">Highest Rated</MenuItem>
          </TextField>

          {/* Mobile Filter Button */}
          {isMobile && (
            <Button
              variant="outlined"
              startIcon={<FilterListRoundedIcon />}
              onClick={() => setMobileFiltersOpen(true)}
              sx={{ borderRadius: 1.5 }}
            >
              Filters
            </Button>
          )}
        </Stack>
      </Stack>

      {/* Horizontal Filters Bar - Desktop */}
      {!isMobile && (
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            bgcolor: theme.palette.background.paper,
          }}
        >
          <FilterContent />
        </Paper>
      )}

      {/* Mobile Filters Drawer */}
      <Drawer
        anchor="bottom"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            borderRadius: "20px 20px 0 0",
            maxHeight: "85%",
            p: 2.5,
          },
        }}
      >
        <FilterContent />
      </Drawer>

      {/* Results */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          {isOffline && (
            <Alert
              severity="warning"
              variant="outlined"
              sx={{
                mb: 3,
                borderRadius: 1.5,
                borderColor: alpha(theme.palette.warning.main, 0.3),
              }}
              action={
                <Button color="inherit" size="small" onClick={refetch} sx={{ borderRadius: 1 }}>
                  Retry
                </Button>
              }
            >
              Offline demo — backend unreachable ({error?.message || "network error"}). Showing sample cars.
            </Alert>
          )}
          
          {loading ? (
            <CarGridSkeleton count={8} cols={{ xs: 12, sm: 6, md: 4, lg: 3 }} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title={t("search.noResults")}
              description="Try widening your price range or clearing filters."
            />
          ) : (
            <Stack spacing={4}>
              <Grid container spacing={3}>
                {filtered.map((car, i) => (
                  <Grid key={car.id} item xs={12} sm={6} md={4} lg={3} sx={{ display: "flex" }}>
                    <CarCard car={car} index={i} />
                  </Grid>
                ))}
              </Grid>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <Stack direction="row" justifyContent="center" alignItems="center" spacing={1} sx={{ mt: 3, flexWrap: "wrap", gap: 1 }}>
                  <Button
                    variant="outlined"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    sx={{ borderRadius: 1.5, textTransform: "none" }}
                  >
                    Previous
                  </Button>
                  
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, idx) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = idx;
                    } else if (page <= 2) {
                      pageNum = idx;
                    } else if (page >= totalPages - 3) {
                      pageNum = totalPages - 5 + idx;
                    } else {
                      pageNum = page - 2 + idx;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? "contained" : "outlined"}
                        color={page === pageNum ? "secondary" : "inherit"}
                        onClick={() => setPage(pageNum)}
                        sx={{
                          minWidth: 40,
                          borderRadius: 1.5,
                          fontWeight: page === pageNum ? 700 : 400,
                        }}
                      >
                        {pageNum + 1}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="outlined"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                    sx={{ borderRadius: 1.5, textTransform: "none" }}
                  >
                    Next
                  </Button>
                </Stack>
              )}
            </Stack>
          )}
        </Grid>
      </Grid>
    </Container>
  );
}