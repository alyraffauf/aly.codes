import type { ReactElement } from "react";
import { Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { MetaFunction } from "react-router";
import { BlueskyEmbedContext } from "@/app/components/BlueskyEmbedContext";
import { BlueskyMentions } from "@/app/components/BlueskyMentions";
import { PostMarkdownPre } from "@/app/components/PostMarkdownPre";
import { ATPROTO_DID } from "@/config/atproto";
import { extractBlueskyEmbedRefs, getBlueskyPost } from "@/lib/atproto/bluesky";
import type { BlueskyPostData } from "@/lib/atproto/bluesky";
import { getPostBySlug } from "@/lib/content/posts";
import type { Post } from "@/lib/content/posts";

const postMarkdownComponents = { pre: PostMarkdownPre };

type PostLoaderData = {
  post: Post;
  blueskyPosts: [string, BlueskyPostData | null][];
};

type PostProps = {
  loaderData: PostLoaderData;
};

export async function loader({
  params,
}: {
  params: { slug?: string };
}): Promise<PostLoaderData> {
  const post =
    params.slug !== undefined && params.slug !== ""
      ? getPostBySlug(params.slug)
      : undefined;
  if (!post) {
    throw new Response("Not Found", { status: 404 });
  }

  const blueskyRefs = extractBlueskyEmbedRefs(post.content);
  const fetchedPosts = await Promise.all(blueskyRefs.map(getBlueskyPost));
  const blueskyPosts: [string, BlueskyPostData | null][] = blueskyRefs.map(
    (reference, index) => [reference, fetchedPosts[index] ?? null],
  );
  return { post, blueskyPosts };
}

function postCoverUrl(post: Post): string | undefined {
  return post.cover !== undefined && post.cover !== ""
    ? `https://aly.codes/${post.cover}`
    : undefined;
}

function buildPostSchema(
  post: Post,
  canonicalUrl: string,
  coverUrl: string | undefined,
): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    author: {
      "@id": "https://aly.codes/#aly-raffauf",
      "@type": "Person",
      name: "Aly Raffauf",
    },
    ...(coverUrl === undefined ? {} : { image: coverUrl }),
  }).replaceAll("<", "\\u003c");
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  if (!loaderData) {
    return [{ title: "Post not found · Aly Raffauf" }];
  }

  const { post } = loaderData;
  const canonicalUrl = `https://aly.codes/blog/${post.slug}/`;
  const coverUrl = postCoverUrl(post);

  return [
    { title: `${post.title} · Aly Raffauf` },
    { name: "description", content: post.description },
    { name: "at:author", content: `at://${ATPROTO_DID}` },
    { name: "at:me", content: `at://${ATPROTO_DID}` },
    ...(post.atUri !== undefined && post.atUri !== ""
      ? [{ name: "at:canonical", content: post.atUri }]
      : []),
    { property: "og:type", content: "article" },
    { property: "og:site_name", content: "Aly Raffauf" },
    { property: "og:title", content: post.title },
    { property: "og:description", content: post.description },
    { property: "og:url", content: canonicalUrl },
    { property: "article:published_time", content: post.date },
    ...(coverUrl === undefined ? [] : [{ property: "og:image", content: coverUrl }]),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: post.title },
    { name: "twitter:description", content: post.description },
    ...(coverUrl === undefined ? [] : [{ name: "twitter:image", content: coverUrl }]),
    { tagName: "link", rel: "canonical", href: canonicalUrl },
  ];
};

export default function PostRoute({ loaderData }: PostProps): ReactElement {
  const { post } = loaderData;
  const blueskyDataByRef = new Map(loaderData.blueskyPosts);
  const canonicalUrl = `https://aly.codes/blog/${post.slug}/`;
  const coverUrl = postCoverUrl(post);
  const postSchema = buildPostSchema(post, canonicalUrl, coverUrl);
  const atUri = post.atUri ?? "";
  const cover = post.hideCover === true ? "" : (post.cover ?? "");

  return (
    <article>
      <script
        type="application/ld+json"
        // oxlint-disable-next-line react/no-danger -- JSON-LD schema with '<' escaped via replaceAll
        dangerouslySetInnerHTML={{ __html: postSchema }}
      />
      {atUri !== "" && <link rel="site.standard.document" href={atUri} />}
      <h1 className="mb-3 text-2xl font-semibold">{post.title}</h1>
      <div className="mb-8 flex flex-wrap items-center gap-2 text-xs">
        <span className="flex items-center gap-1 rounded-xs border border-rose-200 bg-rose-50 px-2 py-0.5 text-zinc-700">
          <Calendar aria-hidden="true" className="size-3 text-rose-500" />
          {post.date}
        </span>
        {(post.tags ?? []).map((tag) => (
          <span
            key={tag}
            className="rounded-xs bg-rose-200/70 px-2 py-0.5 text-zinc-700"
          >
            #{tag}
          </span>
        ))}
      </div>

      {cover !== "" && (
        <img
          src={`/${cover}`}
          alt={post.title}
          width={800}
          height={400}
          className="mb-8 rounded-sm border-2 border-rose-200"
        />
      )}

      <div className="prose max-w-none prose-a:text-rose-700 prose-a:hover:underline prose-code:rounded-xs prose-code:bg-rose-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-zinc-800 prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-sm prose-pre:bg-rose-50 prose-pre:text-zinc-800 prose-hr:border-2 prose-hr:border-rose-300 prose-blockquote:rounded-r-xs prose-blockquote:border-l-2 prose-blockquote:border-rose-300 prose-blockquote:bg-rose-50/60 prose-blockquote:py-1 prose-blockquote:pr-4 prose-img:rounded-sm prose-img:border-2 prose-img:border-rose-200 prose-li:marker:text-rose-400 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
        <BlueskyEmbedContext value={blueskyDataByRef}>
          <ReactMarkdown components={postMarkdownComponents}>
            {post.content}
          </ReactMarkdown>
        </BlueskyEmbedContext>
      </div>

      {atUri !== "" && <BlueskyMentions subject={atUri} />}
    </article>
  );
}
