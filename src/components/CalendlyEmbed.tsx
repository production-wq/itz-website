'use client';

import { useRef } from 'react';
import Script from 'next/script';

import { cn } from '@/lib/cn';

interface CalendlyApi {
  initInlineWidget: (options: {
    url: string;
    parentElement: HTMLElement;
    utm?: Record<string, string>;
  }) => void;
}

declare global {
  interface Window {
    Calendly?: CalendlyApi;
  }
}

const WIDGET_SRC = 'https://assets.calendly.com/assets/external/widget.js';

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

function themedUrl(base: string): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(THEME)) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return url.toString();
}

/** Carry the visitor's campaign tags into the booking so the lead keeps its source. */
function campaignTags(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const [param, key] of Object.entries(UTM_KEYS)) {
    const value = params.get(param);
    if (value) utm[key] = value;
  }
  return utm;
}

/**
 * Inline Calendly scheduler.
 *
 * Calendly's script only auto-starts widgets that exist when it first runs,
 * which misses pages reached by client-side navigation. So the widget is
 * started explicitly. `onReady` fires after the first load and on every
 * re-mount, and the container is emptied first so two iframes never stack.
 */
export function CalendlyEmbed({ url, className }: { url: string; className?: string }) {
  const container = useRef<HTMLDivElement>(null);

  function start() {
    const parent = container.current;
    if (!parent || !window.Calendly) return;
    parent.replaceChildren();
    window.Calendly.initInlineWidget({
      url: themedUrl(url),
      parentElement: parent,
      utm: campaignTags(),
    });
  }

  return (
    <>
      <div ref={container} className={cn('h-[700px] min-w-[320px]', className)} />
      <Script id="calendly-widget" src={WIDGET_SRC} strategy="lazyOnload" onReady={start} />
    </>
  );
}
