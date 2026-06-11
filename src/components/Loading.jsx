import { Box, Skeleton, CircularProgress, Stack, Typography, Grid } from "@mui/material";

export function PageSpinner({ label = "Loading…" }) {
  return (
    <Stack alignItems="center" justifyContent="center" sx={{ py: 10, gap: 2 }}>
      <CircularProgress size={36} thickness={4} />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}

export function InlineSpinner({ size = 18 }) {
  return <CircularProgress size={size} thickness={5} sx={{ color: "inherit" }} />;
}

export function CarCardSkeleton() {
  return (
    <Box
      sx={{
        borderRadius: 4,
        overflow: "hidden",
        bgcolor: "background.paper",
        border: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      <Skeleton variant="rectangular" height={200} />
      <Box sx={{ p: 2 }}>
        <Skeleton width="70%" height={26} />
        <Skeleton width="40%" />
        <Box sx={{ mt: 1.5 }}>
          <Skeleton width="35%" height={28} />
        </Box>
      </Box>
    </Box>
  );
}

export function CarGridSkeleton({ count = 8, cols = { xs: 12, sm: 6, md: 3 } }) {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} item {...cols}>
          <CarCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
}

export function RowsSkeleton({ rows = 5 }) {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={56} />
      ))}
    </Stack>
  );
}
