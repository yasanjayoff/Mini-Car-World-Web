import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface FieldBaseProps {
  label: string;
  error?: string;
  hint?: string;
  success?: boolean;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldBaseProps {
  prefix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, success, id, className, prefix, required, ...rest },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const input = (
    <input
      ref={ref}
      id={fieldId}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : hint ? hintId : undefined}
      className={cn(
        'h-11 w-full rounded-xl border bg-surfaceWhite px-3.5 text-sm text-charcoal placeholder:text-charcoal/45 transition-colors disabled:bg-lightGrey disabled:text-mutedInk',
        prefix && 'pl-20',
        error
          ? 'border-red-500 focus-visible:ring-2 focus-visible:ring-red-500'
          : success
            ? 'border-emerald-500 focus:border-emerald-600'
            : 'border-charcoal/20 focus:border-neonPinkStrong',
        className,
      )}
      {...rest}
    />
  );

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-charcoal">
        {label}
        {required && <span className="ml-1 text-red-600 dark:text-red-400">*</span>}
      </label>
      {prefix ? (
        <div className="relative">
          {input}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-medium text-charcoal/70"
          >
            {prefix}
          </span>
        </div>
      ) : (
        input
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-charcoal/65">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldBaseProps {
  options: SelectOption[];
  placeholderOption?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, success, options, placeholderOption, id, className, required, ...rest },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-charcoal">
        {label}
        {required && <span className="ml-1 text-red-600 dark:text-red-400">*</span>}
      </label>
      <select
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-11 w-full rounded-xl border bg-surfaceWhite px-3.5 text-sm text-charcoal transition-colors disabled:bg-lightGrey disabled:text-mutedInk',
          error
            ? 'border-red-500'
            : success
              ? 'border-emerald-500 focus:border-emerald-600'
              : 'border-charcoal/20 focus:border-neonPinkStrong',
          className,
        )}
        {...rest}
      >
        {placeholderOption && <option value="">{placeholderOption}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && <p className="text-xs text-charcoal/65">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldBaseProps;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, success, id, className, required, rows = 4, ...rest },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-charcoal">
        {label}
        {required && <span className="ml-1 text-red-600 dark:text-red-400">*</span>}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'w-full rounded-xl border bg-surfaceWhite p-3.5 text-sm text-charcoal placeholder:text-charcoal/45 transition-colors disabled:bg-lightGrey disabled:text-mutedInk',
          error
            ? 'border-red-500'
            : success
              ? 'border-emerald-500 focus:border-emerald-600'
              : 'border-charcoal/20 focus:border-neonPinkStrong',
          className,
        )}
        {...rest}
      />
      {hint && !error && <p className="text-xs text-charcoal/65">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, id, className, ...rest },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="inline-flex cursor-pointer items-center gap-2.5">
        <input
          ref={ref}
          id={fieldId}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-4 w-4 rounded border-charcoal/30 text-neonPinkStrong focus:ring-neonPinkStrong',
            className,
          )}
          {...rest}
        />
        <span className="text-sm text-charcoal">{label}</span>
      </label>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});
