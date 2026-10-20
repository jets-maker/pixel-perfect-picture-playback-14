/**
 * Single source of truth for demo data, persisted in localStorage.
 * PROTOTYPE ONLY — browser storage can be edited by the user; not a security boundary.
 */
import { useSyncExternalStore } from "react";
import type { AppData, LearningModule, Question, Session } from "@/types";
import { createSeedData, DEMO_CREDENTIALS } from "@/data/seed";
import { gradeQuiz, hasPassed, isPassed, makeBadge, processClaim } from "@/services/learning";

const DATA_KEY = "lte:data:v1";
const SESSION_KEY = "lte:session:v1";

const SEED = createSeedData();
let data: AppData = SEED;
let session: Session | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function isValidData(x: unknown): x is AppData {
  const d = x as AppData;
  return !!d && d.version === 1 && Array.isArray(d.modules) && Array.isArray(d.claims) && Array.isArray(d.badges) && Array.isArray(d.attempts) && Array.isArray(d.progress) && Array.isArray(d.activities);
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(DATA_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    data = isValidData(parsed) ? parsed : createSeedData();
  } catch {
    data = createSeedData();
  }
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    session = s && typeof s.userId === "string" && (s.role === "student" || s.role === "instructor") ? s : null;
  } catch {
    session = null;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function setData(next: AppData) {
  data = next;
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(next));
  } catch {
    /* storage full / disabled — keep in memory */
  }
  emit();
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, () => (load(), data), () => SEED);
}

export function useSession(): { session: Session | null; ready: boolean } {
  const s = useSyncExternalStore(subscribe, () => (load(), session), () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return { session: s, ready };
}

const now = () => new Date().toISOString();

export const auth = {
  /** Demo login only — compares against hardcoded dummy accounts. Not production auth. */
  login(email: string, password: string): Session | null {
    const e = email.trim().toLowerCase();
    const match = Object.values(DEMO_CREDENTIALS).find((c) => c.email === e && c.password === password);
    if (!match) return null;
    const user = data.users.find((u) => u.id === match.userId)!;
    return auth.start(user.id, user.role);
  },
  start(userId: string, role: Session["role"]): Session {
    session = { userId, role };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    emit();
    return session;
  },
  logout() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
    emit();
  },
};

export const actions = {
  completeLesson(userId: string, moduleId: string, lessonId: string) {
    const existing = data.progress.find((p) => p.userId === userId && p.moduleId === moduleId);
    const progress = existing
      ? data.progress.map((p) =>
          p === existing && !p.completedLessonIds.includes(lessonId) ? { ...p, completedLessonIds: [...p.completedLessonIds, lessonId] } : p,
        )
      : [...data.progress, { userId, moduleId, completedLessonIds: [lessonId] }];
    setData({ ...data, progress });
  },

  submitQuiz(userId: string, moduleId: string, questions: Question[], answers: number[]) {
    const mod = data.modules.find((m) => m.id === moduleId);
    if (!mod) return null;
    const { correct, total, score } = gradeQuiz(questions, answers);
    const passed = isPassed(score, mod.passingScore);
    const at = now();
    const attempt = { id: `att-${Date.now()}`, userId, moduleId, answers, correct, total, score, passed, submittedAt: at };
    const alreadyPassed = hasPassed(data, userId, moduleId);
    const badges = passed && !data.badges.some((b) => b.userId === userId && b.moduleId === moduleId) ? [...data.badges, makeBadge(userId, mod, at)] : data.badges;
    setData({
      ...data,
      attempts: [...data.attempts, attempt],
      badges,
      activities: [
        { id: `act-${Date.now()}`, userId, message: `${passed ? "Lulus" : "Belum lulus"} kuis ${mod.title} (${score})${alreadyPassed ? " — percobaan ulang" : ""}`, at },
        ...data.activities,
      ],
    });
    return attempt;
  },

  claimReward(userId: string, moduleId: string) {
    const result = processClaim(data, userId, moduleId, now());
    if (result.ok) setData(result.data);
    return result;
  },

  saveModule(mod: LearningModule) {
    const exists = data.modules.some((m) => m.id === mod.id);
    setData({ ...data, modules: exists ? data.modules.map((m) => (m.id === mod.id ? mod : m)) : [...data.modules, mod] });
  },

  deleteModule(id: string) {
    // Claims and badges keep their snapshot title so history stays consistent.
    setData({ ...data, modules: data.modules.filter((m) => m.id !== id), progress: data.progress.filter((p) => p.moduleId !== id) });
  },

  setQuestions(moduleId: string, questions: Question[], passingScore?: number) {
    setData({
      ...data,
      modules: data.modules.map((m) => (m.id === moduleId ? { ...m, passingScore: passingScore ?? m.passingScore, quiz: { ...m.quiz, questions } } : m)),
    });
  },

  resetDemo() {
    setData(createSeedData());
  },
};
