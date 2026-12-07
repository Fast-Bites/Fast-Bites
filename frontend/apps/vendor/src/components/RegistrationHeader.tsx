import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import Button from '@/components/Button';
import {
  registrationPageXBleedClassName,
} from '@/components/RegistrationPageShell';

/** Space between the Next button and the bottom of the screen — try pb-8, pb-10, pb-12, pb-16 */
export const registrationNextBottomSpacingClassName = 'pb-10 max-[500px]:pb-6';

export const registrationStepFooterClassName = `mt-auto shrink-0 pt-6 ${registrationNextBottomSpacingClassName}`;

/** Fixed bottom Next button with no separate background panel. */
export const registrationStickyStepFooterClassName = [
  'shrink-0',
  'registration-next-footer',
  registrationNextBottomSpacingClassName,
].join(' ');

/**
 * Touches the mixed-color background parent left/right edges
 * (bleeds past the content side margin). `mb-6` lifts the line from Next.
 */
export const registrationStickyStepFooterDividerClassName = [
  registrationPageXBleedClassName,
  'mb-6 w-auto border-gray-400',
].join(' ');
export const registrationPageHeaderClassName = 'text-left';

export const registrationPageTitleClassName =
  'text-xl font-bold leading-tight text-vendor-text max-[500px]:text-lg';

export const registrationPageSubtitleClassName =
  'mt-1 text-sm text-vendor-muted/70 max-[500px]:text-xs';

export const registrationStepperClassName =
  'grid w-full grid-cols-4 gap-1.5';

export const registrationStepCircleActiveClassName =
  'h-1 rounded-full bg-primary';

export const registrationStepCircleClassName =
  'h-1 rounded-full bg-vendor-border';

export const registrationSectionTitleClassName =
  'text-xl font-bold text-gray-900 max-[500px]:text-lg';

export const registrationSectionDescriptionClassName =
  'text-sm text-gray-600 max-[500px]:text-[13px]';

export const registrationSectionDividerClassName =
  'mt-1 mb-4 border-gray-400 max-[500px]:mb-3';

export const registrationTextLinkClassName =
  'text-xs font-normal text-blue-600 underline-offset-2 hover:underline';

export function RegistrationTextLink({
  children,
  onClick,
  className,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        registrationTextLinkClassName,
        disabled ? 'cursor-not-allowed text-gray-400 hover:no-underline' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </button>
  );
}

interface RegistrationStepperProps {
  activeStep: number;
  totalSteps?: number;
}

export function RegistrationStepper({ activeStep, totalSteps = 4 }: RegistrationStepperProps) {
  const steps = Array.from({ length: totalSteps }, (_, index) => index + 1);

  return (
    <div className={registrationStepperClassName}>
      {steps.map((step) => (
        <div
          key={step}
          className={
            step <= activeStep
              ? registrationStepCircleActiveClassName
              : registrationStepCircleClassName
          }
        />
      ))}
    </div>
  );
}

export function RegistrationSkipButton({
  onClick,
  children = 'Skip',
}: {
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-normal text-gray-900 transition-opacity hover:opacity-80"
    >
      {children}
    </button>
  );
}

/** Simple text-style back control (←) matching Skip placement. */
export function RegistrationBackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back"
      className="text-lg font-normal leading-none text-gray-900 transition-opacity hover:opacity-80"
    >
      ←
    </button>
  );
}

interface RegistrationPageTitleProps {
  title: string;
  subtitle: string;
  className?: string;
}

/** Page title + subtitle only (no stepper) — used on documentation and post-registration screens. */
export function RegistrationPageTitle({ title, subtitle, className }: RegistrationPageTitleProps) {
  return (
    <div className={[registrationPageHeaderClassName, className].filter(Boolean).join(' ')}>
      <h1 className={registrationPageTitleClassName}>{title}</h1>
      <p className={registrationPageSubtitleClassName}>{subtitle}</p>
    </div>
  );
}

interface RegistrationPageHeaderProps {
  title: string;
  subtitle: string;
  activeStep: number;
  totalSteps?: number;
  onBack: () => void;
}

export function RegistrationPageHeader({
  title,
  subtitle,
  activeStep,
  totalSteps = 4,
  onBack,
}: RegistrationPageHeaderProps) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90"
        >
          <ChevronLeft size={16} className="size-4 sm:size-5" />
        </button>
        <span className="text-[9px] font-medium text-vendor-muted">
          Step {activeStep} of {totalSteps}
        </span>
      </div>
      <RegistrationStepper activeStep={activeStep} totalSteps={totalSteps} />
      <RegistrationPageTitle title={title} subtitle={subtitle} className="mt-4" />
    </div>
  );
}

interface RegistrationSectionHeaderProps {
  title: string;
  description: string;
}

export function RegistrationSectionHeader({ title, description }: RegistrationSectionHeaderProps) {
  return (
    <>
      <h2 className={registrationSectionTitleClassName}>{title}</h2>
      <p className={registrationSectionDescriptionClassName}>{description}</p>
      <hr className={registrationSectionDividerClassName} />
    </>
  );
}

interface RegistrationStepFooterProps {
  onNext: () => void;
  label?: string;
  disabled?: boolean;
  /** Pin to the bottom of a fillViewport shell; list content scrolls above it. */
  sticky?: boolean;
  /** Top divider matching the page column width (e.g. only after a Menu Setup option is chosen). */
  showDivider?: boolean;
  children?: ReactNode;
  afterButton?: ReactNode;
  icon?: string;
  iconSize?: string;
  iconClassName?: string;
}

export function RegistrationStepFooter({
  onNext,
  label = 'Next',
  disabled = false,
  sticky = false,
  showDivider = false,
  children,
  afterButton,
  icon,
  iconSize = 'size-4',
  iconClassName,
}: RegistrationStepFooterProps) {
  return (
    <div
      className={sticky ? registrationStickyStepFooterClassName : registrationStepFooterClassName}
    >
      {sticky && showDivider ? (
        <hr className={registrationStickyStepFooterDividerClassName} />
      ) : sticky ? (
        <div className="pt-3" />
      ) : null}
      {children}
      <Button
        type="button"
        variant="primary"
        onClick={onNext}
        disabled={disabled}
        icon={icon}
        iconClassName={iconClassName}
        iconSize={iconSize}
        className="registration-next-button"
      >
        {label}
      </Button>
      {afterButton}
    </div>
  );
}
