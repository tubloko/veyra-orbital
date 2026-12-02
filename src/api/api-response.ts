import { logServerError } from '@/logging/log-server-error';

const headers = { 'Cache-Control': 'no-store' };

export function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
): Response {
  return jsonResponse({ error: { code, message, ...(fields && { fields }) } }, status);
}

export function internalErrorResponse(
  logContext: string,
  error: unknown,
  message: string,
): Response {
  logServerError(logContext, error);
  return errorResponse(500, 'internal_error', message);
}
