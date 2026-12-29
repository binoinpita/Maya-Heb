import { isAuthConfigured, isDemoMode, isProductionRuntime, parentEmails } from "@/lib/env";
import { getAuth } from "@/lib/auth/server";

export type AppUser = {
  id: string;
  email: string;
  name: string;
  demo: boolean;
};

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isAuthConfigured()) {
    if (isProductionRuntime()) {
      return null;
    }
    if (isDemoMode()) {
      return {
        id: "demo-local-maya",
        email: "maya@demo.local",
        name: "מאיה",
        demo: true,
      };
    }
    return null;
  }

  try {
    const { data: session } = await getAuth().getSession();
    if (!session?.user) {
      return null;
    }
    return {
      id: session.user.id,
      email: session.user.email ?? "",
      name: session.user.name ?? "מאיה",
      demo: false,
    };
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthRequiredError();
  }
  return user;
}

export function isParentUser(user: AppUser): boolean {
  const allowed = parentEmails();
  if (allowed.length === 0) {
    return false;
  }
  return allowed.includes(user.email.toLowerCase());
}

export class AuthRequiredError extends Error {
  constructor() {
    super("נדרשת התחברות");
    this.name = "AuthRequiredError";
  }
}
