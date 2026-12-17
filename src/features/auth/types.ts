import type { Database } from '@/types/database';

export type CurrentUser = {
  id: string;
  email: string;
  full_name: string;
  role: Database['public']['Enums']['user_role'];
  is_demo: boolean;
};
