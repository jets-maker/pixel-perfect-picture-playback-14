import { Link } from "@tanstack/react-router";
import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";
import { buttonClass } from "@/components/ui-kit";

export function PublicNav() {
  const [open, setOpen] = useState(false);
  const links = (
    <>
      <Link to="/" className="hover:text-navy-foreground">Beranda</Link>
      <a href="/#fitur" className="hover:text-navy-foreground">Fitur</a>
      <a href="/#cara-kerja" className="hover:text-navy-foreground">Cara Kerja</a>
      <Link to="/verify" className="hover:text-navy-foreground">Verifikasi Badge</Link>
    </>
  );
  return (
    <header className="bg-navy text-navy-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <GraduationCap className="h-6 w-6 text-primary" /> LearnToEarn
        </Link>
        <nav className="hidden flex-1 gap-6 text-sm text-navy-foreground/75 md:flex">{links}</nav>
        <div className="ml-auto hidden gap-2 md:flex">
          <Link to="/login" className={buttonClass("hero")}>Masuk</Link>
          <Link to="/login" className={buttonClass("primary")}>Mulai Belajar</Link>
        </div>
        <button className="ml-auto md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-navy-foreground/15 px-4 py-4 text-sm text-navy-foreground/80 md:hidden">
          {links}
          <Link to="/login" className={buttonClass("primary")}>Masuk / Mulai Belajar</Link>
        </nav>
      )}
    </header>
  );
}
