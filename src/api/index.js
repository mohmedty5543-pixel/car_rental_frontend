import api from "./client";

export { api, API_BASE_URL } from "./client";

const unwrap = (r) => (Array.isArray(r.data?.results) ? r.data.results : r.data);

const normalizeVehicle = (vehicle) => {
  if (!vehicle) return vehicle;
  const image =
    vehicle.images?.[0]?.image ||
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
  const vendorInfo =
    vehicle.vendor_info || (typeof vehicle.vendor === "object" ? vehicle.vendor : null);
  const vendor = {
    id: vendorInfo?.id || (typeof vehicle.vendor === "string" ? vehicle.vendor : null),
    name: vendorInfo?.name || "Unknown vendor",
    verified: vendorInfo?.is_verified ?? false,
    rating: vendorInfo?.rating ?? 4.8,
    trips: vendorInfo?.trips ?? 0,
  };

  return {
    ...vehicle,
    id: vehicle.id,
    name: `${vehicle.make || ""} ${vehicle.model || ""}`.trim() || "Unknown vehicle",
    type: vehicle.model || vehicle.make || "Car",
    pricePerDay: Number(vehicle.daily_rate ?? vehicle.pricePerDay ?? 0),
    location: vehicle.location || "Unknown",
    image,
    instantBook: vehicle.status === "ACTIVE",
    rating: vendor.rating,
    reviews: vehicle.reviews ?? 0,
    seats: vehicle.seats ?? 5,
    transmission: vehicle.transmission || "Automatic",
    fuel: vehicle.fuel || "Petrol",
    year: vehicle.year,
    vendor,
  };
};

const normalizeVehicles = (list) => (Array.isArray(list) ? list.map(normalizeVehicle) : list);

// ---------- AUTH ----------
// Token persistence lives in `useAuthStore` — the API layer is transport only.
export const AuthAPI = {
  register: (payload) => api.post("/auth/register/", payload).then((r) => r.data),
  login: ({ email, password }) => api.post("/auth/login/", { email, password }).then((r) => r.data),
  refresh: (refresh) => api.post("/auth/refresh/", { refresh }).then((r) => r.data),
  me: () => api.get("/auth/me/").then((r) => r.data),
  updateMe: (payload) => api.patch("/auth/me/", payload).then((r) => r.data),
  changePassword: (payload) => api.put("/auth/change-password/", payload).then((r) => r.data),
  deleteAccount: (payload) => api.post("/auth/delete-account/", payload).then((r) => r.data),
};

// ---------- VEHICLES ----------
export const VehiclesAPI = {
  list: async (params) => {
    if (params && params.page) {
      const r = await api.get("/vehicles/", { params });
      if (r.data && Array.isArray(r.data.results)) {
        return {
          count: r.data.count,
          next: r.data.next,
          previous: r.data.previous,
          results: normalizeVehicles(r.data.results),
        };
      } else if (Array.isArray(r.data)) {
        return {
          count: r.data.length,
          next: null,
          previous: null,
          results: normalizeVehicles(r.data),
        };
      } else {
        return {
          count: 0,
          next: null,
          previous: null,
          results: [],
        };
      }
    }

    let results = [];
    let nextUrl = "/vehicles/";
    let currentParams = params;

    while (nextUrl) {
      const r = await api.get(nextUrl, { params: currentParams });
      if (r.data && Array.isArray(r.data.results)) {
        results = [...results, ...r.data.results];
        const nextStr = r.data.next;
        if (nextStr && (nextStr.startsWith("http://") || nextStr.startsWith("https://"))) {
          try {
            const urlObj = new URL(nextStr);
            // We strip out the domain and use pathname + search so axios uses the configured baseURL
            nextUrl = urlObj.pathname + urlObj.search;
            // Remove /api prefix if baseURL already includes it, to avoid doubling it.
            // In client.js, baseURL is configured as API_BASE_URL (defaults to /api)
            const apiPrefix = "/api";
            if (nextUrl.startsWith(apiPrefix)) {
              nextUrl = nextUrl.slice(apiPrefix.length);
            }
          } catch {
            nextUrl = nextStr;
          }
        } else {
          nextUrl = nextStr;
        }
        currentParams = undefined;
      } else if (Array.isArray(r.data)) {
        results = [...results, ...r.data];
        nextUrl = null;
      } else {
        results = r.data;
        nextUrl = null;
        break;
      }
    }
    return normalizeVehicles(results);
  },
  get: (id) => api.get(`/vehicles/${id}/`).then((r) => normalizeVehicle(r.data)),
  create: (payload) => api.post("/vehicles/", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/vehicles/${id}/`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/vehicles/${id}/`).then((r) => r.data),
};

