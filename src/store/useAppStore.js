import { create } from "zustand";

const read = (k, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(k) ?? fallback;
  } catch {
    return fallback;
  }
};
const readJSON = (k, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  } catch {
    /* ignore */
  }
};

export const useAppStore = create((set, get) => ({
  themeMode: read("themeMode", "system"),
  language: read("language", "en"),
  role: read("role", "customer"), // 'customer' | 'vendor' | 'admin'
  user: readJSON("user", { name: "Guest", email: "guest@yacinedrive.app" }),
  bookings: readJSON("bookings", []),
  reviews: readJSON("reviews", []),
  authUser: readJSON("authUser", null),

  setThemeMode: (mode) => {
    write("themeMode", mode);
    set({ themeMode: mode });
  },
  setLanguage: (lang) => {
    write("language", lang);
    set({ language: lang });
  },
  setRole: (role) => {
    write("role", role);
    set({ role });
  },
  addBooking: (booking) => {
    const list = [
      { id: `bk_${Date.now()}`, status: "PENDING", createdAt: Date.now(), ...booking },
      ...get().bookings,
    ];
    write("bookings", list);
    set({ bookings: list });
  },
  updateBookingStatus: (id, status) => {
    const list = get().bookings.map((b) => (b.id === id ? { ...b, status } : b));
    write("bookings", list);
    set({ bookings: list });
  },
  addReview: (review) => {
    const list = [
      { id: `rv_${Date.now()}`, created_at: new Date().toISOString(), ...review },
      ...get().reviews,
    ];
    write("reviews", list);
    set({ reviews: list });
  },
  setAuthUser: (u) => {
    write("authUser", u);
    set({ authUser: u });
  },
}));
