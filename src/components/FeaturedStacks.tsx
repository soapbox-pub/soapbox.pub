import { ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { RelaySelector } from "@/components/RelaySelector";
import { StackCard } from "@/components/StackCard";
import { Panel, Pill } from "@/components/site";
import { useStacks } from "@/hooks/useStacks";

export function FeaturedStacks() {
  const { data: stacks, isLoading, error } = useStacks();

  if (isLoading) {
    return (
      <div aria-label="Loading stacks">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex gap-5 pb-10">
            <Skeleton className="h-14 w-14 shrink-0 rounded-full bg-white sm:h-20 sm:w-20" />
            <div className="flex-1 space-y-3 pt-2">
              <Skeleton className="h-7 w-48 bg-white" />
              <Skeleton className="h-5 w-full max-w-xl bg-white" />
              <Skeleton className="h-5 w-2/3 max-w-md bg-white" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error || !stacks || stacks.length === 0) {
    return (
      <Panel tone="white" className="max-w-xl">
        <p className="text-lg font-medium">
          {error ? "The stacks could not be loaded." : "This relay has no stacks."} Try another relay?
        </p>
        <RelaySelector className="mt-5 min-h-[44px] w-full" />
      </Panel>
    );
  }

  // The six latest, with MKStack moved to the front if it is among them.
  const sortedStacks = [...stacks]
    .sort((a, b) => b.created_at - a.created_at)
    .slice(0, 6);

  const mkStackIndex = sortedStacks.findIndex(stack => {
    const title = stack.tags.find(([name]) => name === 'title')?.[1] || '';
    return title.toLowerCase().includes('mkstack') || title.toLowerCase().includes('mk stack');
  });

  let featuredStacks = sortedStacks;
  if (mkStackIndex !== -1) {
    const mkStack = sortedStacks[mkStackIndex];
    featuredStacks = [mkStack, ...sortedStacks.filter((_, index) => index !== mkStackIndex)];
  }

  return (
    <>
      <ul>
        {featuredStacks.map((stack, index) => (
          <StackCard
            key={`${stack.pubkey}:${stack.tags.find(([name]) => name === 'd')?.[1]}`}
            stack={stack}
            featured={index === 0 && mkStackIndex !== -1}
            last={index === featuredStacks.length - 1}
          />
        ))}
      </ul>
      <Pill to="https://getstacks.dev/" className="mt-10">
        Browse all templates <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
      </Pill>
    </>
  );
}
