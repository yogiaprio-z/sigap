'use client';

import { ChevronDown, LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { logout } from '@/features/auth/actions';
import type { CurrentUser } from '@/features/auth/types';

import { ThemeToggle } from './theme-toggle';

type UserMenuProps = {
  user: CurrentUser;
  compact?: boolean;
};

function roleLabel(role: CurrentUser['role']): string {
  return role === 'operator' ? 'Operator' : 'Programmer';
}

function LogoutButton() {
  return (
    <form
      action={async () => {
        await logout();
      }}
    >
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        className="h-10 w-full justify-start gap-2 px-2 md:h-9"
      >
        <LogOut aria-hidden="true" />
        Keluar
      </Button>
    </form>
  );
}

export function UserMenu({ user, compact = false }: UserMenuProps) {
  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="h-10 max-w-[160px] gap-1 px-2 md:h-9"
            aria-label={`Menu pengguna ${user.full_name}`}
          >
            <span className="truncate text-sm">{user.full_name}</span>
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate font-medium text-foreground">{user.full_name}</span>
            <span className="block text-xs leading-4 text-muted-foreground">
              {roleLabel(user.role)}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="px-1 py-1">
            <ThemeToggle />
          </div>
          <div className="px-1">
            <LogoutButton />
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-2 min-w-0 px-2">
        <p className="truncate text-sm font-medium leading-5">{user.full_name}</p>
        <p className="text-xs leading-4 text-muted-foreground">{roleLabel(user.role)}</p>
      </div>
      <div className="space-y-1">
        <ThemeToggle />
        <LogoutButton />
      </div>
    </div>
  );
}
