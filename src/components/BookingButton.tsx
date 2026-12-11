'use client';

import type { ReactNode } from 'react';
import { CalendarCheck } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { getCalendlyUrl } from '@/lib/booking';
import { loadCalendly, openBooking } from '@/lib/calendly-client';

/** Start fetching Calendly as soon as someone shows intent, so the popup opens instantly. */
export function preloadCalendly() {
  loadCalendly().catch(() => {
    /* The click falls back to opening the scheduling page in a new tab. */
  });
}

/**
 * "Book a Call" button that opens the Calendly popup over the current page.
 * Renders nothing until NEXT_PUBLIC_CALENDLY_URL is set.
 */
export function BookingButton({
  variant = 'ghost',
  size = 'md',
  className,
  children,
  onOpen,
}: {
  variant?: 'primary' | 'secondary' | 'ghost' | 'onDark' | 'outlineOnDark';
  size?: 'md' | 'lg' | 'xl';
  className?: string;
  children?: ReactNode;
  /** Runs when the button is pressed, e.g. to close the mobile menu first. */
  onOpen?: () => void;
}) {
  const url = getCalendlyUrl();
  if (!url) return null;

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        onOpen?.();
        void openBooking(url);
      }}
      onPointerEnter={preloadCalendly}
      onFocus={preloadCalendly}
      onTouchStart={preloadCalendly}
    >
      {children ?? (
        <>
          <CalendarCheck className="h-5 w-5" aria-hidden="true" />
          Book a Call
        </>
      )}
    </Button>
  );
}
