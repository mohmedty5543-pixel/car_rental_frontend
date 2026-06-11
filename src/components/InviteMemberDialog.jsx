import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Box,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  Avatar,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/CloseRounded";
import GroupAddIcon from "@mui/icons-material/GroupAddRounded";
import { z } from "zod";
import { VendorMembersAPI, UsersAPI, IS_MOCK } from "../api";

const ROLES = ["MANAGER", "STAFF"];

const InviteSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  role: z.enum(ROLES),
});

export default function InviteMemberDialog({
  open,
  onClose,
  vendorId,
  members = [],
  onInvited,
  onRemoved,
}) {
  const [form, setForm] = useState({ email: "", role: "STAFF" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ email: "", role: "STAFF" });
    setErrors({});
    setServerError(null);
  }, [open]);

  const submit = async (e) => {
    e?.preventDefault?.();
    setServerError(null);
    const parsed = InviteSchema.safeParse(form);
    if (!parsed.success) {
      const fe = {};
      parsed.error.issues.forEach((i) => (fe[i.path[0]] = i.message));
      setErrors(fe);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      // Look up the user by email (backend expects a user UUID).
      let userId = null;
      try {
        const users = await UsersAPI.list();
        const match = (users || []).find(
          (u) => u.email?.toLowerCase() === parsed.data.email.toLowerCase(),
        );
        userId = match?.id || null;
      } catch {
        /* mock or no perms — fall through */
      }
      if (!userId && !IS_MOCK) {
        throw new Error("No user with this email. Ask them to register first.");
      }
      const created = await VendorMembersAPI.add({
        vendor: vendorId,
        user: userId || parsed.data.email,
        role: parsed.data.role,
      });
      onInvited?.({
        ...created,
        email: parsed.data.email,
        role: parsed.data.role,
      });
      setForm({ email: "", role: "STAFF" });
    } catch (err) {
      setServerError(err.message || "Failed to invite member");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (m) => {
    try {
      await VendorMembersAPI.remove(m.id);
      onRemoved?.(m.id);
    } catch (err) {
      setServerError(err.message || "Failed to remove member");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => !submitting && onClose?.()}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ pr: 6 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: "secondary.main",
              color: "secondary.contrastText",
              display: "grid",
              placeItems: "center",
            }}
          >
            <GroupAddIcon />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} lineHeight={1.1}>
              Invite team member
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Add managers and staff to your vendor
            </Typography>
          </Box>
        </Stack>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12 }}
          aria-label="close"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        )}

        <Stack
          component="form"
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          onSubmit={submit}
        >
          <TextField
            fullWidth
            label="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={Boolean(errors.email)}
            helperText={errors.email}
            placeholder="person@company.com"
          />
          <TextField
            select
            label="Role"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            sx={{ minWidth: 140 }}
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            onClick={submit}
            sx={{ whiteSpace: "nowrap" }}
            startIcon={submitting ? <CircularProgress size={16} /> : null}
          >
            Invite
          </Button>
        </Stack>

        <Typography variant="subtitle2" fontWeight={700} mt={3} mb={1}>
          Current members ({members.length})
        </Typography>
        {members.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No members yet — invite your first teammate above.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {members.map((m) => (
              <Stack
                key={m.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{
                  p: 1.25,
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 2,
                }}
              >
                <Avatar sx={{ width: 32, height: 32 }}>
                  {(m.email || m.user || "?").charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontWeight={600} noWrap>
                    {m.email || m.user}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Added {m.created_at?.slice(0, 10) || "—"}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={m.role}
                  color={m.role === "MANAGER" ? "primary" : "default"}
                />
                <IconButton size="small" onClick={() => remove(m)}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
