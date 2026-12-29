import { createNeonAuth } from "@neon/auth/next/server";
import { isAuthConfigured } from "@/lib/env";

type NeonAuth = ReturnType<typeof createNeonAuth>;

let cached: NeonAuth | null = null;

export function getAuth(): NeonAuth {
  if (!isAuthConfigured()) {
    throw new Error("Neon Auth is not configured");
  }
  if (!cached) {
    cached = createNeonAuth({
      baseUrl: process.env.NEON_AUTH_BASE_URL!,
      cookies: {
        secret: process.env.NEON_AUTH_COOKIE_SECRET!,
      },
    });
  }
  return cached;
}
