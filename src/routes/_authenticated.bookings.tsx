import { createFileRoute } from "@tanstack/react-router";
import MyBookingsPage from "../pages/MyBookingsPage.jsx";
import { requireRole } from "./_authenticated";

export const Route = createFileRoute("/_authenticated/bookings")({
  beforeLoad: ({ location }) => requireRole(["customer"], location),
  head: () => ({
    meta: [
      { title: "My bookings — yacinedrive" },
      { name: "description", content: "View and manage your car rental bookings." },
    ],
  }),
  component: MyBookingsPage,
});
