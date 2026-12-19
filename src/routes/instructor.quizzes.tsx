import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, ConfirmDialog, EmptyState, Input, Modal, Select } from "@/components/ui-kit";
import { actions, useAppData } from "@/services/storage";
import { validateQuestion } from "@/services/learning";
import type { LearningModule, Question } from "@/types";

export const Route = createFileRoute("/instructor/quizzes")({ component: InstructorQuizzesPage });

function InstructorQuizzesPage() {
  const data = useAppData();
  const [module, setModule] = useState<LearningModule | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [passingScore, setPassingScore] = useState(80);
  const [editorOpen, setEditorOpen] = useState(false);
  const [addQuizOpen, setAddQuizOpen] = useState(false);
  const [newQuizModuleId, setNewQuizModuleId] = useState("");
  const [deleting, setDeleting] = useState<LearningModule | null>(null);
  const [questionError, setQuestionError] = useState("");

  const emptyModules = data.modules.filter((item) => item.quiz.questions.length === 0);

  function editQuiz(target: LearningModule) {
    setModule(target);
    setQuestions(
      target.quiz.questions.map((question) => ({
        ...question,
        options: [...question.options] as Question["options"],
      })),
    );
    setPassingScore(target.passingScore);
    setQuestionError("");
    setEditorOpen(true);
  }

  function addQuiz() {
    const target = data.modules.find((item) => item.id === newQuizModuleId);
    if (!target) return;
    setAddQuizOpen(false);
    editQuiz(target);
  }

  function addQuestion() {
    setQuestions((current) => [
      ...current,
      { id: `q-${Date.now()}`, text: "", options: ["", "", "", ""], correctIndex: 0 },
    ]);
  }

  function updateQuestion(index: number, changes: Partial<Question>) {
    setQuestions((current) =>
      current.map((question, i) => (i === index ? { ...question, ...changes } : question)),
    );
  }

  function updateOption(index: number, optionIndex: number, value: string) {
    setQuestions((current) =>
      current.map((question, i) =>
        i === index
          ? {
              ...question,
              options: question.options.map((option, j) =>
                j === optionIndex ? value : option,
              ) as Question["options"],
            }
          : question,
      ),
    );
  }

  function saveQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!module) return;
    const issueIndex = questions.findIndex(
      (question) =>
        validateQuestion(question.text, question.options, question.correctIndex).length > 0,
    );
    if (issueIndex >= 0) {
      setQuestionError(
        `Lengkapi pertanyaan ${issueIndex + 1}, semua empat pilihan, dan jawaban benarnya.`,
      );
      return;
    }
    actions.setQuestions(module.id, questions, Number(passingScore));
    toast.success("Kuis dan soal berhasil disimpan.");
    setEditorOpen(false);
    setModule(null);
  }

  function clearQuiz() {
    if (!deleting) return;
    actions.setQuestions(deleting.id, []);
    toast.success("Soal kuis dihapus. Modul tetap tersedia.");
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold">Kelola Kuis</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur soal, pilihan jawaban, dan nilai kelulusan untuk setiap modul.
          </p>
        </div>
        <Button
          onClick={() => {
            setNewQuizModuleId(emptyModules[0]?.id ?? "");
            setAddQuizOpen(true);
          }}
          disabled={data.modules.length === 0}
        >
          <Plus className="h-4 w-4" />
          Tambah Kuis
        </Button>
      </div>
      {data.modules.length === 0 ? (
        <EmptyState
          title="Belum ada modul"
          description="Tambahkan modul terlebih dahulu agar dapat membuat kuis."
        />
      ) : (
        <div className="space-y-3">
          {data.modules.map((item) => (
            <Card
              key={item.id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ClipboardList className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.code} · {item.quiz.questions.length} soal · Nilai lulus{" "}
                    {item.passingScore}%
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.quiz.questions.length ? "Kuis aktif" : "Belum ada soal kuis"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => editQuiz(item)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Kelola Soal
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Hapus kuis ${item.title}`}
                  disabled={item.quiz.questions.length === 0}
                  onClick={() => setDeleting(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={addQuizOpen}
        onOpenChange={setAddQuizOpen}
        title="Tambah kuis"
        description="Kuis tersimpan di dalam modul. Pilih modul yang belum memiliki soal."
      >
        {emptyModules.length ? (
          <div className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              Modul
              <Select
                value={newQuizModuleId}
                onChange={(event) => setNewQuizModuleId(event.target.value)}
              >
                {emptyModules.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </Select>
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddQuizOpen(false)}>
                Batal
              </Button>
              <Button onClick={addQuiz}>Lanjutkan ke Soal</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <EmptyState
              title="Semua modul sudah memiliki kuis"
              description="Kuis mengikuti struktur satu kuis per modul. Gunakan Kelola Soal untuk mengedit kuis yang tersedia."
            />
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setAddQuizOpen(false)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) setModule(null);
        }}
        title={module ? `Kuis · ${module.title}` : "Kelola kuis"}
        description="Tambahkan soal dan pilih satu jawaban benar untuk setiap soal."
        wide
      >
        {module && (
          <form onSubmit={saveQuiz} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <label className="w-44 space-y-1.5 text-sm">
                Nilai lulus (%)
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={passingScore}
                  onChange={(event) => setPassingScore(Number(event.target.value))}
                  required
                />
              </label>
              <Button type="button" variant="outline" onClick={addQuestion}>
                <Plus className="h-4 w-4" />
                Tambah Soal
              </Button>
            </div>
            {questions.length === 0 && (
              <EmptyState
                title="Kuis belum memiliki soal"
                description="Tambahkan soal agar mahasiswa dapat mengerjakan kuis ini."
              />
            )}
            <div className="max-h-[52vh] space-y-4 overflow-y-auto pr-1">
              {questions.map((question, index) => (
                <div key={question.id} className="space-y-3 rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold">Soal {index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Hapus soal ${index + 1}`}
                      onClick={() =>
                        setQuestions((current) => current.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <Input
                    aria-label={`Teks soal ${index + 1}`}
                    placeholder="Tulis pertanyaan"
                    value={question.text}
                    onChange={(event) => updateQuestion(index, { text: event.target.value })}
                    required
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${module.id}-${question.id}`}
                          aria-label={`Pilihan ${optionIndex + 1} adalah jawaban benar`}
                          checked={question.correctIndex === optionIndex}
                          onChange={() => updateQuestion(index, { correctIndex: optionIndex })}
                        />
                        <Input
                          aria-label={`Pilihan ${optionIndex + 1}`}
                          placeholder={`Pilihan ${optionIndex + 1}`}
                          value={option}
                          onChange={(event) => updateOption(index, optionIndex, event.target.value)}
                          required
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {questionError && (
              <p className="text-sm text-destructive" role="alert">
                {questionError}
              </p>
            )}
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditorOpen(false);
                  setModule(null);
                }}
              >
                Batal
              </Button>
              <Button type="submit">Simpan Kuis</Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus semua soal kuis?"
        description={`Semua soal kuis “${deleting?.title ?? "Modul"}” akan dihapus. Modul dan riwayat percobaan mahasiswa tetap tersimpan.`}
        confirmLabel="Hapus Kuis"
        danger
        onConfirm={clearQuiz}
      />
    </div>
  );
}
