import { CalendlyEmbed } from '@/components/CalendlyEmbed';
import { Section, SectionHeading } from '@/components/ui/Section';
import { getCalendlyUrl } from '@/lib/booking';

/**
 * "Book a call" section: the inline Calendly scheduler (round robin across the
 * ITZ Digital team). Renders nothing until NEXT_PUBLIC_CALENDLY_URL is set, so
 * it is safe to ship before the Calendly link exists.
 */
export function BookingSection({
  id = 'book',
  tone = 'white',
  eyebrow = 'Book a call',
  title = 'Pick a time that works for you',
  intro = 'Choose a slot on the calendar and a member of the ITZ Digital team will take it from there. Free audit, no obligation.',
}: {
  id?: string;
  tone?: 'white' | 'muted';
  eyebrow?: string;
  title?: string;
  intro?: string;
}) {
  const url = getCalendlyUrl();
  if (!url) return null;

  return (
    <Section id={id} tone={tone} className="scroll-mt-24">
      <SectionHeading eyebrow={eyebrow} title={title} intro={intro} align="center" />

      <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card">
        <CalendlyEmbed url={url} />
      </div>

      <p className="mt-5 text-center text-sm text-ink-500">
        Trouble loading the calendar?{' '}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-blue-600 underline-offset-2 hover:underline"
        >
          Open it in a new tab
        </a>
        .
      </p>
    </Section>
  );
}
