'use client';

import {
  AlertCircle,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  MessagesSquare,
  Settings,
  StickyNote,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createElement } from 'react';

import type { CurrentUser } from '@/features/auth/types';

import { UserMenu } from './user-menu';

type SidebarProps = {
  user: CurrentUser;
  onNavigate?: () => void;
};

const menuItems = [
  { href: '/dashboard', label: 'Dasbor', icon: LayoutDashboard, operatorOnly: true },
  { href: '/work-logs', label: 'Aktivitas', icon: ClipboardList, operatorOnly: true },
  { href: '/issues', label: 'Kendala', icon: AlertCircle, operatorOnly: false },
  { href: '/calendar', label: 'Kalender', icon: CalendarDays, operatorOnly: true },
  { href: '/tasks', label: 'To-Do', icon: ListChecks, operatorOnly: true },
  { href: '/notes', label: 'Catatan', icon: StickyNote, operatorOnly: true },
  { href: '/coordinations', label: 'Koordinasi', icon: MessagesSquare, operatorOnly: true },
  { href: '/module-analyses', label: 'Analisis modul', icon: FlaskConical, operatorOnly: true },
  { href: '/settings', label: 'Pengaturan', icon: Settings, operatorOnly: false },
] as const;

export function Sidebar({ user, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const visibleItems = menuItems.filter((item) => user.role === 'operator' || !item.operatorOnly);

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-muted text-foreground">
      <div className="px-4 pt-6 pb-4">
        <p className="text-base font-semibold leading-6">SIGAP</p>
        <p className="text-xs leading-4 text-muted-foreground">Catatan kerja operator SIMRS</p>
      </div>

      <nav aria-label="Navigasi utama" className="min-h-0 flex-1 px-2">
        <ul className="space-y-1">
          {visibleItems.map(({ href, label, icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`flex h-10 items-center gap-2 border-l-2 px-2 text-sm leading-5 transition-colors md:h-9 ${
                    active
                      ? 'border-primary bg-card font-medium text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  {createElement(icon, { className: 'size-4 shrink-0', 'aria-hidden': true })}
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <UserMenu user={user} />
      </div>
    </aside>
  );
}
