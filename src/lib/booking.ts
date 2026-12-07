/**
 * Calendly round-robin booking link for ITZ Digital.
 *
 * Set NEXT_PUBLIC_CALENDLY_URL (e.g. https://calendly.com/<team>/<event>) in
 * Vercel and redeploy: NEXT_PUBLIC values are inlined at build time. While it
 * is unset or invalid the booking section renders nothing, so the site looks
 * exactly as it did before the link existed.
 *
 * Must read `process.env.NEXT_PUBLIC_CALENDLY_URL` literally; Next only
 * inlines the exact expression.
 */
export function getCalendlyUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_CALENDLY_URL?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    // Only ever embed Calendly itself: a typo or a bad paste must not turn
    // the booking section into an arbitrary third-party iframe.
    if (url.protocol !== 'https:') return null;
    if (url.hostname !== 'calendly.com' && url.hostname !== 'www.calendly.com') return null;
    return url.toString();
  } catch {
    return null;
  }
}
