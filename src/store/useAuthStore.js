import { create } from "zustand";

/**
 * JWT auth store (Django SimpleJWT backend).
 *
 * - Access + refresh tokens persisted in localStorage (keys: rf_token, rf_refresh).
 * - User profile (id, email, full_name, phone, role) cached in localStorage
 *   so role gating works synchronously on first render / route beforeLoad.
 * - On app boot, call `hydrate()` to refresh /auth/me/ in the background.
 */

const TOKEN_KEY = "rf_token";
const REFRESH_KEY = "rf_refresh";
const USER_KEY = "rf_user";
const VENDOR_KEY = "rf_vendor_ctx";

const safeGet = (k) => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null;
  }
};
const safeSet = (k, v) => {
  if (typeof window === "undefined") return;
  try {
    if (v == null) window.localStorage.removeItem(k);
    else window.localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};
const readJSON = (k) => {
  const raw = safeGet(k);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/**
 * Normalize backend role (CUSTOMER | VENDOR_OWNER | VENDOR_STAFF | ADMIN)
 * into a UI bucket: customer | vendor | admin.
 */
export function roleBucket(role) {
  if (role === "ADMIN") return "admin";
  if (role === "VENDOR_OWNER" || role === "VENDOR_STAFF") return "vendor";
  return "customer";
}

/**
 * Resolve the vendor associated with the user (as owner or staff member).
 */
async function resolveVendorContext(me) {
  if (!me || (me.role !== "VENDOR_OWNER" && me.role !== "VENDOR_STAFF")) {
    return null;
  }
  try {
    const { VendorsAPI, VendorMembersAPI } = await import("../api");
    // 1. Try owner lookup first
    const list = await VendorsAPI.list({ owner_user: me.id });
    const all = Array.isArray(list) ? list : list?.results ?? [];
    if (all[0]) {
      return { id: all[0].id, type: all[0].type, name: all[0].name };
    }

    // 2. If staff, try member lookup
    if (me.role === "VENDOR_STAFF") {
      const members = await VendorMembersAPI.list({ user: me.id });
      const memberList = Array.isArray(members) ? members : members?.results ?? [];
      if (memberList[0]?.vendor) {
        const v = await VendorsAPI.get(memberList[0].vendor);
        if (v) {
          return { id: v.id, type: v.type, name: v.name };
        }
      }
    }
  } catch (err) {
    console.error("resolveVendorContext error:", err);
  }
  return null;
}

export const useAuthStore = create((set, get) => ({
  // Hydrated synchronously from localStorage.
  accessToken: safeGet(TOKEN_KEY),
  refreshToken: safeGet(REFRESH_KEY),
  user: readJSON(USER_KEY),
  vendor: readJSON(VENDOR_KEY), // { id, type: 'INDIVIDUAL'|'COMPANY', name } | null
  status: safeGet(TOKEN_KEY) ? "hydrating" : "anonymous", // hydrating | authenticated | anonymous

  isAuthenticated: () => !!get().accessToken,
  role: () => get().user?.role ?? null,
  bucket: () => roleBucket(get().user?.role),

  setTokens: ({ access, refresh }) => {
    safeSet(TOKEN_KEY, access ?? null);
    if (refresh !== undefined) safeSet(REFRESH_KEY, refresh ?? null);
    set({ accessToken: access ?? null, refreshToken: refresh ?? get().refreshToken });
  },

  setUser: (user) => {
    safeSet(USER_KEY, user ? JSON.stringify(user) : null);
    set({ user, status: user ? "authenticated" : get().status });
  },

  setVendor: (vendor) => {
    safeSet(VENDOR_KEY, vendor ? JSON.stringify(vendor) : null);
    set({ vendor });
  },

  /**
   * Called by AuthPage after a successful login. Persists tokens, fetches
   * /auth/me/, fetches /vendors/ for vendor roles (to know type).
   */
  finalizeLogin: async ({ access, refresh }) => {
    get().setTokens({ access, refresh });
    set({ status: "hydrating" });
    const { AuthAPI } = await import("../api");
    const me = await AuthAPI.me();
    get().setUser(me);
    const vendorCtx = await resolveVendorContext(me);
    get().setVendor(vendorCtx);
    return me;
  },

  /**
   * Re-fetch /auth/me/ on app mount if we have a token. Safe no-op otherwise.
   */
  hydrate: async () => {
    if (!get().accessToken) {
      set({ status: "anonymous" });
      return;
    }
    try {
      const { AuthAPI } = await import("../api");
      const me = await AuthAPI.me();
      get().setUser(me);
      const vendorCtx = await resolveVendorContext(me);
      get().setVendor(vendorCtx);
    } catch {
      // Token invalid (refresh interceptor will have already cleared on 401).
      get().logout({ redirect: false });
    }
  },

  /**
   * Clear all auth state. Called manually or by the axios interceptor when
   * the refresh token is rejected.
   */
  logout: ({ redirect = true } = {}) => {
    safeSet(TOKEN_KEY, null);
    safeSet(REFRESH_KEY, null);
    safeSet(USER_KEY, null);
    safeSet(VENDOR_KEY, null);
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      vendor: null,
      status: "anonymous",
    });
    if (redirect && typeof window !== "undefined") {
      const here = window.location.pathname + window.location.search;
      const target = `/auth/login?redirect=${encodeURIComponent(here)}`;
      if (window.location.pathname !== "/auth/login") {
        window.location.replace(target);
      }
    }
  },
}));
