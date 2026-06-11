import { createFileRoute } from "@tanstack/react-router";
import HomePage from "../pages/HomePage.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "yacinedrive — Rent cars from trusted local vendors" },
      {
        name: "description",
        content:
          "Book cars from verified vendors in seconds. Compare prices, read reviews, and reserve instantly.",
      },
    ],
  }),
  component: HomePage,
});
