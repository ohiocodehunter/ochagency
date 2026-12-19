import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { cn } from '../lib/utils';

export function FaqAccordion({ faqs = [] }) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <Accordion.Root type="single" collapsible className="grid max-w-[860px] gap-3">
      {faqs.map((faq, idx) => (
        <Accordion.Item
          key={`${faq.question}-${idx}`}
          value={`faq-${idx}`}
          className="overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--panel)] transition-colors data-[state=open]:border-[rgba(255,70,94,0.4)]"
        >
          <Accordion.Header className="m-0">
            <Accordion.Trigger
              className={cn(
                'group font-disp flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 px-5.5 py-5 text-left text-[1.05rem] font-bold text-[var(--text)] transition-colors hover:text-white'
              )}
            >
              <span>{faq.question}</span>
              <span className="grid h-[30px] w-[30px] flex-none place-items-center rounded-full bg-white/6 transition-all duration-200 group-data-[state=open]:rotate-45 group-data-[state=open]:bg-[var(--red)]">
                <Plus className="h-4 w-4" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden text-[var(--muted)] transition-all">
            <p className="m-0 max-w-[46em] px-5.5 pb-5.5 text-[0.98rem] leading-relaxed">
              {faq.answer}
            </p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
