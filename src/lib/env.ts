export function isAuthConfigured(): boolean {
  const baseUrl = process.env.NEON_AUTH_BASE_URL ?? "";
  const secret = process.env.NEON_AUTH_COOKIE_SECRET ?? "";
  return baseUrl.startsWith("https://") && secret.length >= 32;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
}

export function isDemoMode(): boolean {
  return !isAuthConfigured() && !isProductionRuntime();
}

export function parentEmails(): string[] {
  return (process.env.PARENT_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}
