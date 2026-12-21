'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-10 justify-start gap-2 px-2 md:h-9"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={`Ganti ke tema ${isDark ? 'terang' : 'gelap'}`}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      <span>Tema {isDark ? 'terang' : 'gelap'}</span>
    </Button>
  );
}
