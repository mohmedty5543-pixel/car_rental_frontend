import { useState } from "react";
import {
  Container,
  Paper,
  Tabs,
  Tab,
  Stack,
  TextField,
  MenuItem,
  Button,
  Typography,
  Alert,
  Divider,
  Box,
  Avatar,
  IconButton,
  InputAdornment,
  LinearProgress,
  alpha,
  useTheme,
  Fade,
  Zoom,
  Chip,
} from "@mui/material";
import DirectionsCarFilledIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import Visibility from "@mui/icons-material/VisibilityRounded";
import VisibilityOff from "@mui/icons-material/VisibilityOffRounded";
import EmailIcon from "@mui/icons-material/EmailRounded";
import LockIcon from "@mui/icons-material/LockRounded";
import PersonIcon from "@mui/icons-material/PersonRounded";
import PhoneIcon from "@mui/icons-material/PhoneRounded";
import BusinessIcon from "@mui/icons-material/BusinessRounded";
import { motion } from "framer-motion";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { AuthAPI, VendorsAPI } from "../api";
import { useAuthStore, roleBucket } from "../store/useAuthStore";

const checkPasswordStrength = (pass) => {
  if (!pass) return { score: 0, label: "", color: "error" };
  let score = 0;
  if (pass.length >= 8) score += 1;
  if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score += 1;
  if (/\d/.test(pass)) score += 1;
  if (/[^a-zA-Z\d]/.test(pass)) score += 1;

  let label = "Weak";
  let color = "error";
  if (score === 3) {
    label = "Medium";
    color = "warning";
  } else if (score >= 4) {
    label = "Strong";
    color = "success";
  }

  return { score, label, color };
};

