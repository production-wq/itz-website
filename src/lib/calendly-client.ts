/**
 * Browser-side Calendly helpers shared by the inline embed (CalendlyEmbed) and
 * the popup (BookingButton / FloatingBookButton).
 */

interface CalendlyApi {
  initInlineWidget: (options: {
    url: string;
    parentElement: HTMLElement;
    utm?: Record<string, string>;
  }) => void;
  initPopupWidget: (options: { url: string; utm?: Record<string, string> }) => void;
}

declare global {
  interface Window {
    Calendly?: CalendlyApi;
  }
}

export const WIDGET_SRC = 'https://assets.calendly.com/assets/external/widget.js';
const WIDGET_CSS = 'https://assets.calendly.com/assets/external/widget.css';

/** Site palette: blue-500 buttons, ink-950 text, white page. */
const THEME: Record<string, string> = {
  primary_color: '0974e4',
  text_color: '0b1220',
  background_color: 'ffffff',
};

const UTM_KEYS: Record<string, string> = {
  utm_source: 'utmSource',
  utm_medium: 'utmMedium',
  utm_campaign: 'utmCampaign',
  utm_content: 'utmContent',
  utm_term: 'utmTerm',
};

export function themedUrl(base: string): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(THEME)) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return url.toString();
}

/** Carry the visitor's campaign tags into the booking so the lead keeps its source. */
export function campaignTags(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const [param, key] of Object.entries(UTM_KEYS)) {
    const value = params.get(param);
    if (value) utm[key] = value;
  }
  return utm;
}

let loading: Promise<void> | null = null;

/**
 * Loads Calendly's script and stylesheet once, on demand. Called on hover,
 * focus or touch so the popup is ready by the time of the click, and nothing
 * loads for visitors who never go near a booking button.
 */
export function loadCalendly(): Promise<void> {
  if (!document.querySelector('link[data-calendly-css]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = WIDGET_CSS;
    link.dataset.calendlyCss = '1';
    document.head.appendChild(link);
  }

  if (window.Calendly) return Promise.resolve();
  if (loading) return loading;

  loading = new Promise<void>((resolve, reject) => {
    // The inline embed may already be loading this exact script: wait on it
    // rather than fetching it twice.
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${WIDGET_SRC}"]`);
    const script = existing ?? document.createElement('script');
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () => {
      loading = null;
      reject(new Error('Calendly script failed to load'));
    });
    if (!existing) {
      script.src = WIDGET_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return loading;
}

/**
 * Opens the booking popup. If Calendly can't load (an ad blocker, a network
 * block), fall back to the scheduling page in a new tab so a booking is never
 * lost.
 */
export async function openBooking(url: string): Promise<void> {
  try {
    await loadCalendly();
    if (!window.Calendly) throw new Error('Calendly unavailable');
    window.Calendly.initPopupWidget({ url: themedUrl(url), utm: campaignTags() });
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
