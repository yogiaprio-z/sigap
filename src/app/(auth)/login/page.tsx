import { redirect } from 'next/navigation';

import { getAvailableDemoRoles } from '@/features/auth/demo';
import { LoginForm } from '@/features/auth/components/login-form';
import { getCurrentUser } from '@/features/auth/queries';
import { env } from '@/lib/env';

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) redirect(user.role === 'operator' ? '/dashboard' : '/issues');

  const demoRoles = getAvailableDemoRoles(env);

  return (
    <main className="grid min-h-svh lg:grid-cols-[2fr_3fr]">
      <section className="hidden border-r border-border bg-muted p-6 lg:flex lg:flex-col lg:justify-between lg:p-8">
        <div>
          <p className="text-base font-semibold leading-6">SIGAP</p>
          <p className="mt-1 text-xs leading-4 text-muted-foreground">
            Catatan kerja operator SIMRS rumah sakit.
          </p>
        </div>
        <p className="max-w-prose text-sm leading-5 text-muted-foreground">
          Aktivitas harian, kendala untuk programmer, dan ekspor Excel.
        </p>
      </section>

      <section className="flex min-w-0 items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-[360px]">
          <p className="mb-6 text-xl font-semibold leading-7 lg:hidden">SIGAP</p>
          <h1 className="mb-6 text-xl font-semibold leading-7">Masuk</h1>
          <LoginForm demoRoles={demoRoles} />
        </div>
      </section>
    </main>
  );
}
