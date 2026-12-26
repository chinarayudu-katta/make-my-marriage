import { NextResponse } from "next/server";
import { AuthError } from "@/modules/auth/auth.service";

export function authErrorResponse(error: unknown): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { success: false, message: error.message, code: error.code },
      { status: error.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { success: false, message: "Something went wrong. Please try again.", code: "INTERNAL_ERROR" },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

export function sameOriginRequiredResponse(): NextResponse {
  return NextResponse.json(
    { success: false, message: "Request origin is not allowed.", code: "FORBIDDEN" },
    { status: 403, headers: { "Cache-Control": "no-store" } },
  );
}

export function invalidJsonResponse(): NextResponse {
  return NextResponse.json(
    { success: false, message: "Request body must be valid JSON.", code: "INVALID_JSON" },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}

export function validationErrorResponse(issues: Array<{ path: PropertyKey[]; message: string }>): NextResponse {
  return NextResponse.json(
    {
      success: false,
      message: "Validation failed.",
      errors: issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}
