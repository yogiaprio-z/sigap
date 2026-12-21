'use server';

import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/server';
import { fail, fieldErrorsOf, type ActionResult } from '@/lib/action-result';
import { env } from '@/lib/env';
import type { Database } from '@/types/database';

import { getDemoCredentials, isValidDemoAccount } from './demo';
import { getCurrentUser } from './queries';
import { demoRoleSchema, loginSchema } from './schemas';
import type { CurrentUser } from './types';

async function signOutRejectedDemo(supabase: SupabaseClient<Database>): Promise<ActionResult> {
  const { error } = await supabase.auth.signOut();

  if (error) console.error('loginAsDemo signOut failed', error.message);

  return fail('Akun demo tidak tersedia.');
}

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

export async function loginAsDemo(
  _previousState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsedRole = demoRoleSchema.safeParse(formData.get('role'));

  if (!parsedRole.success) return fail('Akun demo tidak tersedia.');

  const role = parsedRole.data;
  const credentials = getDemoCredentials(role, env);

  if (!credentials) return fail('Akun demo tidak tersedia.');

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword(credentials);

  if (signInError) return fail('Akun demo tidak tersedia.');

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    if (userError) console.error('loginAsDemo getUser failed', userError.message);
    return signOutRejectedDemo(supabase);
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, is_demo')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    console.error('loginAsDemo profile lookup failed', profileError.message);
    return signOutRejectedDemo(supabase);
  }

  if (!profile || !isValidDemoAccount(profile, role)) {
    return signOutRejectedDemo(supabase);
  }

  redirect(profile.role === 'operator' ? '/dashboard' : '/issues');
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
