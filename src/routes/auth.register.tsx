import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "../pages/AuthPage.jsx";

export const Route = createFileRoute("/auth/register")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? (s.redirect as string) : "",
  }),
  head: () => ({
    meta: [
      { title: "Create account — yacinedrive" },
      { name: "description", content: "Create a yacinedrive account." },
    ],
  }),
  component: () => <AuthPage initialTab={1} />,
});
