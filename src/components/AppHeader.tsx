import Link from "next/link";
import { getCurrentUser, isParentUser } from "@/lib/auth/session";
import { SignOutButton } from "@/components/SignOutButton";

export async function AppHeader() {
  const user = await getCurrentUser();

  return (
    <header className="px-4 py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link href="/" className="text-xl font-black tracking-tight">
          Maya-Heb
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          {user ? (
            <>
              <Link className="btn btn-ghost" href="/practice">
                תרגול
              </Link>
              <Link className="btn btn-ghost" href="/history">
                היסטוריה
              </Link>
              {isParentUser(user) || user.demo ? (
                <Link className="btn btn-ghost" href="/parent">
                  מבט הורה
                </Link>
              ) : null}
              <span className="muted px-2">{user.name}</span>
              {user.demo ? null : <SignOutButton />}
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" href="/auth/sign-in">
                כניסה
              </Link>
              <Link className="btn btn-primary" href="/auth/sign-up">
                הרשמה
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
