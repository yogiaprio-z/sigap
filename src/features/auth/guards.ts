import 'server-only';

import { getCurrentUser } from './queries';
import type { CurrentUser } from './types';

type GuardResult =
  | { ok: true; user: CurrentUser }
  | { ok: false; error: string };

export async function requireUser(): Promise<GuardResult> {
  const user = await getCurrentUser();

  if (!user) return { ok: false, error: 'Sesi berakhir. Silakan masuk kembali.' };
  if (user.is_demo) return { ok: false, error: 'Akun demo hanya dapat melihat data.' };

  return { ok: true, user };
}

export async function requireRole(role: CurrentUser['role']): Promise<GuardResult> {
  const user = await getCurrentUser();

  if (!user) return { ok: false, error: 'Sesi berakhir. Silakan masuk kembali.' };
  if (user.role !== role) return { ok: false, error: 'Anda tidak memiliki akses.' };
  if (user.is_demo) return { ok: false, error: 'Akun demo hanya dapat melihat data.' };

  return { ok: true, user };
}