export const VehicleImagesAPI = {
  list: (params) => api.get("/vehicle-images/", { params }).then(unwrap),
  create: (payload) => api.post("/vehicle-images/", payload).then((r) => r.data),
  upload: (vehicleId, file) => {
    const fd = new FormData();
    fd.append("vehicle", vehicleId);
    fd.append("image", file);
    return api
      .post("/vehicle-images/", fd, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data);
  },
  remove: (id) => api.delete(`/vehicle-images/${id}/`).then((r) => r.data),
};

export const VehicleAvailabilityAPI = {
  list: (params) => api.get("/vehicle-availability/", { params }).then(unwrap),
  create: (payload) => api.post("/vehicle-availability/", payload).then((r) => r.data),
  remove: (id) => api.delete(`/vehicle-availability/${id}/`).then((r) => r.data),
};

export const FavoritesAPI = {
  list: () => api.get("/favorites/").then(unwrap),
  add: (vehicle) => api.post("/favorites/", { vehicle }).then((r) => r.data),
  remove: (id) => api.delete(`/favorites/${id}/`).then((r) => r.data),
};

// ---------- BOOKINGS ----------
export const BookingsAPI = {
  list: (params) => api.get("/bookings/", { params }).then(unwrap),
  get: (id) => api.get(`/bookings/${id}/`).then((r) => r.data),
  create: (payload) => api.post("/bookings/", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/bookings/${id}/`, payload).then((r) => r.data),
  cancel: (id) => api.post(`/bookings/${id}/cancel/`).then((r) => r.data),
  approve: (id) => api.post(`/bookings/${id}/approve/`).then((r) => r.data),
  reject: (id) => api.post(`/bookings/${id}/reject/`).then((r) => r.data),
  complete: (id) => api.post(`/bookings/${id}/complete/`).then((r) => r.data),
  assignDriver: (id, driverId) =>
    api.post(`/bookings/${id}/assign-driver/`, { driver_id: driverId }).then((r) => r.data),
};

// ---------- VENDORS ----------
export const VendorsAPI = {
  list: (params) => api.get("/vendors/", { params }).then(unwrap),
  get: (id) => api.get(`/vendors/${id}/`).then((r) => r.data),
  create: (payload) => api.post("/vendors/", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/vendors/${id}/`, payload).then((r) => r.data),
};

export const VendorMembersAPI = {
  list: (params) => api.get("/vendor-members/", { params }).then(unwrap),
  add: (payload) => api.post("/vendor-members/", payload).then((r) => r.data),
  remove: (id) => api.delete(`/vendor-members/${id}/`).then((r) => r.data),
};

// ---------- PAYMENTS / DELIVERIES / REVIEWS / DRIVERS ----------
export const PaymentsAPI = {
  list: (params) => api.get("/payments/", { params }).then(unwrap),
  create: (payload) => api.post("/payments/", payload).then((r) => r.data),
  markPaid: (id) => api.post(`/payments/${id}/mark_paid/`).then((r) => r.data),
  refund: (id) => api.post(`/payments/${id}/refund/`).then((r) => r.data),
};

export const DeliveriesAPI = {
  list: (params) => api.get("/deliveries/", { params }).then(unwrap),
  create: (payload) => api.post("/deliveries/", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/deliveries/${id}/`, payload).then((r) => r.data),
};

export const ReviewsAPI = {
  list: (params) => api.get("/reviews/", { params }).then(unwrap),
  create: (payload) => api.post("/reviews/", payload).then((r) => r.data),
};

export const DriversAPI = {
  list: (params) => api.get("/drivers/", { params }).then(unwrap),
  create: (payload) => api.post("/drivers/", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/drivers/${id}/`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/drivers/${id}/`).then((r) => r.data),
};

export const UsersAPI = {
  list: () => api.get("/users/").then(unwrap),
};

export const AdminAPI = {
  listUsers: (params) => api.get("/admin/users/", { params }).then((r) => r.data),
  listVendors: (params) => api.get("/admin/vendors/", { params }).then((r) => r.data),
  listBookings: (params) => api.get("/admin/bookings/", { params }).then((r) => r.data),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role/`, { role }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}/`).then((r) => r.data),
  verifyVendor: (id, is_verified) => api.put(`/admin/vendors/${id}/verify/`, { is_verified }).then((r) => r.data),
};

export const IS_MOCK = false;
