import 'server-only';

import type { CurrentUser } from './types';
import type { DemoRole } from './schemas';

type DemoEnvironment = {
  DEMO_OPERATOR_EMAIL?: string;
  DEMO_OPERATOR_PASSWORD?: string;
  DEMO_PROGRAMMER_EMAIL?: string;
  DEMO_PROGRAMMER_PASSWORD?: string;
};

type DemoCredentials = {
  email: string;
  password: string;
};

export function getAvailableDemoRoles(demoEnv: DemoEnvironment): DemoRole[] {
  const demoRoles: DemoRole[] = [];

  if (demoEnv.DEMO_OPERATOR_EMAIL && demoEnv.DEMO_OPERATOR_PASSWORD) {
    demoRoles.push('operator');
  }

  if (demoEnv.DEMO_PROGRAMMER_EMAIL && demoEnv.DEMO_PROGRAMMER_PASSWORD) {
    demoRoles.push('programmer');
  }

  return demoRoles;
}

export function getDemoCredentials(
  role: DemoRole,
  demoEnv: DemoEnvironment,
): DemoCredentials | null {
  const email = role === 'operator' ? demoEnv.DEMO_OPERATOR_EMAIL : demoEnv.DEMO_PROGRAMMER_EMAIL;
  const password =
    role === 'operator' ? demoEnv.DEMO_OPERATOR_PASSWORD : demoEnv.DEMO_PROGRAMMER_PASSWORD;

  if (!email || !password) return null;

  return { email, password };
}

export function isValidDemoAccount(
  profile: Pick<CurrentUser, 'is_demo' | 'role'>,
  role: DemoRole,
): boolean {
  return profile.is_demo && profile.role === role;
}
