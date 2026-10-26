import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Circle, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, EmptyState, Pill, Progress, statusTone } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { lessonProgress, moduleStatus } from "@/services/learning";
import { actions } from "@/services/storage";

export const Route = createFileRoute("/student/modules/$moduleId/")({ component: ModuleDetail });

function ModuleDetail() {
  const { moduleId } = Route.useParams();
  const { data, userId } = useStudent();
  const navigate = useNavigate();
  const mod = data.modules.find((m) => m.id === moduleId);
  if (!mod) return <EmptyState title="Modul tidak ditemukan" description="Modul mungkin telah dihapus pengajar." action={<Link to="/student/modules" className="text-primary underline">Kembali ke daftar modul</Link>} />;

  const prog = lessonProgress(data, userId, mod);
  const status = moduleStatus(data, userId, mod);
  const done = data.progress.find((p) => p.userId === userId && p.moduleId === mod.id)?.completedLessonIds ?? [];
  const allDone = prog.done === prog.total;
  const hasQuestions = mod.quiz.questions.length > 0;

  return (
    <div className="space-y-6">
      <Link to="/student/modules" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Daftar modul</Link>
      <Card>
        <div className="flex flex-wrap gap-2">
          <Pill tone="info">{mod.category}</Pill>
          <Pill>{mod.difficulty}</Pill>
          <Pill tone={statusTone(status)}>{status}</Pill>
        </div>
        <h2 className="mt-3 text-2xl font-bold">{mod.title}</h2>
        <p className="mt-1 text-muted-foreground">{mod.description}</p>
        <p className="mt-3 flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-4 w-4" /> Estimasi {mod.durationMinutes} menit · Nilai lulus {mod.passingScore} · Reward {mod.rewardAmount} token</p>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-sm"><span>Progres membaca</span><span>{prog.done}/{prog.total}</span></div>
          <Progress value={prog.percent} />
        </div>
      </Card>
      <div className="space-y-4">
        {mod.lessons.map((l, i) => {
          const isDone = done.includes(l.id);
          return (
            <Card key={l.id}>
              <div className="flex items-start gap-3">
                {isDone ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />}
                <div className="flex-1">
                  <h3 className="font-semibold">Bagian {i + 1}: {l.title}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{l.content}</p>
                  {!isDone && (
                    <Button size="sm" variant="outline" className="mt-4" onClick={() => { actions.completeLesson(userId, mod.id, l.id); toast.success(`"${l.title}" ditandai selesai.`); }}>
                      Tandai Selesai
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {!hasQuestions ? "Kuis untuk modul ini belum tersedia." : allDone ? "Materi selesai. Anda siap mengerjakan kuis." : "Selesaikan semua bagian materi untuk membuka kuis."}
        </p>
        <Button disabled={!allDone || !hasQuestions} onClick={() => navigate({ to: "/student/modules/$moduleId/quiz", params: { moduleId: mod.id } })}>Mulai Kuis</Button>
      </Card>
    </div>
  );
}
