import { redirect } from 'next/navigation';

import { LoginForm } from '@/features/auth/components/login-form';
import { getCurrentUser } from '@/features/auth/queries';

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) redirect(user.role === 'operator' ? '/dashboard' : '/issues');

  return (
    <main>
      <section>
        <p>SIGAP</p>
        <p>Catatan kerja operator SIMRS rumah sakit.</p>
        <p>Aktivitas harian, kendala untuk programmer, dan ekspor Excel.</p>
      </section>
      <section>
        <h1>Masuk</h1>
        <LoginForm />
      </section>
    </main>
  );
}
