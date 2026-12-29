import { AuthRequiredError, requireUser } from "@/lib/auth/session";
import { isAuthConfigured, isProductionRuntime } from "@/lib/env";
import {
  getAttemptForUser,
  saveAttemptProgress,
  submitAttempt,
  type StoredAnswer,
} from "@/lib/practice/store";

function unauthorized() {
  return Response.json({ error: "נדרשת התחברות" }, { status: 401 });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (isProductionRuntime() && !isAuthConfigured()) {
    return Response.json({ error: "Neon Auth is required in production" }, { status: 503 });
  }
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const attempt = await getAttemptForUser(id, user.id);
    if (!attempt) {
      return Response.json({ error: "התרגול לא נמצא" }, { status: 404 });
    }
    return Response.json({ attempt });
  } catch (error) {
    if (error instanceof AuthRequiredError) return unauthorized();
    throw error;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (isProductionRuntime() && !isAuthConfigured()) {
    return Response.json({ error: "Neon Auth is required in production" }, { status: 503 });
  }
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = (await request.json()) as {
      remainingSeconds?: number;
      elapsedSeconds?: number;
      checklist?: Record<string, boolean>;
      answers?: StoredAnswer[];
      submit?: boolean;
    };

    if (body.submit) {
      const result = await submitAttempt(id, user, body);
      if (!result) {
        return Response.json({ error: "התרגול לא נמצא" }, { status: 404 });
      }
      return Response.json(result);
    }

    const attempt = await saveAttemptProgress(id, user, body);
    if (!attempt) {
      return Response.json({ error: "התרגול לא נמצא" }, { status: 404 });
    }
    return Response.json({ attempt });
  } catch (error) {
    if (error instanceof AuthRequiredError) return unauthorized();
    throw error;
  }
}
