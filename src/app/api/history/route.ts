import { AuthRequiredError, isParentUser, requireUser } from "@/lib/auth/session";
import { isAuthConfigured, isProductionRuntime } from "@/lib/env";
import { listAttemptsForParent, listAttemptsForUser } from "@/lib/practice/store";

export async function GET(request: Request) {
  if (isProductionRuntime() && !isAuthConfigured()) {
    return Response.json({ error: "Neon Auth is required in production" }, { status: 503 });
  }
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const parentView = url.searchParams.get("parent") === "1";
    if (parentView) {
      if (!isParentUser(user) && !user.demo) {
        return Response.json({ error: "אין הרשאה לתצוגת הורה" }, { status: 403 });
      }
      const attempts = user.demo
        ? await listAttemptsForUser(user.id)
        : await listAttemptsForParent();
      return Response.json({ attempts, parent: true });
    }
    const attempts = await listAttemptsForUser(user.id);
    return Response.json({ attempts, parent: false });
  } catch (error) {
    if (error instanceof AuthRequiredError) {
      return Response.json({ error: "נדרשת התחברות" }, { status: 401 });
    }
    throw error;
  }
}
