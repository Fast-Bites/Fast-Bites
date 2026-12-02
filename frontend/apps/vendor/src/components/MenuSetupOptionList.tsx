import { ChevronRight } from 'lucide-react';
import VendorOnboardingIcon from '@/components/VendorOnboardingIcon';
import type { MenuSetupOptionId } from '@/lib/menuSetup';

export const menuSetupOptionListClassName =
  'flex flex-col gap-2.5 max-[500px]:gap-2';

export const menuSetupOptionIdleClassName =
  'w-full rounded-2xl border border-vendor-border bg-vendor-surface px-3 py-2.5 text-left text-sm font-semibold text-vendor-text transition-colors max-[500px]:px-2.5 max-[500px]:py-2';

export const menuSetupOptionActiveClassName =
  'w-full rounded-2xl border-2 border-primary bg-primary/10 px-3 py-2.5 text-left text-sm font-semibold text-vendor-text transition-colors max-[500px]:px-2.5 max-[500px]:py-2';

/** Horizontal gap around the divider (options ← gap → divider ← gap → upload box). */
export const menuSetupOptionsDividerClassName =
  'mx-6 w-px shrink-0 bg-gray-400 max-[500px]:mx-2.5';

/** Matches CompactUploadZone height so the divider lines up with the upload tile. */
export const menuSetupUploadMinHeightClassName =
  'min-h-[10rem] max-[500px]:min-h-[7.5rem]';

/** Grows/shrinks with the row; `min-w-0` lets the upload tile compress on narrow screens. */
export const menuSetupUploadColumnClassName = [
  'flex min-w-0 flex-1 items-stretch',
  menuSetupUploadMinHeightClassName,
].join(' ');

/** Caps preferred width but always allows shrinking below that. */
export const menuSetupUploadBoxClassName =
  'w-full min-w-0 max-w-[20rem] max-[500px]:max-w-[12.5rem]';

export const menuSetupOptionsRowClassName =
  'my-4 flex min-w-0 items-center gap-0 max-[500px]:my-3';

export const menuSetupOptionsListWrapClassName =
  'my-2 w-[42%] shrink-0 sm:w-48 max-[500px]:w-[min(42%,9.5rem)] max-[500px]:my-1';

export type MenuSetupOptionDef = {
  id: MenuSetupOptionId;
  label: string;
  description?: string;
  badge?: string;
};

interface MenuSetupOptionListProps {
  value: MenuSetupOptionId | null;
  options: readonly MenuSetupOptionDef[];
  onChange: (option: MenuSetupOptionId) => void;
}

/** Vertical option picker used on catalog setup (Scan / Upload / Create manually). */
const OPTION_ICONS: Record<MenuSetupOptionId, string> = {
  scan: 'scan-line.png',
  upload: 'upload.png',
  manual: 'pen-line.png',
};

export default function MenuSetupOptionList({ value, options, onChange }: MenuSetupOptionListProps) {
  return (
    <div className={menuSetupOptionListClassName} role="radiogroup" aria-label="Menu setup methods">
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={[
              'flex items-center gap-2.5',
              selected ? menuSetupOptionActiveClassName : menuSetupOptionIdleClassName,
            ].join(' ')}
          >
            <span
              className={[
                'flex size-11 shrink-0 items-center justify-center rounded-xl',
                selected ? 'bg-primary' : 'bg-vendor-subtle',
              ].join(' ')}
            >
              <VendorOnboardingIcon
                name={OPTION_ICONS[option.id]}
                size="md"
                inverted={selected}
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold">{option.label}</span>
                {option.badge ? (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-semibold text-accent-foreground">
                    {option.badge}
                  </span>
                ) : null}
              </span>
              {option.description ? (
                <span className="mt-0.5 block text-[9px] font-normal text-vendor-muted">
                  {option.description}
                </span>
              ) : null}
            </span>
            <ChevronRight className="size-4 shrink-0 text-primary" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
