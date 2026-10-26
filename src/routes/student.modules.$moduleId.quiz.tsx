import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, ConfirmDialog, EmptyState, Progress } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { lessonProgress } from "@/services/learning";
import { actions } from "@/services/storage";
import type { Question } from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/modules/$moduleId/quiz")({ component: QuizPage });

// PROTOTYPE: grading runs in the browser. Production grading must run on a backend
// so the answer key (question bank) is never shipped to the client.
function QuizPage() {
  const { moduleId } = Route.useParams();
  const { data, userId } = useStudent();
  const navigate = useNavigate();
  const mod = data.modules.find((m) => m.id === moduleId);
  // Snapshot questions at start so instructor edits don't break an in-progress attempt.
  const [questions] = useState<Question[]>(() => mod?.quiz.questions ?? []);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [idx, setIdx] = useState(0);
  const [confirm, setConfirm] = useState(false);

  if (!mod || questions.length === 0) return <EmptyState title="Kuis tidak tersedia" description="Modul atau pertanyaan belum tersedia." action={<Link to="/student/modules" className="text-primary underline">Kembali</Link>} />;
  if (lessonProgress(data, userId, mod).percent < 100)
    return <EmptyState title="Materi belum selesai" description="Tandai semua bagian materi selesai sebelum memulai kuis." action={<Link to="/student/modules/$moduleId" params={{ moduleId }} className="text-primary underline">Buka materi</Link>} />;

  const q = questions[idx]!;
  const answered = answers.filter((a) => a !== null).length;

  const submit = () => {
    if (answers.some((a) => a === null)) { toast.error("Masih ada pertanyaan yang belum dijawab."); return; }
    actions.submitQuiz(userId, mod.id, questions, answers as number[]);
    navigate({ to: "/student/modules/$moduleId/result", params: { moduleId: mod.id } });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">Kuis · {mod.title}</p>
        <div className="mt-2 flex justify-between text-sm"><span>Pertanyaan {idx + 1} dari {questions.length}</span><span>{answered} terjawab</span></div>
        <Progress value={(answered / questions.length) * 100} className="mt-2" />
      </div>
      <Card>
        <h2 className="text-lg font-semibold">{q.text}</h2>
        <div className="mt-4 space-y-2" role="radiogroup">
          {q.options.map((o, i) => (
            <button
              key={i}
              role="radio"
              aria-checked={answers[idx] === i}
              onClick={() => setAnswers(answers.map((a, j) => (j === idx ? i : a)))}
              className={cn("flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors", answers[idx] === i ? "border-primary bg-primary/10" : "hover:bg-muted")}
            >
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", answers[idx] === i && "border-primary bg-primary text-primary-foreground")}>{String.fromCharCode(65 + i)}</span>
              {o}
            </button>
          ))}
        </div>
      </Card>
      <div className="flex flex-wrap gap-2">
        {questions.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} aria-label={`Pertanyaan ${i + 1}`} className={cn("h-9 w-9 rounded-lg border text-sm", i === idx ? "border-primary bg-primary text-primary-foreground" : answers[i] !== null ? "bg-accent" : "bg-card")}>{i + 1}</button>
        ))}
      </div>
      <div className="flex justify-between gap-2">
        <Button variant="outline" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Sebelumnya</Button>
        {idx < questions.length - 1 ? (
          <Button onClick={() => setIdx(idx + 1)}>Selanjutnya</Button>
        ) : (
          <Button variant="success" onClick={() => (answers.some((a) => a === null) ? toast.error("Jawab semua pertanyaan sebelum mengirim.") : setConfirm(true))}>Kirim Jawaban</Button>
        )}
      </div>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Akhiri kuis?" description="Jawaban akan dikirim dan dinilai. Anda tidak dapat mengubahnya setelah ini." confirmLabel="Kirim" onConfirm={submit} />
    </div>
  );
}
