import { isAuthConfigured, isDatabaseConfigured, isDemoMode } from "@/lib/env";

export async function GET() {
  return Response.json({
    ok: true,
    app: "Maya-Heb",
    authConfigured: isAuthConfigured(),
    databaseConfigured: isDatabaseConfigured(),
    demoMode: isDemoMode(),
    time: new Date().toISOString(),
  });
}
