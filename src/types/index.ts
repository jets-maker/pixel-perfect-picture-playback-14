export type Role = "student" | "instructor";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type Difficulty = "Pemula" | "Menengah" | "Lanjutan";

export interface Lesson {
  id: string;
  title: string;
  content: string;
}

export interface Question {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number; // PROTOTYPE ONLY: in production the answer key must stay on the backend.
}

export interface Quiz {
  id: string;
  moduleId: string;
  questions: Question[];
}

export interface LearningModule {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  durationMinutes: number;
  passingScore: number;
  rewardAmount: number;
  lessons: Lesson[];
  quiz: Quiz;
}

export type ModuleStatus = "Belum Dimulai" | "Sedang Dipelajari" | "Selesai";

export interface ModuleProgress {
  moduleId: string;
  userId: string;
  completedLessonIds: string[];
}

export interface QuizAttempt {
  id: string;
  userId: string;
  moduleId: string;
  answers: number[];
  correct: number;
  total: number;
  score: number;
  passed: boolean;
  submittedAt: string;
}

export interface RewardClaim {
  id: string; // `${userId}:${moduleId}` — one claim per account + module
  userId: string;
  moduleId: string;
  moduleTitle: string;
  amount: number;
  claimedAt: string;
  simulationHash: string;
}

export interface DigitalBadge {
  id: string;
  code: string;
  userId: string;
  moduleId: string;
  moduleTitle: string;
  name: string;
  issuedAt: string;
  status: "Aktif";
}

export interface Activity {
  id: string;
  userId: string;
  message: string;
  at: string;
}

export interface AppData {
  version: number;
  users: User[];
  modules: LearningModule[];
  progress: ModuleProgress[];
  attempts: QuizAttempt[];
  claims: RewardClaim[];
  badges: DigitalBadge[];
  activities: Activity[];
}

export interface Session {
  userId: string;
  role: Role;
}

export type RewardStatus = "Eligible" | "Claimed" | "Not Eligible";
