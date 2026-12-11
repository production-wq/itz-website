'use client';

import { CalendarCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { preloadCalendly } from '@/components/BookingButton';
import { getCalendlyUrl } from '@/lib/booking';
import { openBooking } from '@/lib/calendly-client';
import { cn } from '@/lib/cn';

/**
 * Always-visible "Book a Call" button, bottom-right on every page. Opens the
 * Calendly popup. Renders nothing until NEXT_PUBLIC_CALENDLY_URL is set, and
 * never on the admin pages.
 */
export function FloatingBookButton() {
  const pathname = usePathname();
  const url = getCalendlyUrl();
  if (!url || pathname === '/admin' || pathname.startsWith('/admin/')) return null;

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => void openBooking(url)}
      onPointerEnter={preloadCalendly}
      onFocus={preloadCalendly}
      onTouchStart={preloadCalendly}
      className={cn(
        // z-30 keeps it under the mobile menu overlay (z-40).
        'fixed bottom-5 right-5 z-30 inline-flex min-h-tap items-center gap-2 rounded-pill px-5 print:hidden',
        'bg-gradient-cta font-bold text-white shadow-cta ring-blue-500',
        'transition-all duration-200 ease-out hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:brightness-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        // Lift clear of the mobile sticky call/quote bar on service and city pages.
        'max-lg:[body.has-sticky-cta_&]:bottom-24',
      )}
    >
      <CalendarCheck className="h-5 w-5" aria-hidden="true" />
      Book a Call
    </button>
  );
}
