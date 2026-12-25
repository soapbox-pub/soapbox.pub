import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Heading, Panel, Pill, Pills } from '@/components/site';
import { FormField, TagPicker } from '@/components/AppSubmissionForm';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { toast } from '@/hooks/useToast';
import { nip19 } from 'nostr-tools';
import LoginDialog from '@/components/auth/LoginDialog';
import SignupDialog from '@/components/auth/SignupDialog';
import { useQueryClient } from '@tanstack/react-query';

const fieldClass = 'h-12 px-5 text-base text-soap-ink md:text-base';

const halloweenSubmissionSchema = z.object({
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

type HalloweenSubmissionFormData = z.infer<typeof halloweenSubmissionSchema>;

interface HalloweenSubmissionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const HALLOWEEN_SUGGESTED_TAGS = [
  'Halloween Hackathon 2025', // Default tag
  'Social',
  'Community',
  'Fun',
  'Bitcoin',
  'Productivity',
  'IRL',
  'Chat',
  'Dev Tools',
  'Website',
  'Nostr',
  'Events',
  'AI'
];

export function HalloweenSubmissionForm({ onSuccess, onCancel }: HalloweenSubmissionFormProps) {
  const { user } = useCurrentUser();
  const { mutate: publishEvent, isPending } = useNostrPublish();
  const queryClient = useQueryClient();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showSignupDialog, setShowSignupDialog] = useState(false);

  // Check if submissions are closed (November 2, 2025 or later)
  const isSubmissionsClosed = new Date() >= new Date('2025-11-02T00:00:00Z');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<HalloweenSubmissionFormData>({
    resolver: zodResolver(halloweenSubmissionSchema),
    defaultValues: {
      authorNpub: user?.pubkey ? nip19.npubEncode(user.pubkey) : '',
      tags: ['Halloween Hackathon 2025'], // Default tag
    }
  });

  const watchedTags = watch('tags') || [];

  const onSubmit = async (data: HalloweenSubmissionFormData) => {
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
      const identifier = data.appName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-halloween-' + Date.now();

      const tags = [
        ['d', identifier],
        ['title', data.appName],
        ['website', data.websiteUrl],
        ['repository', data.repositoryUrl],
        ['icon', data.appIconUrl],
        ['screenshot', data.screenshotUrl],
        ['author', data.authorNpub],
        ['t', 'soapbox-app-submission'], // Same tag as regular submissions
        ['t', 'soapbox-halloween-hackathon'], // Additional tag to identify Halloween submissions
        ['t', 'halloween-hackathon-2025'],
        ...data.tags.map(tag => ['app-tag', tag] as [string, string])
      ];

      await publishEvent({
        kind: 31733, // Same event kind as regular app submissions, differentiated by tags
        content: data.description,
        tags,
        created_at: Math.floor(Date.now() / 1000)
      });

      // Invalidate and refetch Halloween submissions to show the new submission immediately
      await queryClient.invalidateQueries({ queryKey: ['halloween-submissions'] });
      await queryClient.invalidateQueries({ queryKey: ['halloween-submissions-with-contacts'] });

      toast({
        title: 'Submitted',
        description: 'Your app is in the hackathon. You can see it with the other submissions.'
      });
      reset();

      // Wait a moment for the query to refetch, then scroll to submissions
      setTimeout(() => {
        onSuccess?.();
      }, 1000);
    } catch (error) {
      console.error('Failed to submit Halloween app:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit your app. Please try again.',
        variant: 'destructive'
      });
    }
  };

  if (isSubmissionsClosed) {
    return (
      <div id="submission-form">
        <Heading title="Submissions have closed">
          <p>Thank you to everyone who took part. The deadline was November 1, 2025.</p>
        </Heading>
        <Pills>
          <Pill to="/shakespeare" look="yellow">Try Shakespeare</Pill>
          <Pill to="/showcase" look="white">See the app showcase</Pill>
        </Pills>
      </div>
    );
  }

  if (!user) {
    return (
      <Panel tone="white" className="max-w-3xl">
        <div id="submission-form">
          <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Join the hackathon</h3>
          <p className="mt-4 text-lg leading-relaxed">You need a Nostr account to submit your app.</p>
          <Button size="lg" className="mt-6" onClick={() => setShowLoginDialog(true)}>Log in to submit</Button>
        </div>
        <LoginDialog
          isOpen={showLoginDialog}
          onClose={() => setShowLoginDialog(false)}
          onLogin={() => setShowLoginDialog(false)}
          onSignup={() => { setShowLoginDialog(false); setShowSignupDialog(true); }}
        />
        <SignupDialog isOpen={showSignupDialog} onClose={() => setShowSignupDialog(false)} />
      </Panel>
    );
  }

  return (
    <Panel tone="white" className="max-w-4xl">
      <form id="submission-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <h3 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Submit your app</h3>

        <div className="grid gap-6 md:grid-cols-2">
          <FormField id="appName" label="App name" error={errors.appName?.message}>
            <Input id="appName" {...register('appName')} placeholder="Ghost Chat" className={fieldClass} />
          </FormField>
          <FormField id="websiteUrl" label="Live demo URL" error={errors.websiteUrl?.message}>
            <Input id="websiteUrl" {...register('websiteUrl')} placeholder="https://my-spooky-app.com" className={fieldClass} />
          </FormField>
        </div>

        <FormField id="repositoryUrl" label="Repository URL" error={errors.repositoryUrl?.message} hint="Your code must be open source and publicly accessible.">
          <Input id="repositoryUrl" {...register('repositoryUrl')} placeholder="https://github.com/username/spooky-app.git" className={fieldClass} />
        </FormField>

        <FormField id="description" label="Description" error={errors.description?.message}>
          <Textarea id="description" {...register('description')} placeholder="What does your app do?" rows={4} className="rounded-3xl border-2 px-5 py-3 text-base text-soap-ink" />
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
          suggestions={HALLOWEEN_SUGGESTED_TAGS}
          fixed="Halloween Hackathon 2025"
          onChange={(tags) => setValue('tags', tags)}
          error={errors.tags?.message}
        />

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" size="lg" disabled={isPending}>{isPending ? 'Submitting...' : 'Submit to the hackathon'}</Button>
          {onCancel && <Button type="button" size="lg" variant="outline" onClick={onCancel}>Cancel</Button>}
        </div>
      </form>
    </Panel>
  );
}
