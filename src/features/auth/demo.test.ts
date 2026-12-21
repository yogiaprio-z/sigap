import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { getAvailableDemoRoles, getDemoCredentials, isValidDemoAccount } from './demo';
import type { DemoRole } from './schemas';

type DemoEnvironment = Parameters<typeof getAvailableDemoRoles>[0];

function makeDemoEnvironment(overrides: Partial<DemoEnvironment> = {}): DemoEnvironment {
  return {
    DEMO_OPERATOR_EMAIL: undefined,
    DEMO_OPERATOR_PASSWORD: undefined,
    DEMO_PROGRAMMER_EMAIL: undefined,
    DEMO_PROGRAMMER_PASSWORD: undefined,
    ...overrides,
  };
}

describe('getAvailableDemoRoles', () => {
  it('returns no roles when all demo environment variables are empty', () => {
    expect(getAvailableDemoRoles(makeDemoEnvironment())).toEqual([]);
  });

  it('returns operator when its email and password are both configured', () => {
    const demoEnv = makeDemoEnvironment({
      DEMO_OPERATOR_EMAIL: 'configured',
      DEMO_OPERATOR_PASSWORD: 'configured',
    });

    expect(getAvailableDemoRoles(demoEnv)).toEqual(['operator']);
  });

  it('returns programmer when its email and password are both configured', () => {
    const demoEnv = makeDemoEnvironment({
      DEMO_PROGRAMMER_EMAIL: 'configured',
      DEMO_PROGRAMMER_PASSWORD: 'configured',
    });

    expect(getAvailableDemoRoles(demoEnv)).toEqual(['programmer']);
  });

  it('returns both roles when both credential pairs are configured', () => {
    const demoEnv = makeDemoEnvironment({
      DEMO_OPERATOR_EMAIL: 'configured',
      DEMO_OPERATOR_PASSWORD: 'configured',
      DEMO_PROGRAMMER_EMAIL: 'configured',
      DEMO_PROGRAMMER_PASSWORD: 'configured',
    });

    expect(getAvailableDemoRoles(demoEnv)).toEqual(['operator', 'programmer']);
  });

  it.each([
    { DEMO_OPERATOR_EMAIL: 'configured' },
    { DEMO_OPERATOR_PASSWORD: 'configured' },
    { DEMO_PROGRAMMER_EMAIL: 'configured' },
    { DEMO_PROGRAMMER_PASSWORD: 'configured' },
  ])('ignores an incomplete credential pair', (overrides) => {
    expect(getAvailableDemoRoles(makeDemoEnvironment(overrides))).toEqual([]);
  });
});

describe('getDemoCredentials', () => {
  it('returns the configured credentials for a role on the server', () => {
    const demoEnv = makeDemoEnvironment({
      DEMO_OPERATOR_EMAIL: 'configured',
      DEMO_OPERATOR_PASSWORD: 'configured',
    });

    expect(getDemoCredentials('operator', demoEnv)).toEqual({
      email: 'configured',
      password: 'configured',
    });
  });

  it('returns null for a role with an incomplete credential pair', () => {
    const demoEnv = makeDemoEnvironment({ DEMO_OPERATOR_EMAIL: 'configured' });

    expect(getDemoCredentials('operator', demoEnv)).toBeNull();
  });
});

describe('isValidDemoAccount', () => {
  it('accepts a demo account whose role matches', () => {
    const role: DemoRole = 'operator';

    expect(isValidDemoAccount({ is_demo: true, role }, role)).toBe(true);
  });

  it('rejects an account that is not marked as demo', () => {
    expect(isValidDemoAccount({ is_demo: false, role: 'operator' }, 'operator')).toBe(false);
  });

  it('rejects a demo account with a different role', () => {
    expect(isValidDemoAccount({ is_demo: true, role: 'programmer' }, 'operator')).toBe(false);
  });
});
