import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BookOpen, CheckCircle2, Coins, Target } from "lucide-react";
import { buttonClass, Card, EmptyState, formatDate, Pill, Progress, StatCard } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { lessonProgress, moduleStatus, tokenBalance } from "@/services/learning";

export const Route = createFileRoute("/student/dashboard")({ component: StudentDashboard });

function StudentDashboard() {
  const { data, userId, user } = useStudent();
  const statuses = data.modules.map((m) => ({ m, status: moduleStatus(data, userId, m), prog: lessonProgress(data, userId, m) }));
  const done = statuses.filter((s) => s.status === "Selesai").length;
  const myAttempts = data.attempts.filter((a) => a.userId === userId);
  const avg = myAttempts.length ? Math.round(myAttempts.reduce((s, a) => s + a.score, 0) / myAttempts.length) : 0;
  const balance = tokenBalance(data, userId);
  const current = statuses.find((s) => s.status === "Sedang Dipelajari") ?? statuses.find((s) => s.status === "Belum Dimulai");
  const activities = data.activities.filter((a) => a.userId === userId).slice(0, 5);
  const badges = data.badges.filter((b) => b.userId === userId).slice(-3).reverse();
  const myClaims = data.claims.filter((c) => c.userId === userId);
  const overall = data.modules.length ? Math.round((done / data.modules.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Halo, {user?.name} 👋</h2>
        <p className="text-muted-foreground">Lanjutkan perjalanan belajar Anda hari ini.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Modul Tersedia" value={data.modules.length} icon={<BookOpen className="h-5 w-5" />} />
        <StatCard label="Modul Selesai" value={done} icon={<CheckCircle2 className="h-5 w-5" />} />
        <StatCard label="Rata-rata Nilai Kuis" value={avg} hint={`${myAttempts.length} percobaan`} icon={<Target className="h-5 w-5" />} />
        <StatCard label="Saldo Token" value={`${balance} LTE`} hint="Simulasi" icon={<Coins className="h-5 w-5" />} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Progres Belajar</h3>
            <span className="text-sm text-muted-foreground">{overall}%</span>
          </div>
          <Progress value={overall} className="mt-3" />
          {current ? (
            <div className="mt-6 rounded-lg border p-4">
              <p className="text-xs text-muted-foreground">Sedang dipelajari</p>
              <p className="mt-1 font-semibold">{current.m.title}</p>
              <Progress value={current.prog.percent} className="mt-3" />
              <p className="mt-1 text-xs text-muted-foreground">{current.prog.done}/{current.prog.total} bagian selesai</p>
              <Link to="/student/modules/$moduleId" params={{ moduleId: current.m.id }} className={buttonClass("primary", "mt-4")}>Lanjutkan Belajar</Link>
            </div>
          ) : (
            <p className="mt-6 text-sm text-success">Semua modul telah selesai. Hebat!</p>
          )}
        </Card>
        <Card>
          <h3 className="font-semibold">Ringkasan Reward</h3>
          <p className="mt-3 font-display text-3xl font-bold">{balance} <span className="text-base text-muted-foreground">token</span></p>
          <p className="text-sm text-muted-foreground">{myClaims.length} klaim · {statuses.filter((s) => s.status === "Selesai").length - myClaims.length} siap diklaim</p>
          <Link to="/student/rewards" className={buttonClass("outline", "mt-4 w-full")}>Lihat Reward</Link>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold">Aktivitas Terbaru</h3>
          {activities.length ? (
            <ul className="mt-3 divide-y">
              {activities.map((a) => (
                <li key={a.id} className="py-3 text-sm">
                  <p>{a.message}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(a.at)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3"><EmptyState title="Belum ada aktivitas" description="Mulai modul pertama untuk melihat aktivitas di sini." /></div>
          )}
        </Card>
        <Card>
          <h3 className="font-semibold">Badge Terbaru</h3>
          {badges.length ? (
            <ul className="mt-3 space-y-3">
              {badges.map((b) => (
                <li key={b.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Award className="h-8 w-8 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{b.code}</p>
                  </div>
                  <Pill tone="success">{b.status}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3"><EmptyState title="Belum ada badge" description="Lulus kuis untuk memperoleh badge pertama." /></div>
          )}
        </Card>
      </div>
    </div>
  );
}
