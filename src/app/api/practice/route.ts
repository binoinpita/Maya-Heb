import { AuthRequiredError, requireUser } from "@/lib/auth/session";
import { isAuthConfigured, isProductionRuntime } from "@/lib/env";
import { createAttempt, listAttemptsForUser } from "@/lib/practice/store";

function unauthorized() {
  return Response.json({ error: "נדרשת התחברות" }, { status: 401 });
}

function productionGuard() {
  if (isProductionRuntime() && !isAuthConfigured()) {
    return Response.json({ error: "Neon Auth is required in production" }, { status: 503 });
  }
  return null;
}

export async function GET() {
  const blocked = productionGuard();
  if (blocked) return blocked;
  try {
    const user = await requireUser();
    const attempts = await listAttemptsForUser(user.id);
    return Response.json({ attempts });
  } catch (error) {
    if (error instanceof AuthRequiredError) return unauthorized();
    throw error;
  }
}

export async function POST(request: Request) {
  const blocked = productionGuard();
  if (blocked) return blocked;
  try {
    const user = await requireUser();
    const body = (await request.json().catch(() => ({}))) as { timerEnabled?: boolean };
    const attempt = await createAttempt(user, Boolean(body.timerEnabled));
    return Response.json({ attempt });
  } catch (error) {
    if (error instanceof AuthRequiredError) return unauthorized();
    throw error;
  }
}
