import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAuthStore, roleBucket } from "../store/useAuthStore";

/**
 * Pathless layout that gates every child route. JWT auth lives in
 * localStorage, so this layout is `ssr: false` — the server has no
 * session and a server-side check would either loop or 401.
 *
 * Children pass an optional `allow: ['customer'|'vendor'|'admin']`
 * in `Route.useRouteContext().requireRole` — we expose a helper
 * `requireRole` that any sub-route can call from its own beforeLoad.
 */
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: ({ location }) => {
    const { accessToken } = useAuthStore.getState();
    if (!accessToken) {
      throw redirect({
        to: "/auth/login",
        search: { redirect: location.href },
      });
    }
  },
  component: () => <Outlet />,
});

/**
 * Helper for child route beforeLoad hooks to enforce a role bucket.
 * Throws a redirect if the current user can't reach the route.
 */
export function requireRole(allowed: string[], location: { href: string }) {
  const { user, accessToken } = useAuthStore.getState();
  if (!accessToken) {
    throw redirect({ to: "/auth/login", search: { redirect: location.href } });
  }
  const bucket = roleBucket(user?.role);
  if (!allowed.includes(bucket)) {
    // Send each role to its own home.
    const fallback = bucket === "admin" ? "/admin" : bucket === "vendor" ? "/vendor" : "/";
    throw redirect({ to: fallback });
  }
}
