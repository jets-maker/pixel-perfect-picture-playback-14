import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/layouts/dashboard-layout";

export const Route = createFileRoute("/student")({
  head: () => ({ meta: [{ title: "Area Mahasiswa — LearnToEarn" }, { name: "description", content: "Dashboard mahasiswa LearnToEarn." }, { property: "og:title", content: "Area Mahasiswa — LearnToEarn" }, { property: "og:description", content: "Dashboard mahasiswa LearnToEarn." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <DashboardLayout role="student" />,
});
