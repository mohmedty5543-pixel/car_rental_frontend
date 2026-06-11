import { createFileRoute } from "@tanstack/react-router";
import CarDetailsPage from "../pages/CarDetailsPage.jsx";

export const Route = createFileRoute("/cars/$carId")({
  head: () => ({
    meta: [
      { title: "Car details — yacinedrive" },
      { name: "description", content: "Specs, vendor info, and booking for this car." },
    ],
  }),
  component: CarDetailsPage,
});
