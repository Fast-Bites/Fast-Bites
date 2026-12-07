import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

export const formFieldWrapperClassName =
  'block space-y-[0.5rem] bg-transparent';

export const formLabelClassName =
  'text-[0.875rem] font-medium text-vendor-text';

export const formControlHeightClassName = 'h-[3rem]';
export const formFieldGroupClassName = 'space-y-[1rem]';

export const formInputClassName =
  `box-border ${formControlHeightClassName} w-full rounded-xl border border-vendor-border bg-vendor-input px-[0.75rem] text-[1rem] text-vendor-text outline-none transition placeholder:text-vendor-muted focus:border-primary`;

export const formTextareaClassName =
  `box-border ${formControlHeightClassName} w-full resize-none rounded-xl border border-vendor-border bg-vendor-input px-[0.75rem] py-[0.5rem] text-[1rem] text-vendor-text outline-none transition placeholder:text-vendor-muted focus:border-primary`;

export const formHintClassName = 'bg-transparent text-sm text-gray-400 max-[500px]:text-xs';

export const formLabelNoteClassName =
  'text-sm font-regular text-gray-400 max-[500px]:text-xs';

interface FormFieldProps {
  label: string;
  labelNote?: ReactNode;
  required?: boolean;
  children: ReactNode;
  hint?: ReactNode;
  className?: string;
}

export function FormField({
  label,
  labelNote,
  required = false,
  children,
  hint,
  className,
}: FormFieldProps) {
  return (
    <label
      className={[formFieldWrapperClassName, className].filter(Boolean).join(' ')}
    >
      {label ? (
        <span className={formLabelClassName}>
          {required ? (
            <span className="text-red-500" aria-hidden="true">
              *{' '}
            </span>
          ) : null}
          {label}
          {labelNote ? <span className={formLabelNoteClassName}> {labelNote}</span> : null}
        </span>
      ) : null}
      {children}
      {hint}
    </label>
  );
}

export function FormTextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={className ? `${formInputClassName} ${className}` : formInputClassName}
    />
  );
}

interface FormCurrencyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  currencySymbol?: string;
}

/** Price input with ₦ prefix separated by a light vertical divider. */
export function FormCurrencyInput({
  className,
  currencySymbol = '₦',
  ...props
}: FormCurrencyInputProps) {
  return (
    <div
      className={[
        `box-border ${formControlHeightClassName} flex w-full items-center overflow-hidden rounded-xl border border-vendor-border bg-vendor-input transition focus-within:border-primary`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="flex shrink-0 items-center px-[0.75rem] text-[1rem] text-vendor-muted" aria-hidden>
        {currencySymbol}
      </span>
      <span className="h-6 w-[2px] shrink-0 bg-gray-400" aria-hidden />
      <input
        {...props}
        type="text"
        inputMode="decimal"
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-[0.75rem] text-[1rem] text-vendor-text outline-none placeholder:text-vendor-muted"
      />
    </div>
  );
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

export function FormSelect({ className, children, value, ...props }: FormSelectProps) {
  const isPlaceholder = value === '' || value === undefined || value === null;

  return (
    <div className="relative">
      <select
        {...props}
        value={value}
        className={[
          formInputClassName,
          'appearance-none',
          isPlaceholder ? 'text-vendor-muted' : 'text-vendor-text',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-vendor-muted"
      />
    </div>
  );
}

interface FormFieldHintProps {
  children: ReactNode;
}

export function FormFieldHint({ children }: FormFieldHintProps) {
  return (
    <p className={formHintClassName} aria-live="polite">
      {children}
    </p>
  );
}
