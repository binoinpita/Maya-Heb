"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await authClient.signUp.email({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      router.push("/practice");
    } catch {
      setError("לא הצלחנו ליצור חשבון. אפשר לנסות אימייל אחר או סיסמה ארוכה יותר.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4">
      <form className="card flex flex-col gap-4 p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-black">הרשמה לתרגול</h1>
        <p className="muted">אפשר לפתוח חשבון למאיה, וגם חשבון להורה אם רוצים מבט על ההיסטוריה.</p>
        <label className="flex flex-col gap-1">
          שם
          <input className="field" name="name" type="text" required placeholder="מאיה" />
        </label>
        <label className="flex flex-col gap-1">
          אימייל
          <input className="field" name="email" type="email" required />
        </label>
        <label className="flex flex-col gap-1">
          סיסמה
          <input className="field" name="password" type="password" required minLength={8} />
        </label>
        {error ? <p className="text-[#8a4b2f]">{error}</p> : null}
        <button className="btn btn-primary" disabled={pending} type="submit">
          {pending ? "יוצרים חשבון..." : "הרשמה"}
        </button>
        <Link className="muted text-center" href="/auth/sign-in">
          כבר יש חשבון? לכניסה
        </Link>
      </form>
    </main>
  );
}
