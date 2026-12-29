import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const practiceAttempts = pgTable("practice_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  userName: text("user_name").notNull(),
  status: text("status").notNull().default("in_progress"),
  timerEnabled: boolean("timer_enabled").notNull().default(false),
  remainingSeconds: integer("remaining_seconds").notNull().default(5400),
  elapsedSeconds: integer("elapsed_seconds").notNull().default(0),
  checklist: jsonb("checklist").$type<Record<string, boolean>>().notNull().default({}),
  score: integer("score"),
  maxScore: integer("max_score"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const questionAnswers = pgTable(
  "question_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => practiceAttempts.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    questionId: text("question_id").notNull(),
    selectedOption: text("selected_option"),
    answerText: text("answer_text"),
    starred: boolean("starred").notNull().default(false),
    timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("question_answers_attempt_question_idx").on(
      table.attemptId,
      table.questionId,
    ),
  ],
);
