import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

export const demoRoleSchema = z.enum(['operator', 'programmer']);

export type LoginInput = z.infer<typeof loginSchema>;
export type DemoRole = z.infer<typeof demoRoleSchema>;
