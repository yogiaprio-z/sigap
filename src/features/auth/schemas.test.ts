import { describe, expect, it } from 'vitest';

import { loginSchema } from './schemas';

describe('loginSchema', () => {
  it('accepts a valid email and nonempty password', () => {
    expect(
      loginSchema.safeParse({
        email: 'operator@example.com',
        password: 'secret-password',
      }).success,
    ).toBe(true);
  });

  it.each([
    { email: 'invalid-email', password: 'secret-password' },
    { email: 'operator@example.com', password: '' },
    { email: '', password: 'secret-password' },
  ])('rejects invalid login input', (input) => {
    expect(loginSchema.safeParse(input).success).toBe(false);
  });
});
