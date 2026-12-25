import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ShakespeareMailchimpFormProps {
  className?: string;
}

const field =
  'mt-2 block min-h-[52px] w-full rounded-full border-[3px] border-soap-ink bg-white px-5 text-lg text-soap-ink outline-none placeholder:text-soap-ink/60 focus-visible:ring-4 focus-visible:ring-soap-yellow';

/** Signs people up for Shakespeare news. Posts straight to Mailchimp in a new tab. */
export function ShakespeareMailchimpForm({ className }: ShakespeareMailchimpFormProps) {
  const [npubValue, setNpubValue] = useState('');
  const [npubError, setNpubError] = useState('');

  const validateNpub = (value: string) => {
    if (value && !value.startsWith('npub')) {
      setNpubError('Nostr public key must start with "npub"');
      return false;
    }
    setNpubError('');
    return true;
  };

  const handleNpubChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNpubValue(value);
    validateNpub(value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (npubValue && !validateNpub(npubValue)) {
      e.preventDefault();
    }
  };

  return (
    <div className={cn('not-prose mx-auto w-full max-w-2xl rounded-[2rem] bg-soap-mist p-6 text-soap-ink sm:p-8', className)}>
      <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">Get Shakespeare updates</h3>
      <p className="mt-2 text-lg leading-relaxed">
        New features, guides, and announcements by email. Add your npub if you'd like to link your Nostr account.
      </p>
      <form
        action="https://pub.us7.list-manage.com/subscribe/post?u=f1f718a93795f42a604d558d8&id=f7271442a0&f_id=00ffa3e4f0"
        method="post"
        id="mc-embedded-subscribe-form"
        name="mc-embedded-subscribe-form"
        className="validate mt-6 space-y-5"
        target="_blank"
        onSubmit={handleSubmit}
      >
        <div>
          <label htmlFor="mce-EMAIL" className="text-lg font-bold">Email address</label>
          <input type="email" name="EMAIL" id="mce-EMAIL" required autoComplete="email" placeholder="you@example.com" className={field} />
        </div>
        <div>
          <label htmlFor="mce-NPUB" className="text-lg font-bold">
            Nostr public key <span className="font-medium">(optional)</span>
          </label>
          <input
            type="text"
            name="NPUB"
            id="mce-NPUB"
            placeholder="npub1..."
            value={npubValue}
            onChange={handleNpubChange}
            aria-invalid={Boolean(npubError)}
            aria-describedby={npubError ? 'mce-NPUB-error' : undefined}
            className={field}
          />
          {npubError && <p id="mce-NPUB-error" role="alert" className="mt-2 text-lg font-bold">{npubError}</p>}
        </div>
        <input type="hidden" name="tags" value="8982394" />
        {/* Mailchimp's trap for bots. People never see it. */}
        <div aria-hidden="true" className="absolute -left-[5000px]">
          <input type="text" name="b_f1f718a93795f42a604d558d8_f7271442a0" tabIndex={-1} />
        </div>
        <input
          type="submit"
          name="subscribe"
          id="mc-embedded-subscribe"
          value="Sign Up"
          className="min-h-[52px] w-full cursor-pointer rounded-full border-[3px] border-soap-ink bg-soap-ink px-8 font-display text-lg font-bold text-white outline-none transition-colors hover:border-soap-yellow hover:bg-soap-yellow hover:text-soap-ink focus-visible:ring-4 focus-visible:ring-soap-yellow sm:w-auto"
        />
      </form>
    </div>
  );
}
