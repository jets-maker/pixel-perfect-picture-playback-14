import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, GraduationCap, Info } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Card, Field, Input } from "@/components/ui-kit";
import { auth } from "@/services/storage";
import { DEMO_CREDENTIALS } from "@/data/seed";
import type { Session } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Masuk — LearnToEarn" },
      { name: "description", content: "Masuk ke LearnToEarn menggunakan akun demo mahasiswa atau pengajar." },
      { property: "og:title", content: "Masuk — LearnToEarn" },
      { property: "og:description", content: "Login demo LearnToEarn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const go = (s: Session) => navigate({ to: s.role === "student" ? "/student/dashboard" : "/instructor/dashboard" });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Email wajib diisi.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Format email tidak valid.";
    if (!password) next.password = "Password wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const s = auth.login(email, password);
    if (!s) return setErrors({ form: "Email atau password salah. Gunakan akun demo di bawah." });
    toast.success("Berhasil masuk.");
    go(s);
  };

  const demo = (role: "student" | "instructor") => {
    const s = auth.start(DEMO_CREDENTIALS[role].userId, role);
    toast.success(`Sesi demo ${role === "student" ? "mahasiswa" : "pengajar"} aktif.`);
    go(s);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 py-10">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <GraduationCap className="h-6 w-6 text-primary" /> LearnToEarn
        </Link>
        <h1 className="mt-6 text-2xl font-bold">Masuk ke akun</h1>
        <p className="mt-1 text-sm text-muted-foreground">Gunakan akun demonstrasi praktikum.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@learntoearn.demo" />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <div className="relative">
              <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground" aria-label={show ? "Sembunyikan password" : "Tampilkan password"}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          {errors.form && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{errors.form}</p>}
          <Button type="submit" className="w-full" size="lg">Masuk</Button>
        </form>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => demo("student")}>Coba sebagai Mahasiswa</Button>
          <Button variant="outline" onClick={() => demo("instructor")}>Coba sebagai Pengajar</Button>
        </div>
        <div className="mt-6 flex gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          <Info className="h-4 w-4 shrink-0" />
          <p>
            Akun dummy: student@learntoearn.demo / Student123! · instructor@learntoearn.demo / Instructor123!. Autentikasi ini hanya simulasi frontend, tidak aman untuk produksi.
          </p>
        </div>
      </Card>
    </div>
  );
}
