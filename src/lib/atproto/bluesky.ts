import { createAtprotoClient } from "@/lib/atproto/client";
import type { ResourceUri } from "@atcute/lexicons";

export type BlueskyEmbed =
  | { type: "images"; images: { thumb: string; alt: string }[] }
  | { type: "video"; thumbnail: string; playlist: string }
  | null;

export type BlueskyPostData = {
  uri: string;
  author: {
    handle: string;
    displayName?: string;
    avatar?: string;
  };
  text: string;
  createdAt: string;
  likeCount: number;
  repostCount: number;
  replyCount: number;
  embed: BlueskyEmbed;
};

export function blueskyPostUrl(data: BlueskyPostData): string {
  const rkey = data.uri.split("/").pop();
  return `https://bsky.app/profile/${data.author.handle}/post/${rkey}`;
}

const BLUESKY_CODE_BLOCK_REGEX = /```bsky\s*\n(.+?)\n```/g;

export function extractBlueskyEmbedRefs(content: string): string[] {
  return [...content.matchAll(BLUESKY_CODE_BLOCK_REGEX)].flatMap((match) => {
    const reference = match[1];
    return reference === undefined ? [] : [reference.trim()];
  });
}

const BLUESKY_PUBLIC_API = "https://public.api.bsky.app";
const POST_BATCH_SIZE = 25;

type BlueskyPostView = {
  uri: string;
  author: { handle: string; displayName?: string; avatar?: string };
  record?: { text?: string; createdAt?: string };
  indexedAt?: string;
  likeCount?: number;
  repostCount?: number;
  replyCount?: number;
  embed?: {
    $type: string;
    images?: { thumb: string; alt?: string }[];
    thumbnail?: string;
    playlist?: string;
  };
};

function parseBlueskyEmbed(embed: BlueskyPostView["embed"]): BlueskyEmbed {
  if (embed?.$type === "app.bsky.embed.images#view") {
    return {
      type: "images",
      images: (embed.images ?? []).map((image) => ({
        thumb: image.thumb,
        alt: image.alt ?? "",
      })),
    };
  }
  if (embed?.$type === "app.bsky.embed.video#view") {
    return {
      type: "video",
      thumbnail: embed.thumbnail ?? "",
      playlist: embed.playlist ?? "",
    };
  }
  return null;
}

function parseBlueskyPostView(post: BlueskyPostView): BlueskyPostData {
  const record = post.record ?? {};
  return {
    uri: post.uri,
    author: {
      handle: post.author.handle,
      displayName: post.author.displayName,
      avatar: post.author.avatar,
    },
    text: record.text ?? "",
    createdAt: record.createdAt ?? post.indexedAt ?? "",
    likeCount: post.likeCount ?? 0,
    repostCount: post.repostCount ?? 0,
    replyCount: post.replyCount ?? 0,
    embed: parseBlueskyEmbed(post.embed),
  };
}

function isResourceUri(value: string): value is ResourceUri {
  return value.startsWith("at://");
}

export async function getBlueskyPostsByUris(
  atUris: string[],
): Promise<(BlueskyPostData | null)[]> {
  if (atUris.length === 0) {
    return [];
  }

  const found = new Map<string, BlueskyPostData>();
  const validUris = atUris.filter(isResourceUri);
  const batches: ResourceUri[][] = [];
  for (let index = 0; index < validUris.length; index += POST_BATCH_SIZE) {
    batches.push(validUris.slice(index, index + POST_BATCH_SIZE));
  }

  const batchResults = await Promise.all(
    batches.map(async (batch): Promise<BlueskyPostView[]> => {
      try {
        const response = await createAtprotoClient(BLUESKY_PUBLIC_API).get(
          "app.bsky.feed.getPosts",
          { params: { uris: batch } },
        );
        return response.ok ? response.data.posts : [];
      } catch {
        return [];
      }
    }),
  );

  for (const posts of batchResults) {
    for (const post of posts) {
      const parsed = parseBlueskyPostView(post);
      found.set(parsed.uri, parsed);
    }
  }

  return atUris.map((uri) => found.get(uri) ?? null);
}

export async function getBlueskyPost(atUri: string): Promise<BlueskyPostData | null> {
  const [post] = await getBlueskyPostsByUris([atUri]);
  return post ?? null;
}
