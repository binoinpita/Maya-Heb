import { isAuthConfigured, isProductionRuntime } from "@/lib/env";
import { getAuth } from "@/lib/auth/server";

function unavailable() {
  return Response.json(
    {
      error: isProductionRuntime()
        ? "Neon Auth is required in production"
        : "Neon Auth is not configured locally",
    },
    { status: 503 },
  );
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return unavailable();
  return getAuth().handler().GET(request, context);
}

export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return unavailable();
  return getAuth().handler().POST(request, context);
}

export async function PUT(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return unavailable();
  return getAuth().handler().PUT(request, context);
}

export async function PATCH(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return unavailable();
  return getAuth().handler().PATCH(request, context);
}

export async function DELETE(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!isAuthConfigured()) return unavailable();
  return getAuth().handler().DELETE(request, context);
}
