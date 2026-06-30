import { NextResponse } from "next/server";
import { syncMatchesFromSoccersApi, SyncError } from "@/lib/sync";
import { SoccersApiError } from "@/lib/soccersapi/client";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return false;
  }

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const result = await syncMatchesFromSoccersApi();
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SyncError || error instanceof SoccersApiError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error(error);
    return NextResponse.json({ error: "Error al sincronizar." }, { status: 500 });
  }
}
