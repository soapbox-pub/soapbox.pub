import { EmailSignupForm } from '@/components/EmailSignupForm';
import { ProductDot } from '@/components/network/Connections';
import { Panel, Pill, type Tone } from '@/components/site';
import { ARMADA_ON_PINK, getProduct, type ProductId } from '@/lib/ecosystem';
import type { BlogNextStep } from '@/lib/blog/types';
import { cn } from '@/lib/utils';

/** Mailchimp tags: the Soapbox newsletter, and "Blog post signup" to count these apart from the footer's. */
const BLOG_SIGNUP_TAGS = '8981074,8985102';

const tones: Partial<Record<ProductId, Tone>> = { armada: 'pink', ditto: 'violet', shakespeare: 'ink' };

/**
 * Links to our other sites carry the post's slug, so npanel can count the
 * readers each post sends (utm_campaign in that site's analytics).
 */
function withCampaign(to: string, slug: string): string {
  if (to.startsWith('/')) return to;
  const url = new URL(to);
  url.searchParams.set('utm_source', 'soapbox.pub');
  url.searchParams.set('utm_campaign', slug);
  return url.href;
}

/** The one thing to do after reading, in the color of the product it opens. */
export function NextStep({ step, slug }: { step: BlogNextStep; slug: string }) {
  const tone = tones[step.product] ?? 'cyan';
  const product = getProduct(step.product);

  return (
    <Panel tone={tone} className="mt-14 overflow-hidden pb-0 sm:px-10 sm:pb-0 sm:pt-10">
      <ProductDot product={tone === 'pink' ? { ...product, ...ARMADA_ON_PINK } : product} size={72} />
      <h2 className="mt-5 max-w-xl text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{step.title}</h2>
      <p className="mt-4 max-w-2xl text-xl font-medium leading-relaxed">{step.body}</p>
      <Pill to={withCampaign(step.to, slug)} look={tone === 'pink' ? 'ink' : 'yellow'} className="mt-6">{step.label}</Pill>
      <div className="mt-9 h-44 overflow-hidden rounded-t-[1.75rem] border-x-[8px] border-t-[8px] border-white bg-white sm:h-72">
        <img src={step.image} alt={step.imageAlt} loading="lazy" className="h-full w-full rounded-t-[1.1rem] object-cover object-left-top" />
      </div>
    </Panel>
  );
}

/** The newsletter form, where the article ends. */
export function NewsletterSignup({ className = 'mt-6' }: { className?: string }) {
  return (
    <Panel tone="mist" className={cn('sm:p-10', className)}>
      <h2 className="font-display text-3xl font-extrabold leading-tight">Get the Soapbox newsletter</h2>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        We'll email you when we launch an app, ship a big update, or publish a new guide.
      </p>
      <EmailSignupForm
        onLight
        tagId={BLOG_SIGNUP_TAGS}
        className="mt-5 max-w-xl [&_button]:h-[52px] [&_button]:rounded-full [&_input]:h-[52px] [&_input]:rounded-full [&_input]:text-base sm:[&_input]:text-lg"
      />
    </Panel>
  );
}
