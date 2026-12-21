import type { ReactNode } from 'react';

import type { CurrentUser } from '@/features/auth/types';

import { DemoBanner } from './demo-banner';
import { MobileNav } from './mobile-nav';
import { Sidebar } from './sidebar';

type AppShellProps = {
  children: ReactNode;
  user: CurrentUser;
};

export function AppShell({ children, user }: AppShellProps) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 text-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Lewati ke konten
      </a>
      <DemoBanner isDemo={user.is_demo} />
      <div className="min-h-svh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <div className="hidden border-r border-border bg-muted lg:block">
          <div className="sticky top-0 h-svh">
            <Sidebar user={user} />
          </div>
        </div>
        <div className="min-w-0">
          <MobileNav user={user} />
          <main id="main-content" className="min-w-0 px-4 py-6 lg:px-6">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
