import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/account/AdminDashboard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin — SZNVAULT" },
      { name: "description", content: "Manage SZNVAULT member content and access." },
      { property: "og:title", content: "Admin — SZNVAULT" },
      { property: "og:description", content: "Manage SZNVAULT member content and access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminRoute,
});

function AdminRoute() {
  return (
    <div className="dashboard-theme min-h-screen bg-background text-foreground">
      <Navbar />
      <main><AdminDashboard /></main>
      <Footer />
    </div>
  );
}
