import { createFileRoute, redirect } from "@tanstack/react-router";

// Backward-compat: `/auth` used to be the login page. Redirect to /auth/login.
export const Route = createFileRoute("/auth/")({
  beforeLoad: () => {
    throw redirect({ to: "/auth/login" });
  },
});
