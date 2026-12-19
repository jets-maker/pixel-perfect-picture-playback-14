import { createFileRoute } from "@tanstack/react-router";
import { TanyaAI } from "@/components/TanyaAI";

export const Route = createFileRoute("/student/ai")({
  head: () => ({
    meta: [
      { title: "AI Learning Assistant — LearnToEarn" },
      { name: "description", content: "Asisten belajar AI untuk materi Learn-to-Earn." },
    ],
  }),
  component: AILearningPage,
});

function AILearningPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Ruang belajar personal</p>
        <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Belajar bersama AI</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Tanyakan materi dari lima modul Learn-to-Earn. Asisten akan membantu menjelaskan dan
          menampilkan sumber materi yang relevan.
        </p>
      </div>
      <TanyaAI />
    </div>
  );
}
