import axios from "axios";

/**
 * yacinedrive API client — Django REST Framework + SimpleJWT backend.
 *
 * Configure VITE_API_BASE_URL in .env (defaults to http://localhost:8000/api).
 * The previous "no env => mock adapter" branch was removed: we always talk to
 * the real backend in this build.
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

const TOKEN_KEY = "rf_token";
const REFRESH_KEY = "rf_refresh";

const getToken = () => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const getRefresh = () => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
};

// Attach the JWT access token on every request. FormData requests skip the
// JSON content-type so the browser can set the proper multipart boundary.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

// Single-flight refresh: many parallel 401s share one /auth/refresh/ call.
let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err?.config;
    const status = err?.response?.status;
    const url = String(original?.url || "");
    const isAuthUrl =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/register");

    if (status === 401 && original && !original._retry && !isAuthUrl) {
      const refresh = getRefresh();
      if (!refresh) {
        // No refresh token — hard logout + redirect.
        await forceLogout();
        return Promise.reject(normalize(err));
      }
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
        const { data } = await refreshing;
        refreshing = null;
        try {
          const { useAuthStore } = await import("../store/useAuthStore");
          useAuthStore.getState().setTokens({ access: data.access });
        } catch {
          if (typeof window !== "undefined") {
            window.localStorage.setItem(TOKEN_KEY, data.access);
          }
        }
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch (e) {
        refreshing = null;
        await forceLogout();
        return Promise.reject(normalize(err));
      }
    }

    return Promise.reject(normalize(err));
  },
);

async function forceLogout() {
  // Dynamic import avoids a circular dep at module init time.
  try {
    const { useAuthStore } = await import("../store/useAuthStore");
    useAuthStore.getState().logout({ redirect: true });
  } catch {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(REFRESH_KEY);
      window.location.replace("/auth/login");
    }
  }
}

function normalize(err) {
  const data = err?.response?.data;
  const message =
    data?.detail ||
    data?.message ||
    (data && typeof data === "object" ? Object.values(data).flat().join(" ") : null) ||
    err?.message ||
    "Network error";
  return Object.assign(new Error(message), {
    original: err,
    status: err?.response?.status,
    data,
  });
}

export default api;
