import type { ReactElement } from "react";
import type { BlueskyEmbed } from "@/lib/atproto/bluesky";
import { BlueskyVideoPlayer } from "./BlueskyVideoPlayer";

export function BlueskyEmbedMedia({
  embed,
}: {
  embed: BlueskyEmbed;
}): ReactElement | null {
  if (embed === null) {
    return null;
  }

  if (embed.type === "images") {
    return (
      <div className="grid grid-cols-2 gap-2">
        {embed.images.map((image) => (
          <img
            key={image.thumb}
            src={image.thumb}
            alt={image.alt}
            width={400}
            height={300}
            className="rounded-xs border-2 border-rose-200 object-cover"
          />
        ))}
      </div>
    );
  }

  return <BlueskyVideoPlayer playlist={embed.playlist} thumbnail={embed.thumbnail} />;
}
