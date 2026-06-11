import { useEffect, useMemo, useState } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";
import { I18nextProvider, useTranslation } from "react-i18next";
import i18n from "../i18n";
import { useAppStore } from "../store/useAppStore";
import { createAppTheme } from "./createAppTheme";

const ltrCache = createCache({ key: "mui", prepend: true });
const rtlCache = createCache({
  key: "muirtl",
  prepend: true,
  stylisPlugins: [prefixer, rtlPlugin],
});

function useSystemPrefersDark() {
  const [isDark, setDark] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setDark(e.matches);
    setDark(mq.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return isDark;
}

function Inner({ children }) {
  const { themeMode, language } = useAppStore();
  const { i18n: i18nInstance } = useTranslation();
  const systemDark = useSystemPrefersDark();
  const resolvedMode = themeMode === "system" ? (systemDark ? "dark" : "light") : themeMode;
  const direction = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    if (i18nInstance.language !== language) i18nInstance.changeLanguage(language);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("dir", direction);
      document.documentElement.setAttribute("lang", language);
      if (resolvedMode === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [language, direction, i18nInstance, resolvedMode]);

  const theme = useMemo(() => createAppTheme(resolvedMode, direction), [resolvedMode, direction]);
  const cache = direction === "rtl" ? rtlCache : ltrCache;

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}

export default function AppProviders({ children }) {
  return (
    <I18nextProvider i18n={i18n}>
      <Inner>{children}</Inner>
    </I18nextProvider>
  );
}
