import { isAuthSessionMissingError } from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/server';

import type { CurrentUser } from './types';

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data, error: authError } = await supabase.auth.getUser();

  if (authError && !isAuthSessionMissingError(authError)) {
    throw authError;
  }

  if (!data.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, role, is_demo')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) return null;

  return {
    id: data.user.id,
    email: data.user.email ?? '',
    full_name: profile.full_name,
    role: profile.role,
    is_demo: profile.is_demo,
  };
}
