import { Moon, Sun } from 'lucide-react';
import type { VendorTheme } from '@/lib/vendorTheme';

export default function VendorThemeToggle({
  theme,
  onToggle,
}: {
  theme: VendorTheme;
  onToggle: () => void;
}) {
  const targetTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      title={`Switch to ${targetTheme} mode`}
      aria-label={`Switch to ${targetTheme} mode`}
      aria-pressed={theme === 'dark'}
      className={[
        'flex size-10 shrink-0 items-center justify-center rounded-full border shadow-sm transition',
        theme === 'dark'
          ? 'border-[#4a4a4a] bg-[#252525] text-white hover:bg-[#333333]'
          : 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
      ].join(' ')}
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
