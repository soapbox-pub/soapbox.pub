import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { X, Plus } from 'lucide-react';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { toast } from '@/hooks/useToast';
import { nip19 } from 'nostr-tools';
import type { AppSubmission } from '@/hooks/useAppSubmissions';
import LoginDialog from '@/components/auth/LoginDialog';
import SignupDialog from '@/components/auth/SignupDialog';

const fieldClass = 'h-12 px-5 text-base text-soap-ink md:text-base';
const areaClass = 'rounded-3xl border-2 px-5 py-3 text-base text-soap-ink';

/** A labelled input, with its hint and error underneath. */
export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block font-display text-lg font-bold">{label}</Label>
      {children}
      {hint && <p className="mt-2 text-base">{hint}</p>}
      {error && <p className="mt-2 text-base font-bold text-[#b3261e]" role="alert">{error}</p>}
    </div>
  );
}

/** Chosen tags, a box for adding your own, and a row of suggestions. `fixed` can't be removed. */
export function TagPicker({ tags, suggestions, onChange, fixed, error }: { tags: string[]; suggestions: string[]; onChange: (tags: string[]) => void; fixed?: string; error?: string }) {
  const [input, setInput] = useState('');
  const add = (tag: string) => {
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
  };
  const addInput = () => { add(input.trim()); setInput(''); };
  const rest = suggestions.filter((tag) => !tags.includes(tag));

  return (
    <FormField id="tagInput" label="Tags" error={error}>
      {tags.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="flex min-h-[44px] items-center gap-1 rounded-full bg-soap-yellow pl-4 pr-1 font-display font-bold text-soap-ink">
              {tag}
              {tag === fixed ? <span className="w-3" /> : (
                <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(tags.filter((t) => t !== tag))} className="flex h-9 w-9 items-center justify-center rounded-full outline-none hover:bg-white focus-visible:bg-white">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          id="tagInput"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInput(); } }}
          placeholder="Social, games, productivity"
          className={fieldClass}
        />
        <Button type="button" size="icon" className="h-12 w-12 shrink-0" onClick={addInput} aria-label="Add tag"><Plus /></Button>
      </div>
      {rest.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {rest.map((tag) => (
            <button key={tag} type="button" onClick={() => add(tag)} className="min-h-[44px] rounded-full bg-soap-mist px-4 font-display font-bold text-soap-ink outline-none transition-colors hover:bg-soap-yellow focus-visible:ring-4 focus-visible:ring-soap-yellow">
              {tag}
            </button>
          ))}
        </div>
      )}
    </FormField>
  );
}

