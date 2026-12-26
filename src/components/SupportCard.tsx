import { Panel, Pill, TextLink } from '@/components/site';

const OCE_URL = 'https://opencollective.com/aos-collective?hostname=opencollective.com';
const AGORA_DONATE_URL = 'https://agora.spot/naddr1qvzqqqyygupzq7q6z5ns2hm5c8msyv83qwzxpxe52j8c4d4q5m92wsp9sflelkh9qqx8getpd5khxmmpwp3x77q6va4q9';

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
        <Pill to={OCE_URL}>Donate via Open Collective</Pill>
        <Pill to={AGORA_DONATE_URL} look="line">Donate Bitcoin via Agora</Pill>
      </div>
    </Panel>
  );
}
