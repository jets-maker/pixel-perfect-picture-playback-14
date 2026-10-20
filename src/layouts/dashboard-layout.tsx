import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Award, BookOpen, Coins, GraduationCap, LayoutDashboard, ListChecks, LogOut, Menu, RotateCcw, ShieldCheck, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { Role } from "@/types";
import { actions, auth, useAppData, useSession } from "@/services/storage";
import { Button, ConfirmDialog, SimLabel } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string; icon: ReactNode };
const NAV: Record<Role, NavItem[]> = {
  student: [
    { to: "/student/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: "/student/modules", label: "Modul Belajar", icon: <BookOpen className="h-4 w-4" /> },
    { to: "/student/rewards", label: "Token Reward", icon: <Coins className="h-4 w-4" /> },
    { to: "/student/badges", label: "Digital Badge", icon: <Award className="h-4 w-4" /> },
  ],
  instructor: [
    { to: "/instructor/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: "/instructor/modules", label: "Kelola Modul", icon: <BookOpen className="h-4 w-4" /> },
    { to: "/instructor/quizzes", label: "Kelola Kuis", icon: <ListChecks className="h-4 w-4" /> },
  ],
};

/**
 * Role-guarded layout. NOTE: this is a client-side guard for demo purposes only;
 * it is not a security mechanism. Production apps must verify sessions on a server.
 */
export function DashboardLayout({ role }: { role: Role }) {
  const { session, ready } = useSession();
  const data = useAppData();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!session) navigate({ to: "/login" });
    else if (session.role !== role) navigate({ to: session.role === "student" ? "/student/dashboard" : "/instructor/dashboard" });
  }, [ready, session, role, navigate]);

  useEffect(() => setOpen(false), [pathname]);

  if (!ready || !session || session.role !== role) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Memeriksa sesi demo…</div>;
  }
  const user = data.users.find((u) => u.id === session.userId);
  const items = NAV[role];
  const title = items.find((i) => pathname.startsWith(i.to))?.label ?? "LearnToEarn";

  const sidebar = (
    <div className="flex h-full flex-col bg-navy p-4 text-navy-foreground">
      <Link to="/" className="flex items-center gap-2 px-2 py-2 font-display text-lg font-semibold">
        <GraduationCap className="h-6 w-6 text-primary" /> LearnToEarn
      </Link>
      <p className="px-2 text-xs text-navy-foreground/60">{role === "student" ? "Area Mahasiswa" : "Area Pengajar"}</p>
      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {items.map((i) => (
          <Link key={i.to} to={i.to} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors", pathname.startsWith(i.to) ? "bg-primary text-primary-foreground" : "text-navy-foreground/80 hover:bg-navy-muted")}>
            {i.icon} {i.label}
          </Link>
        ))}
        <Link to="/verify" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-navy-foreground/80 hover:bg-navy-muted">
          <ShieldCheck className="h-4 w-4" /> Verifikasi Badge
        </Link>
      </nav>
      <div className="space-y-1 border-t border-navy-foreground/15 pt-3">
        <button onClick={() => setConfirmReset(true)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-foreground/70 hover:bg-navy-muted">
          <RotateCcw className="h-4 w-4" /> Reset Data Demo
        </button>
        <button onClick={() => { auth.logout(); navigate({ to: "/login" }); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-foreground/70 hover:bg-navy-muted">
          <LogOut className="h-4 w-4" /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur sm:px-6">
        <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        <h1 className="flex-1 truncate font-display text-lg font-semibold">{title}</h1>
        <SimLabel className="hidden md:inline-flex" />
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {user?.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div className="hidden text-sm sm:block">
            <p className="font-medium leading-tight">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{role === "student" ? "Mahasiswa" : "Pengajar"}</p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">
        <Outlet />
      </main>
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        danger
        title="Reset data demo?"
        description="Semua progres, hasil kuis, klaim, badge, dan perubahan modul akan dikembalikan ke data awal."
        confirmLabel="Reset"
        onConfirm={() => { actions.resetDemo(); toast.success("Data demo telah direset."); }}
      />
    </div>
  );
}
