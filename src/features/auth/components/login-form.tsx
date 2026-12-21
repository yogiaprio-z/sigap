'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useActionState, useEffect, startTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    <div className="w-full max-w-[360px]">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="h-10 md:h-9"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email?.message ? (
            <p id="email-error" className="text-xs leading-4 text-destructive" role="alert">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            className="h-10 md:h-9"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
          {errors.password?.message ? (
            <p id="password-error" className="text-xs leading-4 text-destructive" role="alert">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {actionError ? (
          <p className="text-sm leading-5 text-destructive" role="alert">
            {actionError}
          </p>
        ) : null}

        <Button type="submit" className="h-10 w-full md:h-9" disabled={isPending} aria-busy={isPending}>
          {isPending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          Masuk
        </Button>
      </form>

      {demoRoles.length > 0 ? (
        <section className="mt-6 border-t border-border pt-6" aria-labelledby="demo-login-heading">
          <h2 id="demo-login-heading" className="text-[15px] font-semibold leading-[22px]">
            Coba tanpa akun
          </h2>
          <div className="mt-4 space-y-2">
            {demoRoles.map((role) => (
              <form action={demoFormAction} key={role}>
                <input type="hidden" name="role" value={role} />
                <Button
                  type="submit"
                  variant="outline"
                  className="h-10 w-full md:h-9"
                  disabled={isDemoPending}
                  aria-busy={isDemoPending}
                >
                  {isDemoPending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
                  Demo sebagai {role === 'operator' ? 'operator' : 'programmer'}
                </Button>
              </form>
            ))}
          </div>
          <p className="mt-3 text-xs leading-4 text-muted-foreground">Data fiktif, hanya dibaca.</p>
          {demoActionError ? (
            <p className="mt-3 text-sm leading-5 text-destructive" role="alert">
              {demoActionError}
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
