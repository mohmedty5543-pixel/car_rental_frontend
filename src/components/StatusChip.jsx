import { Chip, Tooltip } from "@mui/material";
import HourglassEmptyRoundedIcon from "@mui/icons-material/HourglassEmptyRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import { useTranslation } from "react-i18next";

const META = {
  PENDING: { color: "warning", Icon: HourglassEmptyRoundedIcon },
  APPROVED: { color: "success", Icon: CheckCircleRoundedIcon },
  CONFIRMED: { color: "success", Icon: CheckCircleRoundedIcon },
  REJECTED: { color: "error", Icon: CancelRoundedIcon },
  CANCELLED: { color: "error", Icon: CancelRoundedIcon },
  ACTIVE: { color: "info", Icon: DirectionsCarFilledRoundedIcon },
  IN_PROGRESS: { color: "info", Icon: DirectionsCarFilledRoundedIcon },
  COMPLETED: { color: "default", Icon: DoneAllRoundedIcon },
  PAID: { color: "success", Icon: CheckCircleRoundedIcon },
};

export default function StatusChip({ status, size = "small", label: labelOverride }) {
  const { t } = useTranslation();
  const meta = META[status] || META.PENDING;
  const Icon = meta.Icon;
  const label = labelOverride ?? t(`status.${status}`);

  const chip = (
    <Chip
      size={size}
      color={meta.color}
      icon={<Icon sx={{ fontSize: 14 }} />}
      label={label}
      variant={status === "COMPLETED" ? "outlined" : "filled"}
      sx={{
        fontWeight: 600,
        "& .MuiChip-icon": { ml: "6px", mr: "-2px" },
      }}
    />
  );

  if (status === "ACTIVE") {
    return (
      <Tooltip title="The rental is currently ongoing: the customer has picked up the vehicle and the trip is in progress." arrow>
        <span>{chip}</span>
      </Tooltip>
    );
  }

  return chip;
}