export default function AuthPage({ initialTab = 0 }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { redirect } = useSearch({ strict: false });
  const finalizeLogin = useAuthStore((s) => s.finalizeLogin);

  const [tab, setTab] = useState(initialTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("CUSTOMER");
  const [vendorName, setVendorName] = useState("");
  const [vendorType, setVendorType] = useState("INDIVIDUAL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const bounceTo = (user) => {
    const b = roleBucket(user?.role);
    if (b === "admin") {
      navigate({ to: "/admin" });
      return;
    }
    if (redirect && typeof redirect === "string") {
      try {
        const url = new URL(redirect, window.location.origin);
        if (url.origin === window.location.origin) {
          window.location.replace(url.pathname + url.search + url.hash);
          return;
        }
      } catch (e) {
        if (redirect.startsWith("/")) {
          window.location.replace(redirect);
          return;
        }
      }
    }
    navigate({ to: b === "vendor" ? "/vendor" : "/" });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const tokens = await AuthAPI.login({ email, password });
      const me = await finalizeLogin(tokens);
      bounceTo(me);
    } catch (err) {
      setError(err?.message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      await AuthAPI.register({ email, password, full_name: fullName, phone, role });
      const tokens = await AuthAPI.login({ email, password });
      const me = await finalizeLogin(tokens);

      if (role === "VENDOR_OWNER") {
        try {
          await VendorsAPI.create({
            name: vendorName || `${fullName || email}'s vendor`,
            type: vendorType,
          });
          await useAuthStore.getState().hydrate();
        } catch (ve) {
          setError("Account created but vendor profile failed: " + (ve?.message || "unknown error"));
          return;
        }
      }

      setInfo("Account created successfully!");
      bounceTo(me);
    } catch (err) {
      setError(err?.message || "Sign up failed.");
    } finally {
      setLoading(false);
    }
  };

  const strength = checkPasswordStrength(password);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
      }}
    >
      <Container maxWidth="sm" sx={{ py: { xs: 4, md: 6 } }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Stack alignItems="center" spacing={2} mb={4}>
            <Zoom in timeout={500}>
              <Box
                sx={{
                  width: 72,
                  height: 72,
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                }}
              >
                <DirectionsCarFilledIcon sx={{ fontSize: 38, color: "white" }} />
              </Box>
            </Zoom>
            <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: "-0.02em" }}>
              Welcome 
            </Typography>
            
          </Stack>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4.5 },
              borderRadius: 2.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            }}
          >
            <Tabs
              value={tab}
              onChange={(_, v) => {
                setTab(v);
                setError(null);
                setInfo(null);
                setPassword("");
                setShowPassword(false);
              }}
              variant="fullWidth"
              sx={{
                mb: 4,
                "& .MuiTab-root": {
                  fontWeight: 700,
                  fontSize: "1rem",
                  textTransform: "none",
                  py: 1.5,
                },
                "& .Mui-selected": {
                  color: theme.palette.secondary.main,
                },
                "& .MuiTabs-indicator": {
                  backgroundColor: theme.palette.secondary.main,
                  height: 3,
                },
              }}
            >
              <Tab label="Sign In" />
              <Tab label="Create Account" />
            </Tabs>

            {error && (
              <Fade in>
                <Alert severity="error" sx={{ mb: 3, borderRadius: 1.5 }}>
                  {error}
                </Alert>
              </Fade>
            )}
            {info && (
              <Fade in>
                <Alert severity="success" sx={{ mb: 3, borderRadius: 1.5 }}>
                  {info}
                </Alert>
              </Fade>
            )}

            <Box component="form" onSubmit={tab === 0 ? handleSignIn : handleSignUp}>
              <Stack spacing={3}>
                {/* Sign Up Fields */}
                {tab === 1 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                  >
                    <Stack spacing={2.5}>
                      <TextField
                        label="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        fullWidth
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                      <TextField
                        label="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        fullWidth
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PhoneIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                      <TextField
                        select
                        label="Account Type"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        required
                        fullWidth
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      >
                        <MenuItem value="CUSTOMER">Customer</MenuItem>
                        <MenuItem value="VENDOR_OWNER">Vendor Owner</MenuItem>
                        <MenuItem value="VENDOR_STAFF">Vendor Staff</MenuItem>
                      </TextField>
                      
                      {role === "VENDOR_OWNER" && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Stack spacing={2.5}>
                            <TextField
                              label="Business / Vendor Name"
                              value={vendorName}
                              onChange={(e) => setVendorName(e.target.value)}
                              required
                              fullWidth
                              helperText="This name will be shown to customers"
                              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                            />
                            <TextField
                              select
                              label="Vendor Type"
                              value={vendorType}
                              onChange={(e) => setVendorType(e.target.value)}
                              required
                              fullWidth
                              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                            >
                              <MenuItem value="INDIVIDUAL">Individual</MenuItem>
                              <MenuItem value="COMPANY">Company</MenuItem>
                            </TextField>
                          </Stack>
                        </motion.div>
                      )}
                    </Stack>
                  </motion.div>
                )}

                {/* Email Field */}
                <TextField
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  autoComplete="email"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                />

                {/* Password Field with Show/Hide - FIXED */}
                <Box>
                  <TextField
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    fullWidth
                    autoComplete={tab === 0 ? "current-password" : "new-password"}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={togglePasswordVisibility}
                            edge="end"
                            sx={{ borderRadius: 1 }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                  />
                  
                  {tab === 1 && password.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Box sx={{ mt: 1.5 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(strength.score / 4) * 100}
                          color={strength.color}
                          sx={{ height: 4, borderRadius: 2, mb: 1 }}
                        />
                        <Typography variant="caption" sx={{ color: `${strength.color}.main`, fontWeight: 600 }}>
                          Password Strength: {strength.label}
                        </Typography>
                      </Box>
                    </motion.div>
                  )}
                  
                  {tab === 1 && password.length === 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                      Use 8+ characters with letters, numbers & symbols
                    </Typography>
                  )}
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    fontWeight: 700,
                    borderRadius: 1.5,
                    textTransform: "none",
                    fontSize: "1rem",
                    background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: theme.shadows[4],
                    },
                  }}
                >
                  {loading ? "Please wait..." : tab === 0 ? "Sign In" : "Create Account"}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 4 }}>
              <Chip label="Secure Platform" size="small" variant="outlined" sx={{ borderRadius: 1 }} />
            </Divider>
            
            
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
}