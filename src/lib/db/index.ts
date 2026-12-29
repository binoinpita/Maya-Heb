import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/env";

function createDb() {
  const sql = neon(process.env.DATABASE_URL!);
  return drizzle(sql, { schema });
}

let cached: ReturnType<typeof createDb> | null = null;
let schemaReady: Promise<void> | null = null;

export function getDb() {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!cached) {
    cached = createDb();
  }
  return cached;
}

export async function ensureSchema(): Promise<void> {
  if (!isDatabaseConfigured()) {
    return;
  }
  if (!schemaReady) {
    schemaReady = bootstrapSchema();
  }
  await schemaReady;
}

async function bootstrapSchema() {
  const sql = neon(process.env.DATABASE_URL!);
  await sql`
    CREATE TABLE IF NOT EXISTS practice_attempts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id text NOT NULL,
      user_email text NOT NULL,
      user_name text NOT NULL,
      status text NOT NULL DEFAULT 'in_progress',
      timer_enabled boolean NOT NULL DEFAULT false,
      remaining_seconds integer NOT NULL DEFAULT 5400,
      elapsed_seconds integer NOT NULL DEFAULT 0,
      checklist jsonb NOT NULL DEFAULT '{}'::jsonb,
      score integer,
      max_score integer,
      started_at timestamptz NOT NULL DEFAULT now(),
      submitted_at timestamptz,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS question_answers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      attempt_id uuid NOT NULL REFERENCES practice_attempts(id) ON DELETE CASCADE,
      user_id text NOT NULL,
      question_id text NOT NULL,
      selected_option text,
      answer_text text,
      starred boolean NOT NULL DEFAULT false,
      time_spent_seconds integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS question_answers_attempt_question_idx
    ON question_answers (attempt_id, question_id)
  `;
}
