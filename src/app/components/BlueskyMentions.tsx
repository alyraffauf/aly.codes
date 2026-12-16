import type { ReactElement } from "react";
import { MessageCircle } from "lucide-react";
import { BlueskyEmbedCard } from "./BlueskyEmbedCard";
import { SectionHeading } from "./SectionHeading";
import { useBlueskyMentions } from "@/hooks/useBlueskyMentions";

export function BlueskyMentions({ subject }: { subject: string }): ReactElement {
  const { posts, isLoading, loadFailed } = useBlueskyMentions(subject);

  return (
    <section className="not-prose mt-12">
      <SectionHeading icon={MessageCircle}>Mentions</SectionHeading>

      {isLoading && <p className="text-sm text-kasure-2">Loading mentions…</p>}

      {loadFailed && (
        <p className="text-sm text-kasure-2">
          Mentions couldn&apos;t be loaded right now.
        </p>
      )}

      {posts !== null && posts.length === 0 && (
        <p className="text-sm text-kasure-2">
          No mentions yet. Share this post on Bluesky to start the conversation.
        </p>
      )}

      {posts !== null && posts.length > 0 && (
        <div className="flex flex-col gap-4">
          {posts.map((post) => (
            <BlueskyEmbedCard key={post.uri} data={post} />
          ))}
        </div>
      )}
    </section>
  );
}
