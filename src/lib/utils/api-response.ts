import { NextResponse } from "next/server";
import { ZodError, ZodIssue } from "zod";

export function successResponse<T>(data: T, message?: string, status = 200) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function errorResponse(
  message: string,
  status = 400,
  errors?: Record<string, string[]> | ZodIssue[]
) {
  let normalizedErrors: Record<string, string[]> | undefined;
  if (errors) {
    if (Array.isArray(errors)) {
      const zodError = new ZodError(errors);
      normalizedErrors = zodError.flatten().fieldErrors as Record<string, string[]>;
    } else {
      normalizedErrors = errors;
    }
  }

  return NextResponse.json(
    {
      success: false,
      message,
      errors: normalizedErrors,
    },
    { status }
  );
}

export function unauthorizedResponse(message = "Unauthorized") {
  return errorResponse(message, 401);
}

export function forbiddenResponse(message = "Forbidden") {
  return errorResponse(message, 403);
}

export function notFoundResponse(message = "Not found") {
  return errorResponse(message, 404);
}

export function serverErrorResponse(message = "Internal server error") {
  return errorResponse(message, 500);
}
