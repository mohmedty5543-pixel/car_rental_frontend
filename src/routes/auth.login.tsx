import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "../pages/AuthPage.jsx";

export const Route = createFileRoute("/auth/login")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? (s.redirect as string) : "",
  }),
  head: () => ({
    meta: [
      { title: "Sign in — yacinedrive" },
      { name: "description", content: "Sign in to your yacinedrive account." },
    ],
  }),
  component: () => <AuthPage initialTab={0} />,
});
