import seed from "./seed.json";
import { CARS as LEGACY_CARS, CAR_TYPES, findCar as legacyFindCar } from "./cars.js";

// Re-export legacy shape so existing pages keep working unchanged.
export { CAR_TYPES };
export const CARS = LEGACY_CARS;
export const findCar = legacyFindCar;

// Full normalized dataset (matches the entity model: User, Vendor, VendorMember,
// Vehicle, Booking, Payment, Review, Driver, Availability).
export const DB = seed;

export const users = seed.users;
export const vendors = seed.vendors;
export const vendorMembers = seed.vendor_members;
export const drivers = seed.drivers;
export const vehicles = seed.vehicles;
export const bookings = seed.bookings;
export const payments = seed.payments;
export const reviews = seed.reviews;
export const availability = seed.availability;

const by = (list, key) => (val) => list.find((row) => row[key] === val);

export const getUser = by(users, "id");
export const getVendor = by(vendors, "id");
export const getVehicle = by(vehicles, "id");
export const getBooking = by(bookings, "id");
export const getDriver = by(drivers, "id");

export const vehiclesByVendor = (vendorId) => vehicles.filter((v) => v.vendor_id === vendorId);

export const bookingsByUser = (userId) => bookings.filter((b) => b.user_id === userId);

export const bookingsByVendor = (vendorId) => bookings.filter((b) => b.vendor_id === vendorId);

export const reviewsForVendor = (vendorId) => reviews.filter((r) => r.vendor_id === vendorId);

export const paymentForBooking = (bookingId) => payments.find((p) => p.booking_id === bookingId);

export const enrichedBookings = bookings.map((b) => ({
  ...b,
  vehicle: getVehicle(b.vehicle_id),
  vendor: getVendor(b.vendor_id),
  customer: getUser(b.user_id),
  payment: paymentForBooking(b.id),
}));

export const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

export const VEHICLE_STATUSES = ["AVAILABLE", "BOOKED", "MAINTENANCE", "INACTIVE"];
