import 'server-only';

import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  DEMO_OPERATOR_EMAIL: z.string().min(1).optional(),
  DEMO_OPERATOR_PASSWORD: z.string().min(1).optional(),
  DEMO_PROGRAMMER_EMAIL: z.string().min(1).optional(),
  DEMO_PROGRAMMER_PASSWORD: z.string().min(1).optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const invalidVariables = parsedEnv.error.issues.map((issue) => issue.path.join('.'));
  throw new Error(`Missing or invalid environment variable: ${invalidVariables.join(', ')}`);
}

export const env = parsedEnv.data;
