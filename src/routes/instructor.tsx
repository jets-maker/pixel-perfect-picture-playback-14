import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/layouts/dashboard-layout";

export const Route = createFileRoute("/instructor")({
  head: () => ({ meta: [{ title: "Area Pengajar — LearnToEarn" }, { name: "description", content: "Dashboard pengajar LearnToEarn." }, { property: "og:title", content: "Area Pengajar — LearnToEarn" }, { property: "og:description", content: "Dashboard pengajar LearnToEarn." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <DashboardLayout role="instructor" />,
});
