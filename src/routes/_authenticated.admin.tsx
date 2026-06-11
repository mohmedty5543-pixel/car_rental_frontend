import { createFileRoute } from "@tanstack/react-router";
import AdminPage from "../pages/AdminPage.jsx";
import { requireRole } from "./_authenticated";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ location }) => requireRole(["admin"], location),
  validateSearch: (s: Record<string, unknown>) => ({
    tab: (s.tab as string) || "",
  }),
  head: () => ({
    meta: [{ title: "Admin — yacinedrive" }],
  }),
  component: AdminPage,
});

