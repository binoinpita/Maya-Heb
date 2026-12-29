import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { getCurrentUser } from "@/lib/auth/session";

async function HomeActions() {
  const user = await getCurrentUser();
  return (
    <div className="flex flex-wrap gap-3">
      {user ? (
        <Link className="btn btn-primary" href="/practice">
          להתחיל תרגול רגוע
        </Link>
      ) : (
        <>
          <Link className="btn btn-primary" href="/auth/sign-up">
            ליצור חשבון לתרגול
          </Link>
          <Link className="btn btn-secondary" href="/auth/sign-in">
            כבר יש לי חשבון
          </Link>
        </>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <DemoBanner />
      <Suspense fallback={<div className="px-4 py-4">טוען...</div>}>
        <AppHeader />
      </Suspense>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-12">
        <section className="card p-6 md:p-10">
          <p className="muted mb-2">לקראת מבחן תנופה · עברית</p>
          <h1 className="mb-4 text-3xl font-black md:text-5xl">היי מאיה, מתרגלים ברוגע.</h1>
          <p className="mb-6 max-w-2xl text-lg leading-8">
            זה תרגול של 90 דקות, עם שעון אופציונלי. קוראים קטעים קצרים, מסמנים
            שאלות בכוכבית, וחוזרים אליהן בסוף. אין כאן מצב של כישלון — רק תרגול
            ואסטרטגיות מהדף שלפני המבחן.
          </p>
          <Suspense fallback={<p>טוען...</p>}>
            <HomeActions />
          </Suspense>
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          {[
            ["לפני שמתחילים", "כותרות, איורים, טבלאות וחלוקת זמן."],
            ["כשקוראים", "קוראים פעמיים, ומחפשים רמז ליד מילה לא מוכרת."],
            ["כשעונים", "קוראים את כל 4 האפשרויות, ובשאלת הסבירו כותבים כי..."],
            ["לפני שמגישים", "בודקים שאלות ריקות, כוכביות, וביקשו שתיים?"],
          ].map(([title, text]) => (
            <article key={title} className="card p-5">
              <h2 className="mb-2 text-xl font-bold">{title}</h2>
              <p className="muted leading-7">{text}</p>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
