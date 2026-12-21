'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useActionState, useEffect, startTransition } from 'react';
import { useForm } from 'react-hook-form';

import { login, loginAsDemo } from '@/features/auth/actions';
import type { ActionResult } from '@/lib/action-result';

import { loginSchema } from '../schemas';
import type { DemoRole, LoginInput } from '../schemas';

const LOGIN_FIELDS: Array<keyof LoginInput> = ['email', 'password'];

type LoginFormProps = {
  demoRoles: DemoRole[];
};

export function LoginForm({ demoRoles }: LoginFormProps) {
  const [actionState, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    login,
    null,
  );
  const [demoActionState, demoFormAction, isDemoPending] = useActionState<
    ActionResult | null,
    FormData
  >(loginAsDemo, null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!actionState || actionState.ok || !actionState.fieldErrors) return;

    for (const field of LOGIN_FIELDS) {
      const message = actionState.fieldErrors[field]?.[0];
      if (message) setError(field, { type: 'server', message });
    }
  }, [actionState, setError]);

  const onSubmit = (input: LoginInput) => {
    if (isPending) return;

    const formData = new FormData();
    formData.set('email', input.email);
    formData.set('password', input.password);

    startTransition(() => formAction(formData));
  };

  const actionError = actionState && !actionState.ok ? actionState.error : null;
  const demoActionError =
    demoActionState && !demoActionState.ok ? demoActionState.error : null;

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email')}
        />
        {errors.email?.message ? (
          <p id="email-error" role="alert">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password">Kata sandi</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          {...register('password')}
        />
        {errors.password?.message ? (
          <p id="password-error" role="alert">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {actionError ? <p role="alert">{actionError}</p> : null}

      <button type="submit" disabled={isPending} aria-busy={isPending}>
        {isPending ? 'Memproses…' : 'Masuk'}
      </button>
      <p role="status" aria-live="polite">
        {isPending ? 'Sedang masuk.' : ''}
      </p>

      </form>

      {demoRoles.length > 0 ? (
        <section aria-labelledby="demo-login-heading">
          <h2 id="demo-login-heading">Coba tanpa akun</h2>
          {demoRoles.map((role) => (
            <form action={demoFormAction} key={role}>
              <input type="hidden" name="role" value={role} />
              <button type="submit" disabled={isDemoPending} aria-busy={isDemoPending}>
                {isDemoPending
                  ? 'Memproses…'
                  : `Demo sebagai ${role === 'operator' ? 'operator' : 'programmer'}`}
              </button>
            </form>
          ))}
          <p>Data fiktif, hanya dibaca.</p>
          {demoActionError ? <p role="alert">{demoActionError}</p> : null}
          <p role="status" aria-live="polite">
            {isDemoPending ? 'Sedang masuk ke akun demo.' : ''}
          </p>
        </section>
      ) : null}
    </>
  );
}
