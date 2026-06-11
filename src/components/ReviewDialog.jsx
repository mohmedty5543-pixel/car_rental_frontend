import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import { ReviewsAPI } from "../api";

export default function ReviewDialog({ open, onClose, booking, vehicleName, onSubmitSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!booking) return null;

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      await ReviewsAPI.create({
        booking: booking.id,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      onClose?.();
      onSubmitSuccess?.();
    } catch (e) {
      console.error(e);
      setError(e.message || "Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={!!open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Leave a review (Optional)</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            How was your trip with {vehicleName || "this car"}?
          </Typography>
          <Rating
            value={rating}
            onChange={(_, v) => setRating(v || 0)}
            size="large"
            disabled={submitting}
          />
          <TextField
            label="Comments"
            multiline
            minRows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={submitting}
            placeholder="Share details about the car, vendor, and pickup experience."
          />
          {error && (
            <Typography variant="body2" color="error.main">
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ color: "text.secondary" }}>
          Skip for now
        </Button>
        <Button onClick={submit} variant="contained" disabled={!rating || submitting}>
          {submitting ? "Submitting..." : "Submit review"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
