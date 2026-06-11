import { createFileRoute } from "@tanstack/react-router";
import VendorDashboardPage from "../pages/VendorDashboardPage.jsx";
import { requireRole } from "./_authenticated";

export const Route = createFileRoute("/_authenticated/vendor")({
  beforeLoad: ({ location }) => requireRole(["vendor"], location),
  validateSearch: (s: Record<string, unknown>) => ({
    tab: (s.tab as string) || "",
  }),
  head: () => ({
    meta: [{ title: "Vendor dashboard — yacinedrive" }],
  }),
  component: VendorDashboardPage,
});
