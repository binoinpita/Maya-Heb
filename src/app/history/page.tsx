import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { getCurrentUser } from "@/lib/auth/session";
import { listAttemptsForUser } from "@/lib/practice/store";

async function HistoryList() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const attempts = await listAttemptsForUser(user.id);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-12">
      <section className="card p-6">
        <h1 className="mb-4 text-3xl font-black">היסטוריית התרגולים</h1>
        {attempts.length === 0 ? (
          <p className="muted">עדיין אין תרגולים שמורים. אפשר להתחיל אחד חדש ברוגע.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {attempts.map((attempt) => (
              <li key={attempt.id} className="rounded-2xl bg-[var(--accent-soft)] p-4">
                <strong>{attempt.status === "submitted" ? "הוגש" : "בתהליך"}</strong>
                <p>
                  {new Date(attempt.startedAt).toLocaleString("he-IL")} · שעון:{" "}
                  {attempt.timerEnabled ? "פעיל" : "כבוי"}
                </p>
                {attempt.score != null ? (
                  <p>
                    משוב תרגול: {attempt.score} מתוך {attempt.maxScore}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function HistoryPage() {
  return (
    <>
      <DemoBanner />
      <Suspense fallback={<div className="px-4 py-4">טוען...</div>}>
        <AppHeader />
      </Suspense>
      <Suspense fallback={<p className="px-4">טוען היסטוריה...</p>}>
        <HistoryList />
      </Suspense>
    </>
  );
}
