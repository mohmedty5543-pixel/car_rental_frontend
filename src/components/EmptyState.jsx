import { Paper, Stack, Typography, Box } from "@mui/material";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";

export default function EmptyState({ title = "Nothing here yet", description, icon, action }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 4, md: 6 },
        textAlign: "center",
        borderRadius: 4,
        borderStyle: "dashed",
      }}
    >
      <Stack alignItems="center" spacing={1.5}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            bgcolor: "action.hover",
            color: "text.secondary",
          }}
        >
          {icon || <InboxRoundedIcon />}
        </Box>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
            {description}
          </Typography>
        )}
        {action}
      </Stack>
    </Paper>
  );
}
