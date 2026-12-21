'use client';

import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { CurrentUser } from '@/features/auth/types';

import { Sidebar } from './sidebar';
import { UserMenu } from './user-menu';

type MobileNavProps = {
  user: CurrentUser;
};

const routeTitles = [
  ['/dashboard', 'Dasbor'],
  ['/work-logs', 'Aktivitas'],
  ['/issues', 'Kendala'],
  ['/calendar', 'Kalender'],
  ['/tasks', 'To-Do'],
  ['/notes', 'Catatan'],
  ['/coordinations', 'Koordinasi'],
  ['/module-analyses', 'Analisis modul'],
  ['/settings', 'Pengaturan'],
] as const;

export function MobileNav({ user }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = routeTitles.find(
    ([href]) => pathname === href || pathname.startsWith(`${href}/`),
  )?.[1] ?? 'SIGAP';

  return (
    <header className="flex h-12 min-w-0 items-center justify-between gap-2 border-b border-border bg-background px-2 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="size-10" aria-label="Buka menu">
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(288px,85vw)] p-0" showCloseButton>
            <SheetTitle className="sr-only">Navigasi utama</SheetTitle>
            <Sidebar user={user} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <p className="min-w-0 flex-1 truncate text-sm font-medium leading-5">{title}</p>
        <UserMenu user={user} compact />
    </header>
  );
}
