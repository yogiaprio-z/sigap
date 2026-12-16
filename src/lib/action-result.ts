import { z } from 'zod';

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export function ok(): ActionResult<void>;
export function ok<T>(data: T): ActionResult<T>;
export function ok<T>(data?: T): ActionResult<T | void> {
  if (data === undefined) return { ok: true, data: undefined };

  return { ok: true, data };
}

export function fail(error: string, fieldErrors?: Record<string, string[]>): ActionResult<never> {
  if (fieldErrors === undefined) return { ok: false, error };

  return { ok: false, error, fieldErrors };
}

export function fieldErrorsOf(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(z.flattenError(error).fieldErrors)) {
    if (isStringArray(messages)) fieldErrors[field] = messages;
  }

  return fieldErrors;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((message: unknown) => typeof message === 'string');
}
