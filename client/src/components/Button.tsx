import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-neonPinkStrong text-white hover:bg-[#a51e62] active:bg-[#8f1853] disabled:bg-pastelPink disabled:text-charcoal/70 dark:disabled:bg-lightGrey dark:disabled:text-mutedInk',
  secondary:
    'bg-obsidian text-white hover:bg-obsidianElevated active:bg-charcoal dark:bg-charcoal dark:text-surfaceWhite dark:hover:bg-charcoal/90 disabled:opacity-60',
  outline:
    'border border-charcoal/20 bg-surfaceWhite text-charcoal hover:border-charcoal/40 hover:bg-lightGrey disabled:opacity-60',
  ghost: 'bg-transparent text-charcoal hover:bg-lightGrey disabled:opacity-60',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 disabled:opacity-60',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-xl gap-1.5',
  md: 'h-11 px-5 text-sm font-semibold rounded-xl gap-2',
  lg: 'h-12 px-6 text-base font-semibold rounded-xl gap-2.5',
};

/**
 * Reusable accessible button supporting showroom variants, sizes, and loading spinner.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    disabled,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neonPinkStrong focus-visible:ring-offset-2 focus-visible:ring-offset-surfaceWhite disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
});
