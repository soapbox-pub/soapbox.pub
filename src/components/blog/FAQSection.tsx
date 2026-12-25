import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export interface FAQItem {
  /** Short, SEO-aware question text. */
  question: string;
  /** Rich answer — supports JSX (links, strong, code). */
  answer: React.ReactNode;
  /** If true, this item starts expanded. Optional. */
  defaultOpen?: boolean;
}

interface FAQSectionProps {
  /** Defaults to "Frequently Asked Questions". */
  title?: string;
  items: FAQItem[];
}

/**
 * Styled FAQ block for blog posts.
 *
 * - Set apart from the surrounding `prose` body on its own panel.
 * - Lives in `not-prose` so the surrounding blog typography doesn't
 *   override the layout.
 * - The on-page content is rendered with JSX; FAQPage JSON-LD is emitted
 *   separately by `extractSEOData` from the post's `meta.faq` field,
 *   which is a plain-string mirror of the same questions.
 */
export function FAQSection({
  title = 'Frequently Asked Questions',
  items,
}: FAQSectionProps) {
  const defaultValues = items
    .map((item, i) => (item.defaultOpen ? `faq-${i}` : null))
    .filter((v): v is string => v !== null);

  return (
    <section className="not-prose my-16">
      <div className="rounded-[2rem] bg-soap-mist p-6 md:p-10">
        <h2 className="mb-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>

        <Accordion
          type="multiple"
          defaultValue={defaultValues}
          className="w-full"
        >
          {items.map((item, i) => (
            <AccordionItem
              key={`faq-${i}`}
              value={`faq-${i}`}
              className="border-b-[3px] border-white last:border-b-0"
            >
              <AccordionTrigger className="gap-4 py-5 text-left text-xl font-bold leading-snug hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 pr-2 text-lg leading-relaxed [&_a]:font-bold [&_a]:text-soap-line [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-white [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_strong]:font-semibold [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_p]:mt-2 [&_p:first-child]:mt-0">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export default FAQSection;
