import { NextRequest, NextResponse } from "next/server";
import { signupSchema } from "@/modules/auth/auth.schemas";
import { enforceAuthRateLimit, signup } from "@/modules/auth/auth.service";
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
    await enforceAuthRateLimit("signup", getClientAddress(request), 10, 60 * 60 * 1000);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return invalidJsonResponse();
    }

    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error.issues);

    const result = await signup(parsed.data);
    const response = NextResponse.json(
      { success: true, message: "Account created successfully.", data: { user: result.user } },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(SESSION_COOKIE_NAME, result.token, {
      ...SESSION_COOKIE_OPTIONS,
      expires: result.expiresAt,
      maxAge: Math.floor((result.expiresAt.getTime() - Date.now()) / 1000),
    });
    return response;
  } catch (error) {
    return authErrorResponse(error);
  }
}
