import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BookOpen, CheckCircle2, Coins, FileCheck2, Link2, ListChecks, ShieldCheck } from "lucide-react";
import heroImg from "@/assets/hero-chain.jpg";
import { PublicNav } from "@/components/public-nav";
import { buttonClass, Card, SimLabel } from "@/components/ui-kit";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LearnToEarn — Belajar, Raih Prestasi, Dapatkan Reward" },
      { name: "description", content: "Platform Learn-to-Earn: pelajari blockchain dan keamanan data, lulus kuis, dapatkan token reward dan digital badge (simulasi)." },
      { property: "og:title", content: "LearnToEarn — Belajar, Raih Prestasi, Dapatkan Reward" },
      { property: "og:description", content: "Prototype akademik Learn-to-Earn berbasis simulasi blockchain." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: BookOpen, title: "Modul Terstruktur", text: "Materi blockchain, kriptografi, dan keamanan data yang dibagi per bagian." },
  { icon: ListChecks, title: "Kuis Otomatis", text: "Lima soal pilihan ganda per modul dengan nilai kelulusan 80." },
  { icon: Coins, title: "Token Reward", text: "10 token per modul yang lulus, hanya dapat diklaim satu kali." },
  { icon: Award, title: "Digital Badge", text: "Badge dengan kode unik yang dapat diverifikasi secara publik." },
];

const STEPS = [
  { title: "Pelajari Materi", text: "Baca setiap bagian modul dan tandai selesai." },
  { title: "Kerjakan Kuis", text: "Jawab lima pertanyaan, dinilai otomatis." },
  { title: "Raih Nilai ≥ 80", text: "Lulus membuka kelayakan reward dan badge." },
  { title: "Klaim & Verifikasi", text: "Klaim token, bagikan kode badge untuk diverifikasi." },
];

function Landing() {
  return (
    <div className="min-h-screen">
      <PublicNav />
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div>
            <SimLabel />
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">Belajar, Raih Prestasi, Dapatkan Reward.</h1>
            <p className="mt-5 max-w-lg text-navy-foreground/75">
              Pelajari materi, kerjakan kuis, dan peroleh token reward serta digital badge saat Anda lulus. Pencatatan reward dirancang untuk smart contract — saat ini masih disimulasikan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className={buttonClass("primary", "h-12 px-6")}>Mulai Belajar</Link>
              <Link to="/verify" className={buttonClass("hero", "h-12 px-6")}>
                <ShieldCheck className="h-4 w-4" /> Verifikasi Badge
              </Link>
            </div>
          </div>
          <img src={heroImg} alt="Ilustrasi rantai blok dengan buku, toga, dan token" className="mx-auto w-full max-w-md rounded-2xl" width={1024} height={1024} />
        </div>
      </section>

      <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold">Fitur Utama</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title}>
              <f.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="cara-kerja" className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold">Cara Kerja Learn-to-Earn</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display font-semibold text-navy-foreground">{i + 1}</span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold">Transparansi Reward Berbasis Blockchain</h2>
          <p className="mt-4 text-muted-foreground">
            Arsitektur hybrid Web2/Web3: akun, materi, dan penilaian dikelola aplikasi web, sedangkan pencatatan reward dan badge direncanakan melalui smart contract agar dapat diaudit publik dan mencegah klaim ganda.
          </p>
          <SimLabel className="mt-4" />
        </div>
        <div className="space-y-3">
          {[
            { icon: FileCheck2, t: "Web2 — akun, materi, soal, dan penilaian." },
            { icon: Link2, t: "Web3 (rencana) — catatan klaim reward per akun + modul." },
            { icon: CheckCircle2, t: "Verifikasi badge publik tanpa membuka data pribadi." },
          ].map((x) => (
            <Card key={x.t} className="flex items-center gap-3 p-4">
              <x.icon className="h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm">{x.t}</p>
            </Card>
          ))}
        </div>
      </section>

      <footer className="bg-navy text-navy-foreground/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm sm:flex-row sm:justify-between sm:px-6">
          <p className="font-display font-semibold text-navy-foreground">LearnToEarn — Blockchain Learning Rewards</p>
          <p>Prototype akademik. Fitur blockchain masih berupa simulasi dan belum terhubung ke jaringan nyata.</p>
        </div>
      </footer>
    </div>
  );
}
