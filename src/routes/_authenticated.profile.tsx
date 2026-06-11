import { createFileRoute } from "@tanstack/react-router";
import ProfilePage from "../pages/ProfilePage.jsx";
import { requireRole } from "./_authenticated";

export const Route = createFileRoute("/_authenticated/profile")({
  beforeLoad: ({ location }) => requireRole(["customer", "vendor", "admin"], location),
  head: () => ({
    meta: [{ title: "My profile — yacinedrive" }],
  }),
  component: ProfilePage,
});
