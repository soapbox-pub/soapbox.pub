import { Panel, Pill, TextLink } from '@/components/site';

/** Asks for donations at the end of posts and tool pages. */
export function SupportCard() {
  return (
    <Panel tone="yellow" className="not-prose mt-14 sm:p-10">
      <h2 className="max-w-xl text-balance font-display text-3xl font-extrabold leading-tight">Soapbox runs on grants and donations</h2>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        We sell no ads and no data. Our software is <TextLink to="/blog/free-software-free-societies">open source</TextLink> and
        belongs to the community. Donate to keep our software free, and{' '}
        <TextLink to="/transparency">read how we spend donations</TextLink>.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Pill to="/donate">Donate Bitcoin</Pill>
      </div>
    </Panel>
  );
}
