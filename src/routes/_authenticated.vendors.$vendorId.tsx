import { createFileRoute } from "@tanstack/react-router";
import VendorProfilePage from "../pages/VendorProfilePage.jsx";

export const Route = createFileRoute("/_authenticated/vendors/$vendorId")({
  head: () => ({
    meta: [
      { title: "Vendor profile — yacinedrive" },
      { name: "description", content: "View this vendor's details and active fleet." },
    ],
  }),
  component: VendorProfilePage,
});
