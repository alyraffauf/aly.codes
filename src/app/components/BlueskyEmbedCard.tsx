import type { ReactElement } from "react";
import { Heart, MessageCircle, Repeat2 } from "lucide-react";
import { FaBluesky } from "react-icons/fa6";
import { blueskyPostUrl } from "@/lib/atproto/bluesky";
import type { BlueskyPostData } from "@/lib/atproto/bluesky";
import { BlueskyEmbedMedia } from "./BlueskyEmbedMedia";

function formatDate(iso: string): string {
  if (!iso) {
    return "----";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "----";
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BlueskyEmbedCard({
  data,
}: {
  data: BlueskyPostData | null;
}): ReactElement | null {
  if (!data) {
    return null;
  }

  const url = blueskyPostUrl(data);
  const authorName = data.author.displayName ?? data.author.handle;
  const avatar = data.author.avatar ?? "";

  return (
    <div className="not-prose my-6 flex flex-col gap-3 rounded-sm border-2 border-nijimi-0 bg-hyoshi p-4">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col gap-3 no-underline"
      >
        <div className="flex items-center gap-3">
          {avatar !== "" && (
            <img
              src={avatar}
              alt={authorName}
              width={40}
              height={40}
              className="rounded-xs border-2 border-nijimi-0"
            />
          )}
          <div className="flex flex-col leading-tight">
            <span className="font-semibold text-sumi">{authorName}</span>
            <span className="text-sm text-kasure-2">@{data.author.handle}</span>
          </div>
          <FaBluesky className="ml-auto h-5 w-5 shrink-0 text-sora" />
        </div>

        <p className="whitespace-pre-line text-sumi">{data.text}</p>
      </a>

      <BlueskyEmbedMedia embed={data.embed} />

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-wrap items-center gap-2 text-xs text-usuzumi-1 no-underline"
      >
        <span className="rounded-xs border border-nijimi-0 bg-kami px-2 py-0.5">
          {formatDate(data.createdAt)}
        </span>
        <span className="flex items-center gap-1 rounded-xs border border-nijimi-0 bg-kami px-2 py-0.5">
          <Heart aria-hidden="true" className="size-3.5 fill-kaki/30 text-sakura" />
          {data.likeCount}
        </span>
        <span className="flex items-center gap-1 rounded-xs border border-nijimi-0 bg-kami px-2 py-0.5">
          <Repeat2 aria-hidden="true" className="size-3.5 text-wakaba" />
          {data.repostCount}
        </span>
        <span className="flex items-center gap-1 rounded-xs border border-nijimi-0 bg-kami px-2 py-0.5">
          <MessageCircle
            aria-hidden="true"
            className="size-3.5 fill-sora/20 text-tokiwa"
          />
          {data.replyCount}
        </span>
      </a>
    </div>
  );
}
