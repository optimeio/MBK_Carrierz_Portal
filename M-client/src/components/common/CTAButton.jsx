'use client';
/**
 * CTAButton.jsx — Optimized Call-To-Action Button
 * ──────────────────────────────────────────────────
 * Features:
 *  - React 19 useTransition for async actions (no separate isSubmitting state)
 *  - Debounce guard prevents double-clicks (default 300ms)
 *  - ARIA: aria-busy, aria-disabled, role="status" on spinner for screen readers
 *  - Mobile: min 44×44px touch target (WCAG 2.5.5)
 *  - Keyboard: Enter/Space triggers click, visible focus ring
 *  - Variants: primary, secondary, danger, ghost, outline
 *  - Sizes: xs, sm, md, lg, xl
 *  - fullWidth, iconLeft, iconRight props
 */

import { useTransition, useCallback, useRef } from 'react';

const VARIANTS = {
  primary:   'cta-btn--primary',
  secondary: 'cta-btn--secondary',
  danger:    'cta-btn--danger',
  ghost:     'cta-btn--ghost',
  outline:   'cta-btn--outline',
  success:   'cta-btn--success',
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
  loading = false,       // external loading state (e.g. from React Query mutation)
  debounceMs = 300,
  iconLeft,              // icon before label
  iconRight,             // icon after label
  fullWidth = false,
  type = 'button',
  className = '',
  loadingText,           // optional text shown during loading (e.g. "Saving…")
  'aria-label': ariaLabel,
  ...props
}) {
  const [isPending, startTransition] = useTransition();
  const lastClickRef = useRef(0);

  const isLoading = loading || isPending;
  const isDisabled = disabled || isLoading;

  const handleClick = useCallback(
    (e) => {
      // Debounce guard — prevents double-click submission
      const now = Date.now();
      if (now - lastClickRef.current < debounceMs) return;
      lastClickRef.current = now;

      if (isDisabled) return;

      if (onClick) {
        const result = onClick(e);
        // If onClick returns a Promise, wrap in transition for isPending tracking
        if (result && typeof result.then === 'function') {
          startTransition(() => { result.catch(() => {}); });
        }
      }
    },
    [onClick, debounceMs, isDisabled, startTransition],
  );

  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  const classes = [
    'cta-btn',
    variantClass,
    sizeClass,
    fullWidth ? 'cta-btn--full' : '',
    isDisabled ? 'cta-btn--disabled' : '',
    isLoading ? 'cta-btn--loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <>
      <style>{`
        /* ── Base ─────────────────────────────────────────────────────── */
        .cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-family: inherit;
          font-weight: 600;
          letter-spacing: 0.01em;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.18s ease, transform 0.12s ease, box-shadow 0.18s ease, opacity 0.18s ease;
          user-select: none;
          position: relative;
          overflow: hidden;
          /* WCAG 2.5.5: min 44×44px touch target */
          min-height: 44px;
          min-width: 44px;
          text-decoration: none;
          -webkit-tap-highlight-color: transparent;
        }

        /* Focus ring for keyboard navigation */
        .cta-btn:focus-visible {
          outline: 3px solid rgba(56, 189, 248, 0.7);
          outline-offset: 3px;
        }

        /* Ripple effect on click */
        .cta-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0);
          transition: background 0.3s ease;
        }
        .cta-btn:active:not(.cta-btn--disabled)::after {
          background: rgba(255,255,255,0.12);
        }

        /* ── Sizes ────────────────────────────────────────────────────── */
        .cta-btn--xs { font-size: 0.7rem;  padding: 0 0.65rem; min-height: 28px; border-radius: 7px; }
        .cta-btn--sm { font-size: 0.8rem;  padding: 0 0.9rem;  min-height: 36px; border-radius: 8px; }
        .cta-btn--md { font-size: 0.875rem; padding: 0 1.25rem; min-height: 44px; }
        .cta-btn--lg { font-size: 1rem;    padding: 0 1.6rem;  min-height: 52px; border-radius: 12px; }
        .cta-btn--xl { font-size: 1.1rem;  padding: 0 2rem;    min-height: 60px; border-radius: 14px; }

        /* ── Full width ───────────────────────────────────────────────── */
        .cta-btn--full { width: 100%; }

        /* ── Variants ─────────────────────────────────────────────────── */
        .cta-btn--primary {
          background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%);
          color: #fff;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
        }
        .cta-btn--primary:hover:not(.cta-btn--disabled) {
          background: linear-gradient(135deg, #1e40af 0%, #1d4ed8 50%, #2563eb 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(37, 99, 235, 0.45);
        }
        .cta-btn--primary:active:not(.cta-btn--disabled) { transform: translateY(0); }

        .cta-btn--secondary {
          background: rgba(30, 41, 59, 0.8);
          color: #94a3b8;
          border: 1px solid rgba(148, 163, 184, 0.15);
        }
        .cta-btn--secondary:hover:not(.cta-btn--disabled) {
          background: rgba(30, 41, 59, 1);
          color: #e2e8f0;
          transform: translateY(-1px);
        }

        .cta-btn--danger {
          background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
          color: #fff;
          box-shadow: 0 4px 14px rgba(220, 38, 38, 0.3);
        }
        .cta-btn--danger:hover:not(.cta-btn--disabled) {
          background: linear-gradient(135deg, #b91c1c 0%, #dc2626 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4);
        }

        .cta-btn--ghost {
          background: transparent;
          color: #3b82f6;
        }
        .cta-btn--ghost:hover:not(.cta-btn--disabled) {
          background: rgba(59, 130, 246, 0.08);
        }

        .cta-btn--outline {
          background: transparent;
          color: #3b82f6;
          border: 2px solid #3b82f6;
        }
        .cta-btn--outline:hover:not(.cta-btn--disabled) {
          background: #3b82f6;
          color: #fff;
          transform: translateY(-1px);
        }

        .cta-btn--success {
          background: linear-gradient(135deg, #059669 0%, #10b981 100%);
          color: #fff;
          box-shadow: 0 4px 14px rgba(5, 150, 105, 0.3);
        }
        .cta-btn--success:hover:not(.cta-btn--disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(5, 150, 105, 0.4);
        }

        /* ── Disabled / Loading states ────────────────────────────────── */
        .cta-btn--disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none !important;
          box-shadow: none !important;
        }

        .cta-btn--loading { cursor: wait; }

        /* ── Spinner ──────────────────────────────────────────────────── */
        .cta-btn__spinner {
          width: 1em;
          height: 1em;
          border: 2px solid currentColor;
          border-right-color: transparent;
          border-radius: 50%;
          animation: cta-spin 0.65s linear infinite;
          flex-shrink: 0;
        }
        @keyframes cta-spin {
          to { transform: rotate(360deg); }
        }

        /* ── Icon ─────────────────────────────────────────────────────── */
        .cta-btn__icon {
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          transition: transform 0.18s ease;
        }
        .cta-btn:hover:not(.cta-btn--disabled) .cta-btn__icon--right {
          transform: translateX(2px);
        }

        /* ── Label ────────────────────────────────────────────────────── */
        .cta-btn__label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>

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
    </>
  );
}
