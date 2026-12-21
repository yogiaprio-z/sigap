import { logout } from '@/features/auth/actions';

type DemoBannerProps = {
  isDemo: boolean;
};

export function DemoBanner({ isDemo }: DemoBannerProps) {
  if (!isDemo) return null;

  return (
    <div className="flex h-9 items-center justify-between gap-3 bg-status-wait-bg px-4 text-[13px] leading-4 text-status-wait-fg">
      <p className="min-w-0 truncate">Mode demo. Data fiktif, hanya dibaca.</p>
      <form
        action={async () => {
          await logout();
        }}
        className="shrink-0"
      >
        <button
          type="submit"
          className="h-9 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Keluar
        </button>
      </form>
    </div>
  );
}
