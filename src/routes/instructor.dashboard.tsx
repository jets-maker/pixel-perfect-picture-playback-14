import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, ListChecks, Users } from "lucide-react";
import { Card, StatCard } from "@/components/ui-kit";
import { useAppData } from "@/services/storage";

export const Route = createFileRoute("/instructor/dashboard")({
  component: InstructorDashboard,
});

function InstructorDashboard() {
  const data = useAppData();
  const learners = data.users.filter((user) => user.role === "student");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard Pengajar</h2>
        <p className="text-muted-foreground">Ringkasan aktivitas pembelajaran dalam data demo.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Mahasiswa" value={learners.length} icon={<Users className="h-5 w-5" />} />
        <StatCard label="Modul Tersedia" value={data.modules.length} icon={<BookOpen className="h-5 w-5" />} />
        <StatCard label="Percobaan Kuis" value={data.attempts.length} icon={<ListChecks className="h-5 w-5" />} />
      </div>
      <Card>
        <h3 className="font-semibold">Aktivitas Mahasiswa</h3>
        {data.attempts.length ? (
          <ul className="mt-3 divide-y">
            {data.attempts.slice(-5).reverse().map((attempt) => {
              const student = learners.find((user) => user.id === attempt.userId);
              const module = data.modules.find((item) => item.id === attempt.moduleId);
              return (
                <li key={attempt.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <span>{student?.name ?? "Mahasiswa demo"} · {module?.title ?? "Modul"}</span>
                  <span className="text-muted-foreground">Nilai {attempt.score} · {attempt.passed ? "Lulus" : "Belum lulus"}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Belum ada percobaan kuis.</p>
        )}
      </Card>
    </div>
  );
}