const appSubmissionSchema = z.object({
  appName: z.string().min(1, 'App name is required'),
  websiteUrl: z.string().url('Please enter a valid URL'),
  repositoryUrl: z.string()
    .min(1, 'Repository URL is required')
    .refine(url => {
      // Check if it's a Nostr git URL
      if (url.startsWith('nostr://')) {
        // Validate Nostr git URL format: nostr://npub.../path/repo
        // npub is always 63 characters (npub1 + 59 chars)
        const nostrGitRegex = /^nostr:\/\/npub1[a-z0-9]{58}\/[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/;
        return nostrGitRegex.test(url);
      }

      // Check if it's a traditional HTTPS URL
      try {
        const parsedUrl = new URL(url);
        return parsedUrl.protocol === 'https:' && url.endsWith('.git');
      } catch {
        return false;
      }
    }, {
      message: 'Repository URL must be either a Nostr git URL (nostr://npub.../path/repo) or an HTTPS clone URL ending with .git'
    }),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  appIconUrl: z.string().url('Please enter a valid icon URL'),
  screenshotUrl: z.string().url('Please enter a valid screenshot URL'),
  authorNpub: z.string().min(1, 'Author npub is required'),
  tags: z.array(z.string()).min(1, 'At least one tag is required'),
});

type AppSubmissionFormData = z.infer<typeof appSubmissionSchema>;

interface AppSubmissionFormProps {
  editingApp?: AppSubmission;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const SUGGESTED_TAGS = [
  'Halloween Hackathon 2025',
  'Shakespeare',
  'Bitcoin',
  'Productivity',
  'Community',
  'Fun',
  'Games',
  'Shop',
  'Website',
  'Social'
];

export function AppSubmissionForm({ editingApp, onSuccess, onCancel }: AppSubmissionFormProps) {
  const { user } = useCurrentUser();
  const { mutate: publishEvent, isPending } = useNostrPublish();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<AppSubmissionFormData>({
    resolver: zodResolver(appSubmissionSchema),
    defaultValues: editingApp ? {
      appName: editingApp.appName,
      websiteUrl: editingApp.websiteUrl,
      repositoryUrl: editingApp.repositoryUrl,
      description: editingApp.description,
      appIconUrl: editingApp.appIconUrl,
      screenshotUrl: editingApp.screenshotUrl,
      authorNpub: editingApp.authorNpub,
      tags: editingApp.appTags,
    } : {
      authorNpub: user?.pubkey ? nip19.npubEncode(user.pubkey) : '',
      tags: [],
    }
  });

  const watchedTags = watch('tags') || [];

  const onSubmit = async (data: AppSubmissionFormData) => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to submit an app',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Generate a unique identifier for the app
      const identifier = editingApp ?
        editingApp.tags.find(tag => tag[0] === 'd')?.[1] || data.appName.toLowerCase().replace(/[^a-z0-9]/g, '-') :
        data.appName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now();

      const tags = [
        ['d', identifier],
        ['title', data.appName],
        ['website', data.websiteUrl],
        ['repository', data.repositoryUrl],
        ['icon', data.appIconUrl],
        ['screenshot', data.screenshotUrl],
        ['author', data.authorNpub],
        ['t', 'soapbox-app-submission'],
        ...data.tags.map(tag => ['app-tag', tag] as [string, string])
      ];

      await publishEvent({
        kind: 31733, // Custom addressable event kind for app submissions
        content: data.description,
        tags,
        created_at: Math.floor(Date.now() / 1000)
      });

      toast({
        title: 'Done',
        description: editingApp ? 'Your app was updated.' : 'Your app was submitted.'
      });
      reset();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to submit app:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit app. Please try again.',
        variant: 'destructive'
      });
    }
  };

  if (!user) {
    return (
      <>
        <div>
          <p className="text-lg leading-relaxed">You need a Nostr account to submit an app to the showcase.</p>
          <Button size="lg" className="mt-5" onClick={() => setShowLogin(true)}>Log in</Button>
        </div>
        <LoginDialog
          isOpen={showLogin}
          onClose={() => setShowLogin(false)}
          onLogin={() => setShowLogin(false)}
          onSignup={() => { setShowLogin(false); setShowSignup(true); }}
        />
        <SignupDialog isOpen={showSignup} onClose={() => setShowSignup(false)} />
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <FormField id="appName" label="App name" error={errors.appName?.message}>
          <Input id="appName" {...register('appName')} placeholder="My app" className={fieldClass} />
        </FormField>
        <FormField id="websiteUrl" label="Website URL" error={errors.websiteUrl?.message}>
          <Input id="websiteUrl" {...register('websiteUrl')} placeholder="https://myapp.com" className={fieldClass} />
        </FormField>
      </div>

      <FormField
        id="repositoryUrl"
        label="Repository URL"
        error={errors.repositoryUrl?.message}
        hint="An HTTPS clone URL ending in .git, or a Nostr git URL (nostr://npub.../path/repo)."
      >
        <Input id="repositoryUrl" {...register('repositoryUrl')} placeholder="https://github.com/username/repo.git" className={fieldClass} />
      </FormField>

      <FormField id="description" label="Description" error={errors.description?.message}>
        <Textarea id="description" {...register('description')} placeholder="What does your app do?" rows={4} className={areaClass} />
      </FormField>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField id="appIconUrl" label="App icon URL" error={errors.appIconUrl?.message}>
          <Input id="appIconUrl" {...register('appIconUrl')} placeholder="https://example.com/icon.png" className={fieldClass} />
        </FormField>
        <FormField id="screenshotUrl" label="Screenshot URL" error={errors.screenshotUrl?.message}>
          <Input id="screenshotUrl" {...register('screenshotUrl')} placeholder="https://example.com/screenshot.png" className={fieldClass} />
        </FormField>
      </div>

      <FormField id="authorNpub" label="Author npub" error={errors.authorNpub?.message}>
        <Input id="authorNpub" {...register('authorNpub')} placeholder="npub1..." className={fieldClass} />
      </FormField>

      <TagPicker
        tags={watchedTags}
        suggestions={SUGGESTED_TAGS}
        onChange={(tags) => setValue('tags', tags)}
        error={errors.tags?.message}
      />

      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? 'Submitting...' : editingApp ? 'Update app' : 'Submit app'}
        </Button>
        {onCancel && <Button type="button" size="lg" variant="outline" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
