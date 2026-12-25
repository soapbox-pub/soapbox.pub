import { Pill } from '@/components/site';

interface EditWithShakespeareButtonProps {
  gitUrl: string;
  className?: string;
}

/** Opens a Git repository in Shakespeare. */
export function EditWithShakespeareButton({ gitUrl, className }: EditWithShakespeareButtonProps) {
  return (
    <Pill to={`https://shakespeare.diy/?import=${encodeURIComponent(gitUrl)}`} look="line" className={className}>
      <img src="/assets/logos/shakespeare-logo.png" alt="" className="h-6 w-6 object-contain" />
      Edit with Shakespeare
    </Pill>
  );
}
