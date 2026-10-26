import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, SearchX } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { PublicNav } from "@/components/public-nav";
import { Button, Card, Field, formatDate, Input, Pill, SimLabel } from "@/components/ui-kit";
import { verifyBadge } from "@/services/learning";
import { useAppData } from "@/services/storage";
import type { DigitalBadge } from "@/types";

export const Route = createFileRoute("/verify")({
  validateSearch: (s: Record<string, unknown>): { code?: string } => (typeof s["code"] === "string" ? { code: s["code"] } : {}),
  head: () => ({
    meta: [
      { title: "Verifikasi Badge — LearnToEarn" },
      { name: "description", content: "Periksa keaslian kode digital badge LearnToEarn secara publik (simulasi)." },
      { property: "og:title", content: "Verifikasi Badge — LearnToEarn" },
      { property: "og:description", content: "Verifikasi publik digital badge LearnToEarn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const data = useAppData();
  const search = Route.useSearch();
  const [code, setCode] = useState(search.code ?? "");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ badge: DigitalBadge | null; code: string } | null>(null);
  const examples = [...data.badges.slice(0, 2).map((b) => b.code), "LTE-XX000-000000"];

  const check = (c: string) => {
    if (!c.trim()) return setError("Kode badge wajib diisi.");
    if (!/^LTE-[A-Z0-9]+-[A-Z0-9]+$/i.test(c.trim())) return setError("Format kode tidak valid. Contoh: LTE-BC101-ABC123");
    setError("");
    setResult({ badge: verifyBadge(data, c), code: c.trim().toUpperCase() });
  };
  useEffect(() => {
    if (search.code) check(search.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.code, data]);

  const onSubmit = (e: FormEvent) => { e.preventDefault(); check(code); };
  const b = result?.badge;

  return (
    <div className="min-h-screen">
      <PublicNav />
      <main className="mx-auto max-w-xl space-y-6 px-4 py-12">
        <div>
          <SimLabel />
          <h1 className="mt-4 text-3xl font-bold">Verifikasi Digital Badge</h1>
          <p className="mt-2 text-muted-foreground">Masukkan kode badge untuk memeriksa keasliannya. Tidak memerlukan login.</p>
        </div>
        <Card>
          <form onSubmit={onSubmit} className="space-y-3" noValidate>
            <Field label="Kode Badge" htmlFor="code" error={error}>
              <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="LTE-BC101-XXXXXX" className="font-mono uppercase" />
            </Field>
            <Button type="submit" className="w-full">Verifikasi</Button>
          </form>
          <div className="mt-4 text-xs text-muted-foreground">
            Contoh kode demo:
            <div className="mt-2 flex flex-wrap gap-2">
              {examples.map((e) => (
                <button key={e} onClick={() => { setCode(e); check(e); }} className="rounded-md border bg-muted px-2 py-1 font-mono hover:bg-accent">{e}</button>
              ))}
            </div>
          </div>
        </Card>
        {result && (b ? (
          <Card className="border-success/40">
            <div className="flex items-center gap-2 text-success"><BadgeCheck className="h-6 w-6" /><span className="font-semibold">Badge Valid</span></div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Nama Badge</dt><dd className="font-medium">{b.name}</dd></div>
              <div><dt className="text-muted-foreground">Modul</dt><dd className="font-medium">{b.moduleTitle}</dd></div>
              <div><dt className="text-muted-foreground">Status Penyelesaian</dt><dd><Pill tone="success">Lulus · {b.status}</Pill></dd></div>
              <div><dt className="text-muted-foreground">Tanggal Perolehan (simulasi)</dt><dd>{formatDate(b.issuedAt)}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted-foreground">ID Badge</dt><dd className="break-all font-mono text-xs">{b.code}</dd></div>
            </dl>
            <SimLabel className="mt-4" />
          </Card>
        ) : (
          <Card className="border-destructive/40">
            <div className="flex items-center gap-2 text-destructive"><SearchX className="h-6 w-6" /><span className="font-semibold">Badge Tidak Ditemukan</span></div>
            <p className="mt-2 text-sm text-muted-foreground">Kode <span className="font-mono">{result.code}</span> tidak terdaftar dalam data demonstrasi.</p>
          </Card>
        ))}
      </main>
    </div>
  );
}
