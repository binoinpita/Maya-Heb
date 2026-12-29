import { and, desc, eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/lib/db";
import { practiceAttempts, questionAnswers } from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import { ALL_CHECKLIST_IDS } from "@/lib/exam/checklist";
import { scoreAttempt } from "@/lib/exam/scoring";
import type { AppUser } from "@/lib/auth/session";

export type StoredAnswer = {
  questionId: string;
  selectedOption: string | null;
  answerText: string | null;
  starred: boolean;
  timeSpentSeconds: number;
};

export type StoredAttempt = {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  status: string;
  timerEnabled: boolean;
  remainingSeconds: number;
  elapsedSeconds: number;
  checklist: Record<string, boolean>;
  score: number | null;
  maxScore: number | null;
  startedAt: string;
  submittedAt: string | null;
  answers: StoredAnswer[];
};

const memory = new Map<string, StoredAttempt>();

function emptyChecklist(): Record<string, boolean> {
  return Object.fromEntries(ALL_CHECKLIST_IDS.map((id) => [id, false]));
}

function nowIso() {
  return new Date().toISOString();
}

export async function createAttempt(
  user: AppUser,
  timerEnabled: boolean,
): Promise<StoredAttempt> {
  if (!isDatabaseConfigured()) {
    const attempt: StoredAttempt = {
      id: crypto.randomUUID(),
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      status: "in_progress",
      timerEnabled,
      remainingSeconds: 5400,
      elapsedSeconds: 0,
      checklist: emptyChecklist(),
      score: null,
      maxScore: null,
      startedAt: nowIso(),
      submittedAt: null,
      answers: [],
    };
    memory.set(attempt.id, attempt);
    return attempt;
  }

  await ensureSchema();
  const db = getDb();
  const [row] = await db
    .insert(practiceAttempts)
    .values({
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      timerEnabled,
      checklist: emptyChecklist(),
    })
    .returning();

  return toAttempt(row, []);
}

export async function getAttemptForUser(
  attemptId: string,
  userId: string,
): Promise<StoredAttempt | null> {
  if (!isDatabaseConfigured()) {
    const attempt = memory.get(attemptId);
    if (!attempt || attempt.userId !== userId) return null;
    return attempt;
  }

  await ensureSchema();
  const db = getDb();
  const [row] = await db
    .select()
    .from(practiceAttempts)
    .where(and(eq(practiceAttempts.id, attemptId), eq(practiceAttempts.userId, userId)));
  if (!row) return null;
  const answers = await db
    .select()
    .from(questionAnswers)
    .where(eq(questionAnswers.attemptId, attemptId));
  return toAttempt(row, answers);
}

export async function saveAttemptProgress(
  attemptId: string,
  user: AppUser,
  payload: {
    remainingSeconds?: number;
    elapsedSeconds?: number;
    checklist?: Record<string, boolean>;
    answers?: StoredAnswer[];
  },
): Promise<StoredAttempt | null> {
  const current = await getAttemptForUser(attemptId, user.id);
  if (!current || current.status !== "in_progress") {
    return current;
  }

  if (!isDatabaseConfigured()) {
    const next: StoredAttempt = {
      ...current,
      remainingSeconds: payload.remainingSeconds ?? current.remainingSeconds,
      elapsedSeconds: payload.elapsedSeconds ?? current.elapsedSeconds,
      checklist: payload.checklist ?? current.checklist,
      answers: payload.answers ?? current.answers,
    };
    memory.set(attemptId, next);
    return next;
  }

  await ensureSchema();
  const db = getDb();
  await db
    .update(practiceAttempts)
    .set({
      remainingSeconds: payload.remainingSeconds ?? current.remainingSeconds,
      elapsedSeconds: payload.elapsedSeconds ?? current.elapsedSeconds,
      checklist: payload.checklist ?? current.checklist,
      updatedAt: new Date(),
    })
    .where(eq(practiceAttempts.id, attemptId));

  if (payload.answers) {
    for (const answer of payload.answers) {
      await db
        .insert(questionAnswers)
        .values({
          attemptId,
          userId: user.id,
          questionId: answer.questionId,
          selectedOption: answer.selectedOption,
          answerText: answer.answerText,
          starred: answer.starred,
          timeSpentSeconds: answer.timeSpentSeconds,
        })
        .onConflictDoUpdate({
          target: [questionAnswers.attemptId, questionAnswers.questionId],
          set: {
            selectedOption: answer.selectedOption,
            answerText: answer.answerText,
            starred: answer.starred,
            timeSpentSeconds: answer.timeSpentSeconds,
            updatedAt: new Date(),
          },
        });
    }
  }

  return getAttemptForUser(attemptId, user.id);
}

export async function submitAttempt(
  attemptId: string,
  user: AppUser,
  payload: {
    remainingSeconds?: number;
    elapsedSeconds?: number;
    checklist?: Record<string, boolean>;
    answers?: StoredAnswer[];
  },
) {
  const saved = await saveAttemptProgress(attemptId, user, payload);
  if (!saved) return null;
  const scored = scoreAttempt(saved.answers);

  if (!isDatabaseConfigured()) {
    const next: StoredAttempt = {
      ...saved,
      status: "submitted",
      submittedAt: nowIso(),
      score: scored.score,
      maxScore: scored.maxScore,
    };
    memory.set(attemptId, next);
    return { attempt: next, feedback: scored.feedback };
  }

  const db = getDb();
  await db
    .update(practiceAttempts)
    .set({
      status: "submitted",
      submittedAt: new Date(),
      score: Math.round(scored.score),
      maxScore: scored.maxScore,
      updatedAt: new Date(),
    })
    .where(eq(practiceAttempts.id, attemptId));

  const attempt = await getAttemptForUser(attemptId, user.id);
  return attempt ? { attempt, feedback: scored.feedback } : null;
}

export async function listAttemptsForUser(userId: string): Promise<StoredAttempt[]> {
  if (!isDatabaseConfigured()) {
    return [...memory.values()]
      .filter((attempt) => attempt.userId === userId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }

  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(practiceAttempts)
    .where(eq(practiceAttempts.userId, userId))
    .orderBy(desc(practiceAttempts.startedAt));
  return rows.map((row) => toAttempt(row, []));
}

export async function listAttemptsForParent(): Promise<StoredAttempt[]> {
  if (!isDatabaseConfigured()) {
    return [...memory.values()].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(practiceAttempts)
    .orderBy(desc(practiceAttempts.startedAt));
  return rows.map((row) => toAttempt(row, []));
}

function toAttempt(
  row: typeof practiceAttempts.$inferSelect,
  answers: (typeof questionAnswers.$inferSelect)[],
): StoredAttempt {
  return {
    id: row.id,
    userId: row.userId,
    userEmail: row.userEmail,
    userName: row.userName,
    status: row.status,
    timerEnabled: row.timerEnabled,
    remainingSeconds: row.remainingSeconds,
    elapsedSeconds: row.elapsedSeconds,
    checklist: row.checklist ?? {},
    score: row.score,
    maxScore: row.maxScore,
    startedAt: row.startedAt.toISOString(),
    submittedAt: row.submittedAt ? row.submittedAt.toISOString() : null,
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      selectedOption: answer.selectedOption,
      answerText: answer.answerText,
      starred: answer.starred,
      timeSpentSeconds: answer.timeSpentSeconds,
    })),
  };
}
