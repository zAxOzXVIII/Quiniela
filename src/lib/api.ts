import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";
import { PredictionError } from "@/lib/predictions";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof AuthError) {
    return jsonError(error.message, 401);
  }

  if (error instanceof PredictionError) {
    return jsonError(error.message, error.status);
  }

  console.error(error);
  return jsonError("Error interno del servidor.", 500);
}
