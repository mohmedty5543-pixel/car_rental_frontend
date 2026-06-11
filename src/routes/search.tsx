import { createFileRoute } from "@tanstack/react-router";
import SearchPage from "../pages/SearchPage.jsx";

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    location: (s.location as string) || "",
    pickup: (s.pickup as string) || "",
    return: (s.return as string) || "",
    search: (s.search as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Browse cars — yacinedrive" },
      { name: "description", content: "Filter and compare cars from local vendors." },
    ],
  }),
  component: SearchPage,
});
