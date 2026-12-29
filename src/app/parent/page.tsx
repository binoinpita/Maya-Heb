import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { getCurrentUser, isParentUser } from "@/lib/auth/session";
import { listAttemptsForParent, listAttemptsForUser } from "@/lib/practice/store";

async function ParentView() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (!isParentUser(user) && !user.demo) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-12">
        <section className="card p-6">
          <h1 className="mb-3 text-3xl font-black">מבט הורה</h1>
          <p>המסך הזה פתוח לאימיילים שמוגדרים ב־PARENT_EMAILS.</p>
        </section>
      </main>
    );
  }

  const attempts = user.demo
    ? await listAttemptsForUser(user.id)
    : await listAttemptsForParent();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-12">
      <section className="card p-6">
        <h1 className="mb-3 text-3xl font-black">מבט הורה</h1>
        <p className="muted mb-4">כאן רואים את התרגולים שנשמרו, בלי לחץ ובלי השוואות.</p>
        <ul className="flex flex-col gap-3">
          {attempts.map((attempt) => (
            <li key={attempt.id} className="rounded-2xl bg-[var(--accent-soft)] p-4">
              <strong>{attempt.userName}</strong>
              <p>
                {attempt.status === "submitted" ? "הוגש" : "בתהליך"} ·{" "}
                {new Date(attempt.startedAt).toLocaleString("he-IL")}
              </p>
              {attempt.score != null ? (
                <p>
                  משוב תרגול: {attempt.score} מתוך {attempt.maxScore}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default function ParentPage() {
  return (
    <>
      <DemoBanner />
      <Suspense fallback={<div className="px-4 py-4">טוען...</div>}>
        <AppHeader />
      </Suspense>
      <Suspense fallback={<p className="px-4">טוען...</p>}>
        <ParentView />
      </Suspense>
    </>
  );
}
