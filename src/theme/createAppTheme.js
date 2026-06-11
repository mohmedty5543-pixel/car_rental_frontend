import { createTheme } from "@mui/material/styles";

export function createAppTheme(mode, direction) {
  const isDark = mode === "dark";
  const border = isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.06)";

  return createTheme({
    direction,
    palette: {
      mode: isDark ? "dark" : "light",
      primary: { main: "#1E3A8A", light: "#3B82F6", dark: "#1D4ED8", contrastText: "#fff" },
      secondary: { main: "#FF385C", contrastText: "#fff" }, // Airbnb coral accent
      success: { main: "#10B981" },
      warning: { main: "#F59E0B" },
      error: { main: "#EF4444" },
      info: { main: "#3B82F6" },
      background: isDark
        ? { default: "#0B1220", paper: "#0F172A" }
        : { default: "#F8FAFC", paper: "#FFFFFF" },
      text: isDark
        ? { primary: "#F8FAFC", secondary: "#94A3B8" }
        : { primary: "#0F172A", secondary: "#64748B" },
      divider: border,
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily:
        '"Inter", "Helvetica Neue", "Segoe UI", system-ui, -apple-system, "Cairo", "Tajawal", sans-serif',
      h1: { fontWeight: 800, letterSpacing: "-0.025em" },
      h2: { fontWeight: 800, letterSpacing: "-0.022em" },
      h3: { fontWeight: 800, letterSpacing: "-0.02em" },
      h4: { fontWeight: 800, letterSpacing: "-0.015em" },
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600, letterSpacing: "-0.015em" },
      subtitle1: { fontWeight: 600, letterSpacing: "-0.01em" },
      body1: { lineHeight: 1.6 },
      body2: { lineHeight: 1.55, fontSize: "0.875rem" },
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
    },
    shadows: [
      "none",
      "0 1px 2px rgba(15,23,42,0.03)",
      "0 2px 4px rgba(15,23,42,0.03), 0 1px 2px rgba(15,23,42,0.02)",
      "0 4px 8px rgba(15,23,42,0.04), 0 2px 4px rgba(15,23,42,0.02)",
      "0 8px 16px rgba(15,23,42,0.04), 0 4px 8px rgba(15,23,42,0.02)",
      "0 12px 24px rgba(15,23,42,0.05), 0 6px 12px rgba(15,23,42,0.02)",
      "0 16px 32px rgba(15,23,42,0.06), 0 8px 16px rgba(15,23,42,0.03)",
      ...Array(18).fill("0 20px 40px rgba(15,23,42,0.08)"),
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
            backgroundColor: isDark ? "#0B1220" : "#F8FAFC",
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 20,
            paddingBlock: 10,
            transition: "all .2s cubic-bezier(0.16, 1, 0.3, 1)",
            fontWeight: 600,
          },
          sizeLarge: { paddingBlock: 13, paddingInline: 24, fontSize: 15 },
          containedPrimary: {
            boxShadow: "none",
            backgroundColor: "#1E3A8A",
            "&:hover": {
              backgroundColor: "#1D4ED8",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px rgba(30,58,138,0.25)",
            },
          },
          containedSecondary: {
            boxShadow: "none",
            backgroundColor: "#FF385C",
            "&:hover": {
              backgroundColor: "#E31C5F",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px rgba(255,56,92,0.3)",
            },
          },
          outlined: {
            borderColor: border,
            "&:hover": {
              borderColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.15)",
              backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "rgba(15,23,42,0.02)",
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            transition: "all .2s cubic-bezier(0.16, 1, 0.3, 1)",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundImage: "none",
            border: `1px solid ${border}`,
            boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
            transition: "all .25s cubic-bezier(0.16, 1, 0.3, 1)",
            "&:hover": {
              borderColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(15,23,42,0.1)",
              boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.25)" : "0 8px 24px rgba(15,23,42,0.04)",
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            borderRadius: 16,
          },
          elevation1: {
            boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.2)" : "0 4px 20px rgba(15,23,42,0.02)",
          },
          outlined: {
            borderColor: border,
            boxShadow: "none",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            backdropFilter: "saturate(180%) blur(16px)",
            backgroundColor: isDark ? "rgba(11,18,32,0.8)" : "rgba(255,255,255,0.8)",
            color: isDark ? "#F8FAFC" : "#0F172A",
            borderBottom: `1px solid ${border}`,
            boxShadow: "none",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            transition: "border-color .15s ease",
            "& fieldset": { borderColor: border },
            "&:hover fieldset": {
              borderColor: isDark ? "rgba(148,163,184,0.3)" : "rgba(15,23,42,0.2)",
            },
            "&.Mui-focused fieldset": { borderWidth: "1px !important" },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 8, fontWeight: 600, height: 26 },
          sizeSmall: { height: 22, fontSize: 11.5, borderRadius: 6 },
        },
      },
      MuiDivider: { styleOverrides: { root: { borderColor: border } } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { borderRadius: 8, fontSize: 12, paddingInline: 10, paddingBlock: 6 },
        },
      },
      MuiStepIcon: {
        styleOverrides: {
          root: {
            color: isDark ? "rgba(148,163,184,0.2)" : "rgba(15,23,42,0.1)",
            "&.Mui-active": { color: "#FF385C" },
            "&.Mui-completed": { color: "#10B981" },
          },
          text: { fontWeight: 700 },
        },
      },
      MuiStepLabel: {
        styleOverrides: {
          label: {
            fontWeight: 600,
            "&.Mui-active": { fontWeight: 700 },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: "16px 20px",
            borderColor: border,
          },
          head: {
            fontWeight: 700,
            textTransform: "uppercase",
            fontSize: "11px",
            letterSpacing: "0.06em",
            color: isDark ? "rgba(255,255,255,0.4)" : "rgba(15,23,42,0.5)",
            backgroundColor: isDark ? "#0F172A" : "#F8FAFC",
            borderBottom: `2px solid ${border}`,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: "background-color 0.15s ease",
            "&.MuiTableRow-hover:hover": {
              backgroundColor: isDark ? "rgba(255,255,255,0.02)" : "rgba(15,23,42,0.01)",
            },
          },
        },
      },
    },
  });
}
