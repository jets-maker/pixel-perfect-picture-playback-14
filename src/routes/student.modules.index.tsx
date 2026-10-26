import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { buttonClass, Card, EmptyState, Input, Pill, Progress, Select, statusTone } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { lessonProgress, moduleStatus } from "@/services/learning";

export const Route = createFileRoute("/student/modules/")({ component: ModulesPage });

function ModulesPage() {
  const { data, userId } = useStudent();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");
  const categories = [...new Set(data.modules.map((m) => m.category))];
  const rows = useMemo(
    () =>
      data.modules
        .map((m) => ({ m, status: moduleStatus(data, userId, m), prog: lessonProgress(data, userId, m) }))
        .filter((r) => r.m.title.toLowerCase().includes(q.toLowerCase()) && (!cat || r.m.category === cat) && (!status || r.status === status)),
    [data, userId, q, cat, status],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Cari modul" placeholder="Cari judul modul…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select aria-label="Filter kategori" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Semua kategori</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua status</option>
          <option>Belum Dimulai</option>
          <option>Sedang Dipelajari</option>
          <option>Selesai</option>
        </Select>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Modul tidak ditemukan" description="Coba ubah kata kunci atau filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ m, status, prog }) => (
            <Card key={m.id} className="flex flex-col">
              <div className="flex flex-wrap gap-2">
                <Pill tone="info">{m.category}</Pill>
                <Pill>{m.difficulty}</Pill>
                <Pill tone={statusTone(status)}>{status}</Pill>
              </div>
              <h3 className="mt-3 font-semibold">{m.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{m.description}</p>
              <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {m.durationMinutes} menit · {m.code}</p>
              <Progress value={status === "Selesai" ? 100 : prog.percent} className="mt-3" />
              <Link to="/student/modules/$moduleId" params={{ moduleId: m.id }} className={buttonClass(status === "Belum Dimulai" ? "outline" : "primary", "mt-4")}>
                {status === "Sedang Dipelajari" ? "Lanjutkan" : "Lihat Modul"}
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
