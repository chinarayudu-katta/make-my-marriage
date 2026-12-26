import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { logout } from "@/modules/auth/auth.service";
import { authErrorResponse, sameOriginRequiredResponse } from "@/server/auth/auth-http";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/server/auth/session";
import { isSameOriginRequest } from "@/server/auth/request-security";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return sameOriginRequiredResponse();

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) await logout(token);

    const response = NextResponse.json(
      { success: true, message: "Signed out successfully.", data: null },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      ...SESSION_COOKIE_OPTIONS,
      expires: new Date(0),
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return authErrorResponse(error);
  }
}
