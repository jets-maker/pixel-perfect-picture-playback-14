import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, ConfirmDialog, EmptyState, Input, Modal, Select } from "@/components/ui-kit";
import { actions, useAppData } from "@/services/storage";
import type { Difficulty, LearningModule } from "@/types";

export const Route = createFileRoute("/instructor/modules/")({ component: InstructorModulesPage });

type ModuleForm = Pick<
  LearningModule,
  | "code"
  | "title"
  | "description"
  | "category"
  | "difficulty"
  | "durationMinutes"
  | "passingScore"
  | "rewardAmount"
> & { firstLessonTitle: string; firstLessonContent: string };
const emptyForm: ModuleForm = {
  code: "",
  title: "",
  description: "",
  category: "Blockchain",
  difficulty: "Pemula",
  durationMinutes: 30,
  passingScore: 80,
  rewardAmount: 10,
  firstLessonTitle: "",
  firstLessonContent: "",
};

function InstructorModulesPage() {
  const data = useAppData();
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<LearningModule | null>(null);
  const [form, setForm] = useState<ModuleForm>(emptyForm);
  const [deleting, setDeleting] = useState<LearningModule | null>(null);
  const modules = useMemo(
    () =>
      data.modules.filter((module) =>
        `${module.title} ${module.code} ${module.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [data.modules, query],
  );

  function openEditor(module?: LearningModule) {
    setEditorOpen(true);
    setEditing(module ?? null);
    setForm(
      module
        ? {
            code: module.code,
            title: module.title,
            description: module.description,
            category: module.category,
            difficulty: module.difficulty,
            durationMinutes: module.durationMinutes,
            passingScore: module.passingScore,
            rewardAmount: module.rewardAmount,
            firstLessonTitle: module.lessons[0]?.title ?? "",
            firstLessonContent: module.lessons[0]?.content ?? "",
          }
        : emptyForm,
    );
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstLesson =
      form.firstLessonTitle.trim() || form.firstLessonContent.trim()
        ? [
            {
              id: editing?.lessons[0]?.id ?? `lesson-${Date.now()}`,
              title: form.firstLessonTitle.trim(),
              content: form.firstLessonContent.trim(),
            },
          ]
        : [];
    const module: LearningModule = {
      id: editing?.id ?? `mod-${Date.now()}`,
      code: form.code.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      difficulty: form.difficulty,
      durationMinutes: Number(form.durationMinutes),
      passingScore: Number(form.passingScore),
      rewardAmount: Number(form.rewardAmount),
      lessons: editing ? [...firstLesson, ...editing.lessons.slice(1)] : firstLesson,
      quiz: editing?.quiz ?? {
        id: `quiz-${Date.now()}`,
        moduleId: `mod-${Date.now()}`,
        questions: [],
      },
    };
    module.quiz = { ...module.quiz, moduleId: module.id };
    actions.saveModule(module);
    toast.success(editing ? "Modul diperbarui." : "Modul ditambahkan.");
    setEditorOpen(false);
    setEditing(null);
  }

  function removeModule() {
    if (!deleting) return;
    actions.deleteModule(deleting.id);
    toast.success("Modul dihapus dari katalog.");
    setDeleting(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold">Kelola Modul</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur materi pembelajaran yang tersedia untuk mahasiswa.
          </p>
        </div>
        <Button onClick={() => openEditor()}>
          <Plus className="h-4 w-4" />
          Tambah Modul
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Cari modul"
          placeholder="Cari judul, kode, atau kategori…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
        />
      </div>
      {modules.length === 0 ? (
        <EmptyState
          title="Modul tidak ditemukan"
          description="Coba kata kunci lain atau tambahkan modul baru."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <Card key={module.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full border bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {module.category}
                </span>
                <span className="text-xs text-muted-foreground">{module.code}</span>
              </div>
              <h3 className="mt-3 font-semibold">{module.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{module.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>
                  Tingkat: <b className="font-medium text-foreground">{module.difficulty}</b>
                </span>
                <span>
                  Durasi:{" "}
                  <b className="font-medium text-foreground">{module.durationMinutes} menit</b>
                </span>
                <span>Materi: {module.lessons.length} bagian</span>
                <span>Kuis: {module.quiz.questions.length} soal</span>
              </div>
              <div className="mt-4 flex gap-2 border-t pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openEditor(module)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Hapus ${module.title}`}
                  onClick={() => setDeleting(module)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) {
            setEditing(null);
            setForm(emptyForm);
          }
        }}
        title={editing ? "Edit modul" : "Tambah modul"}
        description="Informasi ini digunakan pada katalog pembelajaran mahasiswa."
        wide
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              Kode modul
              <Input
                required
                maxLength={16}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="BC106"
              />
            </label>
            <label className="space-y-1.5 text-sm">
              Judul modul
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
          </div>
          <label className="block space-y-1.5 text-sm">
            Deskripsi
            <TextareaField
              value={form.description}
              onChange={(value) => setForm({ ...form, description: value })}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 text-sm">
              Kategori
              <Input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </label>
            <label className="space-y-1.5 text-sm">
              Tingkat kesulitan
              <Select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
              >
                <option>Pemula</option>
                <option>Menengah</option>
                <option>Lanjutan</option>
              </Select>
            </label>
            <label className="space-y-1.5 text-sm">
              Durasi (menit)
              <Input
                type="number"
                min={1}
                required
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              Nilai lulus (%)
              <Input
                type="number"
                min={1}
                max={100}
                required
                value={form.passingScore}
                onChange={(e) => setForm({ ...form, passingScore: Number(e.target.value) })}
              />
            </label>
            <label className="space-y-1.5 text-sm">
              Reward token
              <Input
                type="number"
                min={0}
                required
                value={form.rewardAmount}
                onChange={(e) => setForm({ ...form, rewardAmount: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="border-t pt-4">
            <p className="mb-3 text-sm font-semibold">Materi pertama (opsional)</p>
            <div className="space-y-3">
              <Input
                aria-label="Judul materi pertama"
                placeholder="Judul materi"
                value={form.firstLessonTitle}
                onChange={(e) => setForm({ ...form, firstLessonTitle: e.target.value })}
              />
              <TextareaField
                value={form.firstLessonContent}
                onChange={(value) => setForm({ ...form, firstLessonContent: value })}
                placeholder="Isi materi"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditorOpen(false);
                setEditing(null);
                setForm(emptyForm);
              }}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Modul</Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus modul?"
        description={`“${deleting?.title ?? "Modul"}” akan dihapus dari katalog dan progres materi terkait akan dihapus. Riwayat klaim dan badge tetap tersimpan.`}
        confirmLabel="Hapus Modul"
        danger
        onConfirm={removeModule}
      />
    </div>
  );
}

function TextareaField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      className="min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
    />
  );
}
