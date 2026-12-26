import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/modules/auth/auth.schemas";
import { enforceAuthRateLimit, login } from "@/modules/auth/auth.service";
import {
  authErrorResponse,
  invalidJsonResponse,
  sameOriginRequiredResponse,
  validationErrorResponse,
} from "@/server/auth/auth-http";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/server/auth/session";
import { getClientAddress, isSameOriginRequest } from "@/server/auth/request-security";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return sameOriginRequiredResponse();

  try {
    await enforceAuthRateLimit("login", getClientAddress(request), 20, 15 * 60 * 1000);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return invalidJsonResponse();
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error.issues);

    const result = await login(parsed.data);
    const response = NextResponse.json(
      { success: true, message: "Signed in successfully.", data: { user: result.user } },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(SESSION_COOKIE_NAME, result.token, {
      ...SESSION_COOKIE_OPTIONS,
      ...(parsed.data.rememberMe
        ? {
            expires: result.expiresAt,
            maxAge: Math.floor((result.expiresAt.getTime() - Date.now()) / 1000),
          }
        : {}),
    });
    return response;
  } catch (error) {
    return authErrorResponse(error);
  }
}
