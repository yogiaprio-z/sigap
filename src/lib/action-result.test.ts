import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { fail, fieldErrorsOf, ok } from './action-result';

describe('ActionResult helpers', () => {
  it('returns successful results with or without data', () => {
    expect(ok()).toEqual({ ok: true, data: undefined });
    expect(ok({ id: 'activity-id' })).toEqual({ ok: true, data: { id: 'activity-id' } });
  });

  it('returns failed results with optional field errors', () => {
    expect(fail('Gagal menyimpan.')).toEqual({ ok: false, error: 'Gagal menyimpan.' });
    expect(fail('Data tidak valid.', { description: ['Minimal 10 karakter'] })).toEqual({
      ok: false,
      error: 'Data tidak valid.',
      fieldErrors: { description: ['Minimal 10 karakter'] },
    });
  });

  it('extracts Zod 4 field errors', () => {
    const schema = z.object({ description: z.string(), unit_id: z.string() });
    const result = schema.safeParse({ description: 1, unit_id: false });

    if (result.success) throw new Error('Expected schema validation to fail.');

    expect(fieldErrorsOf(result.error)).toEqual({
      description: ['Invalid input: expected string, received number'],
      unit_id: ['Invalid input: expected string, received boolean'],
    });
  });
});
