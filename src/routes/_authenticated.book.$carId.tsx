import { createFileRoute } from "@tanstack/react-router";
import BookingPage from "../pages/BookingPage.jsx";
import { requireRole } from "./_authenticated";

export const Route = createFileRoute("/_authenticated/book/$carId")({
  beforeLoad: ({ location }) => requireRole(["customer"], location),
  component: BookingPage,
});
