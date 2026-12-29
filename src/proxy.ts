import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAuthConfigured, isProductionRuntime } from "@/lib/env";
import { getAuth } from "@/lib/auth/server";

const PUBLIC_PATHS = [
  "/",
  "/auth/sign-in",
  "/auth/sign-up",
  "/api/health",
  "/api/auth",
  "/api/practice",
  "/api/history",
];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)),
  );
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isAuthConfigured()) {
    if (isProductionRuntime() && !isPublic(pathname) && pathname !== "/api/health") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Neon Auth is required in production" },
          { status: 503 },
        );
      }
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }
    return NextResponse.next();
  }

  return getAuth().middleware({
    loginUrl: "/auth/sign-in",
    publicRoutes: PUBLIC_PATHS,
  })(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
