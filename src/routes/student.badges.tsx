import { createFileRoute, Link } from "@tanstack/react-router";
import { Award } from "lucide-react";
import { useState } from "react";
import { Button, buttonClass, Card, EmptyState, formatDate, Modal, Pill, SimLabel } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import type { DigitalBadge } from "@/types";

export const Route = createFileRoute("/student/badges")({ component: BadgesPage });

function BadgesPage() {
  const { data, userId } = useStudent();
  const badges = data.badges.filter((b) => b.userId === userId);
  const [sel, setSel] = useState<DigitalBadge | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SimLabel />
        <Link to="/verify" className={buttonClass("outline")}>Halaman Verifikasi Publik</Link>
      </div>
      <p className="text-sm text-muted-foreground">Badge ini adalah kredensial demonstrasi, bukan NFT atau Soulbound Token sungguhan.</p>
      {badges.length === 0 ? (
        <EmptyState title="Belum ada badge" description="Lulus kuis modul untuk memperoleh badge." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((b) => (
            <Card key={b.id} className="flex flex-col">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy text-navy-foreground"><Award className="h-8 w-8 text-warning" /></div>
              <h3 className="mt-3 font-semibold">{b.name}</h3>
              <p className="text-sm text-muted-foreground">{b.moduleTitle}</p>
              <p className="mt-2 font-mono text-xs">{b.code}</p>
              <p className="text-xs text-muted-foreground">Diperoleh: {formatDate(b.issuedAt)}</p>
              <Pill tone="success" className="mt-2 self-start">{b.status}</Pill>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setSel(b)}>Lihat Detail</Button>
                <Link to="/verify" search={{ code: b.code }} className={buttonClass("primary", "h-9 px-3")}>Verifikasi</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={!!sel} onOpenChange={(o) => !o && setSel(null)} title={sel?.name ?? ""} description="Detail digital badge (simulasi)">
        {sel && (
          <dl className="space-y-2 text-sm">
            <div><dt className="text-muted-foreground">Modul</dt><dd>{sel.moduleTitle}</dd></div>
            <div><dt className="text-muted-foreground">Kode Badge</dt><dd className="font-mono">{sel.code}</dd></div>
            <div><dt className="text-muted-foreground">ID Badge</dt><dd className="font-mono text-xs">{sel.id}</dd></div>
            <div><dt className="text-muted-foreground">Tanggal Perolehan (simulasi)</dt><dd>{formatDate(sel.issuedAt)}</dd></div>
            <SimLabel className="mt-2" />
          </dl>
        )}
      </Modal>
    </div>
  );
}
