import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Container,
  Stack,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Avatar,
  Divider,
  Chip,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  alpha,
  useTheme,
  Slide,
  useScrollTrigger,
  Typography,
} from "@mui/material";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAppStore } from "../store/useAppStore";
import { useAuthStore, roleBucket } from "../store/useAuthStore";
import LightModeIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeIcon from "@mui/icons-material/DarkModeOutlined";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightnessOutlined";
import LanguageIcon from "@mui/icons-material/LanguageOutlined";
import DirectionsCarFilledIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import PersonIcon from "@mui/icons-material/PersonOutlineRounded";
import StoreIcon from "@mui/icons-material/StorefrontRounded";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import MenuIcon from "@mui/icons-material/MenuRounded";
import LogoutIcon from "@mui/icons-material/LogoutRounded";
import DashboardIcon from "@mui/icons-material/DashboardRounded";
import SearchIcon from "@mui/icons-material/SearchRounded";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorderRounded";

// Hide AppBar on scroll down
function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

function ThemeMenu() {
  const { t } = useTranslation();
  const { themeMode, setThemeMode } = useAppStore();
  const [anchor, setAnchor] = useState(null);
  const theme = useTheme();
  
  const Icon =
    themeMode === "dark"
      ? DarkModeIcon
      : themeMode === "light"
        ? LightModeIcon
        : SettingsBrightnessIcon;
        
  return (
    <>
      <Tooltip title={t("theme.label") || "Change theme"}>
        <IconButton 
          onClick={(e) => setAnchor(e.currentTarget)} 
          size="small"
          sx={{
            borderRadius: 1.5,
            transition: "all 0.2s ease",
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
          }}
        >
          <Icon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu 
        anchorEl={anchor} 
        open={!!anchor} 
        onClose={() => setAnchor(null)}
        PaperProps={{
          sx: { borderRadius: 2, mt: 1, minWidth: 160 },
        }}
      >
        {[
          ["light", t("theme.light"), LightModeIcon],
          ["dark", t("theme.dark"), DarkModeIcon],
          ["system", t("theme.system"), SettingsBrightnessIcon],
        ].map(([mode, label, I]) => (
          <MenuItem
            key={mode}
            selected={themeMode === mode}
            onClick={() => {
              setThemeMode(mode);
              setAnchor(null);
            }}
            sx={{ borderRadius: 1, mx: 0.5 }}
          >
            <ListItemIcon>
              <I fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={label} />
            {themeMode === mode && (
              <Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "primary.main" }} />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function LangMenu() {
  const { language, setLanguage } = useAppStore();
  const { t } = useTranslation();
  const theme = useTheme();
  const [anchor, setAnchor] = useState(null);
  
  return (
    <>
      <Tooltip title={t("lang.label") || "Change language"}>
        <IconButton 
          onClick={(e) => setAnchor(e.currentTarget)} 
          size="small"
          sx={{
            borderRadius: 1.5,
            transition: "all 0.2s ease",
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
          }}
        >
          <LanguageIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu 
        anchorEl={anchor} 
        open={!!anchor} 
        onClose={() => setAnchor(null)}
        PaperProps={{
          sx: { borderRadius: 2, mt: 1, minWidth: 140 },
        }}
      >
        {[
          ["en", "English", "🇺🇸"],
          ["ar", "العربية", "🇸🇦"],
        ].map(([code, label, flag]) => (
          <MenuItem
            key={code}
            selected={language === code}
            onClick={() => {
              setLanguage(code);
              setAnchor(null);
            }}
            sx={{ borderRadius: 1, mx: 0.5 }}
          >
            <ListItemIcon>
              <Typography variant="h6">{flag}</Typography>
            </ListItemIcon>
            <ListItemText primary={label} />
            {language === code && (
              <Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "primary.main" }} />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function UserMenu({ user, vendor, onSignOut }) {
  const [anchor, setAnchor] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const bucket = roleBucket(user?.role);
  
  const RoleIcon =
    bucket === "admin" ? AdminPanelSettingsIcon : bucket === "vendor" ? StoreIcon : PersonIcon;

  const initials = (user?.full_name || user?.email || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

  const menuItems = [
    { icon: <PersonIcon fontSize="small" />, label: "Profile", path: "/profile" },
    bucket === "customer" && { icon: <BookmarkBorderIcon fontSize="small" />, label: "My Bookings", path: "/bookings" },
    bucket === "vendor" && { icon: <DashboardIcon fontSize="small" />, label: "Dashboard", path: "/vendor" },
    bucket === "admin" && { icon: <DashboardIcon fontSize="small" />, label: "Dashboard", path: "/admin" },
  ].filter(Boolean);

  return (
    <>
      <Tooltip title={user?.email || "Account"}>
        <Chip
          avatar={
            <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: "primary.main" }}>
              {initials}
            </Avatar>
          }
          icon={<RoleIcon sx={{ fontSize: 16, ml: 0.5 }} />}
          label={user?.full_name?.split(" ")[0] || initials}
          onClick={(e) => setAnchor(e.currentTarget)}
          size="medium"
          sx={{
            fontWeight: 600,
            cursor: "pointer",
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.12) },
          }}
        />
      </Tooltip>
      <Menu 
        anchorEl={anchor} 
        open={!!anchor} 
        onClose={() => setAnchor(null)}
        PaperProps={{
          sx: { borderRadius: 2, mt: 1, minWidth: 220 },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap>
            {user?.full_name || user?.email}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            {user?.role}
            {vendor && ` · ${vendor.type}`}
          </Typography>
        </Box>
        <Divider />
        
        {menuItems.map((item) => (
          <MenuItem
            key={item.path}
            onClick={() => {
              setAnchor(null);
              navigate({ to: item.path });
            }}
            sx={{ borderRadius: 1, mx: 0.5, my: 0.5 }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </MenuItem>
        ))}
        
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onSignOut();
          }}
          sx={{ borderRadius: 1, mx: 0.5, color: "error.main" }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText primary="Sign out" />
        </MenuItem>
      </Menu>
    </>
  );
}

function useNavItems(user, vendor) {
  const { t } = useTranslation();
  return useMemo(() => {
    const bucket = roleBucket(user?.role);
    if (!user) {
      return [
        { to: "/", label: t("nav.home"), icon: null },
        { to: "/search", label: t("nav.cars", { defaultValue: "Cars" }), icon: <SearchIcon fontSize="small" /> },
      ];
    }
    if (bucket === "admin") {
      return [
        { to: "/admin", label: "Dashboard", icon: <DashboardIcon fontSize="small" /> },
        { to: "/admin", search: { tab: "users" }, label: "Users", icon: <PersonIcon fontSize="small" /> },
        { to: "/admin", search: { tab: "vendors" }, label: "Vendors", icon: <StoreIcon fontSize="small" /> },
      ];
    }
    if (bucket === "vendor") {
      const items = [
        { to: "/vendor", label: "Dashboard", icon: <DashboardIcon fontSize="small" /> },
        { to: "/vendor", search: { tab: "fleet" }, label: "My Fleet", icon: <DirectionsCarFilledIcon fontSize="small" /> },
        { to: "/vendor", search: { tab: "bookings" }, label: "Requests", icon: <BookmarkBorderIcon fontSize="small" /> },
      ];
      // Only add Team tab for COMPANY vendors, not for individual
      if (vendor?.type === "COMPANY") {
        items.push({ 
          to: "/vendor", 
          search: { tab: "staff" }, 
          label: "Team", 
          icon: <PersonIcon fontSize="small" /> 
        });
      }
      return items;
    }
    return [
      { to: "/", label: t("nav.home"), icon: null },
      { to: "/search", label: t("nav.cars", { defaultValue: "Cars" }), icon: <SearchIcon fontSize="small" /> },
      { to: "/bookings", label: t("nav.bookings"), icon: <BookmarkBorderIcon fontSize="small" /> },
      { to: "/profile", label: t("nav.profile", { defaultValue: "Profile" }), icon: <PersonIcon fontSize="small" /> },
    ];
  }, [user, vendor, t]);
}

export default function AppShell({ children }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const vendor = useAuthStore((s) => s.vendor);
  const logout = useAuthStore((s) => s.logout);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);
  
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const effectiveUser = mounted ? user : null;
  const effectiveVendor = mounted ? vendor : null;

  const navItems = useNavItems(effectiveUser, effectiveVendor);
  const bucket = roleBucket(effectiveUser?.role);
  const brandHref = bucket === "vendor" ? "/vendor" : bucket === "admin" ? "/admin" : "/";

  const handleSignOut = () => {
    logout({ redirect: false });
    navigate({ to: "/auth/login" });
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box sx={{ textAlign: "center", p: 2.5, height: "100%", display: "flex", flexDirection: "column" }}>
      <Box
        component={Link}
        to={brandHref}
        onClick={handleDrawerToggle}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
          textDecoration: "none",
          color: "inherit",
          fontWeight: 800,
          fontSize: 22,
          letterSpacing: "-0.02em",
          mb: 3,
          mx: "auto",
        }}
      >
        <Avatar
          sx={{ bgcolor: "primary.main", width: 36, height: 36, borderRadius: 1.5 }}
          variant="rounded"
        >
          <DirectionsCarFilledIcon sx={{ fontSize: 20 }} />
        </Avatar>
        {t("brand")}
      </Box>
      <Divider sx={{ mb: 2 }} />
      <List sx={{ flexGrow: 1 }}>
        {navItems.map((item, i) => {
          const active = pathname === item.to && !item.search;
          return (
            <ListItem key={`${item.to}-${item.label}-${i}`} disablePadding>
              <ListItemButton
                component={Link}
                to={item.to}
                search={item.search}
                onClick={handleDrawerToggle}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  py: 1,
                  fontWeight: active ? 700 : 500,
                  bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : "transparent",
                  color: active ? "primary.main" : "text.primary",
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.08) },
                }}
              >
                {item.icon && <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>}
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: { sx: { fontWeight: "inherit" } },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      {!effectiveUser && (
        <Box sx={{ mt: "auto", p: 1 }}>
          <Button
            component={Link}
            to="/auth/login"
            variant="contained"
            fullWidth
            onClick={handleDrawerToggle}
            sx={{ py: 1.2, fontWeight: 700, borderRadius: 1.5 }}
          >
            Sign In
          </Button>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <HideOnScroll>
        <AppBar 
          position="sticky" 
          elevation={0}
          sx={{
            bgcolor: scrolled 
              ? alpha(theme.palette.background.paper, 0.9)
              : theme.palette.background.paper,
            backdropFilter: scrolled ? "blur(12px)" : "none",
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            transition: "all 0.3s ease",
          }}
        >
          <Container maxWidth="xl">
            <Toolbar disableGutters sx={{ gap: 2, minHeight: 64 }}>
              {/* Mobile Menu Button */}
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ 
                  display: { md: "none" }, 
                  borderRadius: 1.5,
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.1) },
                }}
              >
                <MenuIcon />
              </IconButton>

              {/* Logo */}
              <Box
                component={Link}
                to={brandHref}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.2,
                  textDecoration: "none",
                  color: "inherit",
                  fontWeight: 800,
                  fontSize: 20,
                  letterSpacing: "-0.02em",
                  "&:hover": { opacity: 0.8 },
                }}
              >
                <Avatar
                  sx={{ 
                    bgcolor: "primary.main", 
                    width: 34, 
                    height: 34, 
                    borderRadius: 1.5,
                  }}
                  variant="rounded"
                >
                  <DirectionsCarFilledIcon sx={{ fontSize: 18 }} />
                </Avatar>
                <Typography variant="h6" fontWeight={800} sx={{ display: { xs: "none", sm: "block" } }}>
                  {t("brand")}
                </Typography>
              </Box>

              {/* Desktop Navigation */}
              <Stack
                direction="row"
                spacing={0.5}
                sx={{ ml: 2, display: { xs: "none", md: "flex" } }}
              >
                {navItems.map((item, i) => {
                  const active = pathname === item.to && !item.search;
                  return (
                    <Button
                      key={`${item.to}-${item.label}-${i}`}
                      component={Link}
                      to={item.to}
                      search={item.search}
                      startIcon={item.icon}
                      sx={{
                        fontWeight: active ? 700 : 500,
                        bgcolor: active ? alpha(theme.palette.primary.main, 0.08) : "transparent",
                        color: active ? "primary.main" : "text.primary",
                        borderRadius: 1.5,
                        px: 1.5,
                        textTransform: "none",
                        "&:hover": {
                          bgcolor: alpha(theme.palette.primary.main, 0.05),
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Stack>

              <Box sx={{ flex: 1 }} />

              {/* Right Side Icons */}
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LangMenu />
                <ThemeMenu />
                
                {effectiveUser ? (
                  <UserMenu user={effectiveUser} vendor={effectiveVendor} onSignOut={handleSignOut} />
                ) : (
                  <Button
                    component={Link}
                    to="/auth/login"
                    variant="contained"
                    sx={{
                      ml: 1,
                      borderRadius: 1.5,
                      textTransform: "none",
                      fontWeight: 600,
                      px: 2.5,
                    }}
                  >
                    Sign In
                  </Button>
                )}
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>
      </HideOnScroll>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { 
            boxSizing: "border-box", 
            width: 280,
            bgcolor: "background.paper",
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box component="main">
        {children}
      </Box>
    </Box>
  );
}