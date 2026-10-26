import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonClass, Card, EmptyState, Pill, SimLabel, statusTone } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { rewardStatus } from "@/services/learning";
import { actions } from "@/services/storage";

export const Route = createFileRoute("/student/modules/$moduleId/result")({ component: ResultPage });

function ResultPage() {
  const { moduleId } = Route.useParams();
  const { data, userId } = useStudent();
  const mod = data.modules.find((m) => m.id === moduleId);
  const attempt = [...data.attempts].reverse().find((a) => a.userId === userId && a.moduleId === moduleId);
  if (!attempt) return <EmptyState title="Belum ada hasil kuis" description="Kerjakan kuis terlebih dahulu." action={<Link to="/student/modules" className="text-primary underline">Ke daftar modul</Link>} />;

  const rStatus = rewardStatus(data, userId, moduleId);
  const amount = mod?.rewardAmount ?? 10;
  const claim = () => {
    const r = actions.claimReward(userId, moduleId);
    r.ok ? toast.success(`Berhasil klaim ${r.claim.amount} token (simulasi).`) : toast.error(r.error);
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card className="text-center">
        {attempt.passed ? <CheckCircle2 className="mx-auto h-14 w-14 text-success" /> : <XCircle className="mx-auto h-14 w-14 text-destructive" />}
        <p className="mt-2 text-sm text-muted-foreground">{mod?.title ?? "Modul"}</p>
        <p className="mt-2 font-display text-6xl font-bold">{attempt.score}</p>
        <Pill tone={attempt.passed ? "success" : "danger"} className="mt-3">{attempt.passed ? "Lulus" : "Belum Lulus"}</Pill>
        <p className="mt-4 text-sm text-muted-foreground">
          {attempt.correct} dari {attempt.total} jawaban benar · Nilai minimal {mod?.passingScore ?? 80}
        </p>
        <p className="mt-2 text-sm">
          {attempt.passed ? "Selamat! Anda memenuhi syarat reward dan memperoleh digital badge." : "Nilai belum mencapai batas kelulusan sehingga tidak mendapatkan reward. Pelajari kembali materi dan coba lagi."}
        </p>
      </Card>
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Reward Modul</h3>
          <Pill tone={statusTone(rStatus)}>{rStatus}</Pill>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {rStatus === "Claimed" ? `Reward ${amount} token sudah diklaim. Mengulang kuis tidak memberi reward tambahan.` : rStatus === "Eligible" ? `${amount} token siap diklaim.` : "Belum memenuhi syarat reward."}
        </p>
        {rStatus === "Eligible" && <Button className="mt-3" onClick={claim}>Klaim Reward</Button>}
        <SimLabel className="mt-3" />
      </Card>
      <div className="flex flex-wrap gap-2">
        <Link to="/student/dashboard" className={buttonClass("outline")}>Kembali ke Dashboard</Link>
        {!attempt.passed && <Link to="/student/modules/$moduleId/quiz" params={{ moduleId }} className={buttonClass("primary")}>Coba Lagi</Link>}
      </div>
    </div>
  );
}
