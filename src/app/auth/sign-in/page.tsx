"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthError } from "@neon/auth/next";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await authClient.signIn.email({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      router.push("/practice");
    } catch (err) {
      if (isAuthError(err) && err.code === "invalid_credentials") {
        setError("האימייל או הסיסמה לא מתאימים. אפשר לנסות שוב ברוגע.");
      } else {
        setError("לא הצלחנו להיכנס כרגע. בדקו את הפרטים ונסו שוב.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4">
      <form className="card flex flex-col gap-4 p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-black">כניסה ל־Maya-Heb</h1>
        <label className="flex flex-col gap-1">
          אימייל
          <input className="field" name="email" type="email" required />
        </label>
        <label className="flex flex-col gap-1">
          סיסמה
          <input className="field" name="password" type="password" required />
        </label>
        {error ? <p className="text-[#8a4b2f]">{error}</p> : null}
        <button className="btn btn-primary" disabled={pending} type="submit">
          {pending ? "נכנסים..." : "כניסה"}
        </button>
        <Link className="muted text-center" href="/auth/sign-up">
          עדיין אין חשבון? להרשמה
        </Link>
      </form>
    </main>
  );
}
