import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { PracticeApp } from "@/components/PracticeApp";
import { getCurrentUser } from "@/lib/auth/session";

async function PracticeGate() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/sign-in");
  }
  return <PracticeApp />;
}

export default function PracticePage() {
  return (
    <>
      <DemoBanner />
      <Suspense fallback={<div className="px-4 py-4">טוען...</div>}>
        <AppHeader />
      </Suspense>
      <Suspense fallback={<p className="px-4">טוען תרגול...</p>}>
        <PracticeGate />
      </Suspense>
    </>
  );
}
