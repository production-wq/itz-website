'use client';

import { useRef } from 'react';
import Script from 'next/script';

import { campaignTags, themedUrl, WIDGET_SRC } from '@/lib/calendly-client';
import { cn } from '@/lib/cn';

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
