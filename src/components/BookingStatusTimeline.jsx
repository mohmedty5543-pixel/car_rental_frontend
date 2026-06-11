import { Box, Stepper, Step, StepLabel, Typography, Stack } from "@mui/material";
import { styled } from "@mui/material/styles";
import StepConnector, { stepConnectorClasses } from "@mui/material/StepConnector";
import HourglassEmptyRoundedIcon from "@mui/icons-material/HourglassEmptyRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import RateReviewRoundedIcon from "@mui/icons-material/RateReviewRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

const CustomConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22,
    left: "calc(-50% + 24px)",
    right: "calc(50% + 24px)",
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        "linear-gradient( 95deg, #10B981 0%, #0EA5E9 50%, #F43F5E 100%)",
      opacity: 0.8,
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        "linear-gradient( 95deg, #10B981 0%, #10B981 100%)",
      opacity: 1,
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 4,
    border: 0,
    backgroundColor:
      theme.palette.mode === "dark" ? theme.palette.grey[800] : theme.palette.grey[200],
    borderRadius: 2,
    transition: "background-image 0.5s ease",
  },
}));

export default function BookingStatusTimeline({ status = "PENDING", booking }) {
  const { t } = useTranslation();

  const isPaid = booking?.isPaid ?? false;

  if (status === "REJECTED" || status === "CANCELLED") {
    const isRejected = status === "REJECTED";
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
      >
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{
            p: 3,
            borderRadius: 4,
            bgcolor: (th) =>
              th.palette.mode === "dark" ? "rgba(239,68,68,0.12)" : "rgba(239,68,68,0.06)",
            color: "error.main",
            border: "1px solid",
            borderColor: (th) =>
              th.palette.mode === "dark" ? "rgba(239,68,68,0.2)" : "rgba(239,68,68,0.15)",
            boxShadow: "0 8px 24px rgba(239,68,68,0.1)",
          }}
        >
          <CancelRoundedIcon sx={{ fontSize: 32 }} />
          <Box sx={{ textAlign: "left" }}>
            <Typography fontWeight={800} variant="h6">
              {t(`status.${status}`) || status}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {isRejected
                ? t("booking.rejectedHint") || "This reservation request has been rejected."
                : t("booking.cancelledHint") || "This reservation has been cancelled."}
            </Typography>
          </Box>
        </Stack>
      </motion.div>
    );
  }

  let activeStep = 0;
  let progressText = "";

  if (status === "PENDING") {
    activeStep = 0;
    progressText = "Phase 0: Request Sent";
  } else if (status === "APPROVED" && !isPaid) {
    activeStep = 1;
    progressText = "Phase 1: Approved (Waiting for Payment)";
  } else if ((status === "APPROVED" && isPaid) || status === "ACTIVE" || status === "IN_PROGRESS") {
    activeStep = 2;
    progressText = "Phase 2: Payment Completed (Vehicle Ready for Rental)";
  } else if (status === "COMPLETED") {
    activeStep = 3;
    progressText = "Phase 3: Completed & Rental Closed";
  }

  const steps = [
    { label: t("status.PENDING") || "REQUEST SENT", subtitle: "Awaiting approval", Icon: HourglassEmptyRoundedIcon },
    { label: t("status.APPROVED") || "APPROVED", subtitle: "Confirmed by vendor", Icon: CheckCircleRoundedIcon },
    { label: t("status.PAID") || "PAYMENT COMPLETED", subtitle: "Vehicle ready", Icon: CreditCardRoundedIcon },
    { label: t("status.COMPLETED") || "REVIEW", subtitle: "Rate your experience", Icon: RateReviewRoundedIcon },
  ];

  return (
    <Box sx={{ width: "100%", py: 3, px: { xs: 1, sm: 3 } }}>
      <Stepper activeStep={activeStep} alternativeLabel connector={<CustomConnector />} sx={{ mb: 6 }}>
        {steps.map((s, idx) => {
          const isActive = idx === activeStep;
          const isCompletedStep = idx < activeStep;
          const StepIcon = s.Icon;

          return (
            <Step key={s.label}>
              <StepLabel
                StepIconComponent={() => (
                  <motion.div
                    whileHover={{ scale: 1.15 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    style={{ position: "relative", display: "grid", placeItems: "center" }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        bgcolor: isCompletedStep
                          ? "success.main"
                          : isActive
                          ? "secondary.main"
                          : "background.paper",
                        color: isCompletedStep || isActive ? "#fff" : "text.secondary",
                        boxShadow: isActive ? "0 4px 20px rgba(244,63,94,0.4)" : isCompletedStep ? "0 4px 15px rgba(16,185,129,0.3)" : "none",
                        border: "2px solid",
                        borderColor: isCompletedStep
                          ? "success.main"
                          : isActive
                          ? "secondary.main"
                          : "divider",
                        cursor: "default",
                        zIndex: 10,
                        transition: "all 0.3s ease",
                      }}
                    >
                      {isActive && (
                        <Box
                          component={motion.div}
                          animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0, 0.3] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                          sx={{
                            position: "absolute",
                            width: 60,
                            height: 60,
                            borderRadius: "50%",
                            border: "3px solid",
                            borderColor: "secondary.main",
                            zIndex: -1,
                          }}
                        />
                      )}
                      <StepIcon sx={{ fontSize: 24 }} />
                    </Box>
                  </motion.div>
                )}
              >
                <Typography variant="body2" display="block" sx={{ fontWeight: 800, mt: 1.5, color: isActive || isCompletedStep ? 'text.primary' : 'text.secondary' }}>
                  {s.label}
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ fontSize: 11, mt: 0.5 }}>
                  {s.subtitle}
                </Typography>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>

      <motion.div
        key={activeStep}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <Box
          sx={{
            p: 3,
            borderRadius: 4,
            bgcolor: (th) =>
              th.palette.mode === "dark" ? "rgba(148,163,184,0.06)" : "rgba(15,23,42,0.02)",
            border: "1px dashed",
            borderColor: "divider",
            textAlign: "center",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1, color: "primary.main" }}>
            {progressText}
          </Typography>

          {activeStep === 0 && (
            <Typography variant="body2" color="text.secondary">
              We have received your reservation request and the vendor is reviewing the availability.
            </Typography>
          )}
          {activeStep === 1 && (
            <Typography variant="body2" color="text.secondary">
              Vendor has approved your request! Please proceed with payment using the "Pay Now" button to secure your booking.
            </Typography>
          )}
          {activeStep === 2 && (
            <Typography variant="body2" color="text.secondary">
              Payment confirmed successfully! Your rental is ready for pickup on the selected date. Have a safe trip!
            </Typography>
          )}
          {activeStep === 3 && (
            <Typography variant="body2" color="text.secondary">
              Trip completed! We hope you had a great experience. Please consider leaving a review for the vendor.
            </Typography>
          )}
        </Box>
      </motion.div>
    </Box>
  );
}
