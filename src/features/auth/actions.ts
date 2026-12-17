'use server';

import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { fail, fieldErrorsOf, type ActionResult } from '@/lib/action-result';

import { getCurrentUser } from './queries';
import { loginSchema } from './schemas';
import type { CurrentUser } from './types';

export async function login(
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return fail('Periksa kembali email dan kata sandi.', fieldErrorsOf(parsed.error));
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword(parsed.data);

  if (signInError) return fail('Email atau kata sandi salah.');

  let user: CurrentUser | null;

  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error('login profile lookup failed', error);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) console.error('login cleanup signOut failed', signOutError.message);

    return fail('Profil pengguna tidak dapat dimuat. Silakan coba lagi.');
  }

  if (!user) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) console.error('login cleanup signOut failed', signOutError.message);

    return fail('Profil pengguna tidak tersedia. Silakan coba lagi.');
  }

  redirect(user.role === 'operator' ? '/dashboard' : '/issues');
}

export async function logout(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('logout failed', error.message);
    return fail('Gagal keluar. Silakan coba lagi.');
  }

  redirect('/login');
}
