'use client';

import { useTransition, useCallback, useRef } from 'react';
import './CTAButton.css';

const VARIANTS = {
  primary: 'cta-btn--primary',
  secondary: 'cta-btn--secondary',
  danger: 'cta-btn--danger',
  ghost: 'cta-btn--ghost',
  outline: 'cta-btn--outline',
  success: 'cta-btn--success',
};

const SIZES = {
  xs: 'cta-btn--xs',
  sm: 'cta-btn--sm',
  md: 'cta-btn--md',
  lg: 'cta-btn--lg',
  xl: 'cta-btn--xl',
};

export default function CTAButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  debounceMs = 300,
  iconLeft,
  iconRight,
  fullWidth = false,
  type = 'button',
  className = '',
  loadingText,
  'aria-label': ariaLabel,
  ...props
}) {
  const [isPending, startTransition] = useTransition();
  const lastClickRef = useRef(0);

  const isLoading = loading || isPending;
  const isDisabled = disabled || isLoading;

  const handleClick = useCallback(
    (event) => {
      const now = Date.now();
      if (now - lastClickRef.current < debounceMs) return;
      lastClickRef.current = now;

      if (isDisabled || !onClick) return;

      const result = onClick(event);
      if (result && typeof result.then === 'function') {
        startTransition(() => {
          result.catch(() => {});
        });
      }
    },
    [onClick, debounceMs, isDisabled, startTransition],
  );

  const classes = [
    'cta-btn',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    fullWidth ? 'cta-btn--full' : '',
    isDisabled ? 'cta-btn--disabled' : '',
    isLoading ? 'cta-btn--loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
      aria-label={ariaLabel}
      className={classes}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="cta-btn__spinner" role="status" aria-label="Loading" />
          {loadingText && <span className="cta-btn__label">{loadingText}</span>}
        </>
      ) : (
        <>
          {iconLeft && <span className="cta-btn__icon cta-btn__icon--left">{iconLeft}</span>}
          <span className="cta-btn__label">{children}</span>
          {iconRight && <span className="cta-btn__icon cta-btn__icon--right">{iconRight}</span>}
        </>
      )}
    </button>
  );
}
