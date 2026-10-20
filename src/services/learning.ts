/**
 * Core business rules (pure functions, no storage).
 * PROTOTYPE: quiz grading and claim protection run in the browser and can be manipulated.
 * In production, grading must happen on a backend (to protect the question bank) and
 * double-claim protection must be enforced by a smart contract.
 */
import type {
  AppData,
  DigitalBadge,
  LearningModule,
  ModuleStatus,
  Question,
  RewardClaim,
  RewardStatus,
} from "@/types";
import { shortCode, simulationHash } from "@/utils/hash";

export const DEFAULT_PASSING_SCORE = 80;
export const DEFAULT_REWARD = 10;

export function gradeQuiz(questions: Question[], answers: number[]) {
  const total = questions.length;
  const correct = questions.reduce((n, q, i) => n + (answers[i] === q.correctIndex ? 1 : 0), 0);
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, score };
}

export function isPassed(score: number, passingScore = DEFAULT_PASSING_SCORE) {
  return score >= passingScore;
}

export const claimId = (userId: string, moduleId: string) => `${userId}:${moduleId}`;

export function hasPassed(data: AppData, userId: string, moduleId: string) {
  return data.attempts.some((a) => a.userId === userId && a.moduleId === moduleId && a.passed);
}

export function rewardStatus(data: AppData, userId: string, moduleId: string): RewardStatus {
  if (data.claims.some((c) => c.id === claimId(userId, moduleId))) return "Claimed";
  return hasPassed(data, userId, moduleId) ? "Eligible" : "Not Eligible";
}

export function makeClaim(userId: string, mod: LearningModule, at: string): RewardClaim {
  const id = claimId(userId, mod.id);
  return {
    id,
    userId,
    moduleId: mod.id,
    moduleTitle: mod.title,
    amount: mod.rewardAmount,
    claimedAt: at,
    simulationHash: simulationHash(id),
  };
}

export function badgeCode(userId: string, mod: Pick<LearningModule, "id" | "code">) {
  return `LTE-${mod.code}-${shortCode(`${userId}|${mod.id}`)}`;
}

export function makeBadge(userId: string, mod: LearningModule, at: string): DigitalBadge {
  const code = badgeCode(userId, mod);
  return {
    id: `badge-${userId}-${mod.id}`,
    code,
    userId,
    moduleId: mod.id,
    moduleTitle: mod.title,
    name: `${mod.title} Achiever`,
    issuedAt: at,
    status: "Aktif",
  };
}

export type ClaimResult = { ok: true; data: AppData; claim: RewardClaim } | { ok: false; error: string };

/** Returns new data on success; on failure the original data is untouched. */
export function processClaim(data: AppData, userId: string, moduleId: string, at: string): ClaimResult {
  const mod = data.modules.find((m) => m.id === moduleId);
  if (!mod) return { ok: false, error: "Modul tidak ditemukan." };
  const status = rewardStatus(data, userId, moduleId);
  if (status === "Claimed") return { ok: false, error: "Reward untuk modul ini sudah pernah diklaim." };
  if (status === "Not Eligible") return { ok: false, error: "Belum memenuhi syarat: nilai kuis minimal belum tercapai." };
  const claim = makeClaim(userId, mod, at);
  return {
    ok: true,
    claim,
    data: {
      ...data,
      claims: [...data.claims, claim],
      activities: [
        { id: `act-${Date.parse(at)}-c`, userId, message: `Klaim ${claim.amount} token untuk ${mod.title} (simulasi)`, at },
        ...data.activities,
      ],
    },
  };
}

export function tokenBalance(data: AppData, userId: string) {
  return data.claims.filter((c) => c.userId === userId).reduce((s, c) => s + c.amount, 0);
}

export function moduleStatus(data: AppData, userId: string, mod: LearningModule): ModuleStatus {
  if (hasPassed(data, userId, mod.id)) return "Selesai";
  const p = data.progress.find((x) => x.userId === userId && x.moduleId === mod.id);
  const started = (p?.completedLessonIds.length ?? 0) > 0 || data.attempts.some((a) => a.userId === userId && a.moduleId === mod.id);
  return started ? "Sedang Dipelajari" : "Belum Dimulai";
}

export function lessonProgress(data: AppData, userId: string, mod: LearningModule) {
  const p = data.progress.find((x) => x.userId === userId && x.moduleId === mod.id);
  const done = mod.lessons.filter((l) => p?.completedLessonIds.includes(l.id)).length;
  return { done, total: mod.lessons.length, percent: mod.lessons.length ? Math.round((done / mod.lessons.length) * 100) : 0 };
}

export function verifyBadge(data: AppData, code: string) {
  const normalized = code.trim().toUpperCase();
  return data.badges.find((b) => b.code === normalized) ?? null;
}

export function validateQuestion(text: string, options: string[], correctIndex: number | null) {
  const errors: string[] = [];
  if (!text.trim()) errors.push("Isi pertanyaan wajib diisi.");
  if (options.length !== 4 || options.some((o) => !o.trim())) errors.push("Keempat pilihan jawaban wajib diisi.");
  if (correctIndex === null || correctIndex < 0 || correctIndex > 3) errors.push("Tandai tepat satu jawaban benar.");
  return errors;
}
