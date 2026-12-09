import type { ReactElement } from "react";
import { AudioLines, FolderGit, Rss } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { MetaFunction } from "react-router";
import { MarkdownParagraph } from "@/app/components/MarkdownParagraph";
import { PostList } from "@/app/components/PostList";
import { ProjectList } from "@/app/components/ProjectList";
import { ScrobbleList } from "@/app/components/ScrobbleList";
import { SocialLinkList } from "@/app/components/SocialLinkList";
import { ATPROTO_DID } from "@/config/atproto";
import { getAtprotoIdentity } from "@/lib/atproto/identity";
import { getAboutContent } from "@/lib/content/about";
import { getAllPosts } from "@/lib/content/posts";
import type { Post } from "@/lib/content/posts";

export const meta: MetaFunction = () => [
  { title: "Aly Raffauf" },
  { tagName: "link", rel: "canonical", href: "https://aly.codes/" },
];

export async function loader(): Promise<{
  aboutContent: string;
  pds: string | null;
  posts: Post[];
}> {
  const identity = await getAtprotoIdentity(ATPROTO_DID);
  return {
    aboutContent: getAboutContent(),
    pds: identity?.pds ?? null,
    posts: getAllPosts(),
  };
}

const markdownComponents = { p: MarkdownParagraph };

type HomeProps = {
  loaderData: { aboutContent: string; pds: string | null; posts: Post[] };
};

export default function Home({ loaderData }: HomeProps): ReactElement {
  return (
    <>
      <section className="mb-12">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-stretch">
          <img
            src="/profile.jpg"
            alt="Aly Raffauf"
            width={256}
            height={256}
            className="h-60 w-60 shrink-0 rounded-lg object-cover md:h-auto md:w-64"
          />
          <div className="flex w-full flex-1 flex-col justify-between gap-4">
            <div className="prose max-w-none prose-p:my-2.5 prose-p:first:mt-0 prose-p:last:mb-0 prose-a:text-rose-700 prose-a:hover:underline">
              <ReactMarkdown components={markdownComponents}>
                {loaderData.aboutContent}
              </ReactMarkdown>
            </div>
            <SocialLinkList />
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-semibold">
          <span className="flex items-center gap-2">
            <FolderGit /> Recent Projects
          </span>
        </h2>
        <ProjectList limit={8} />
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-semibold">
          <span className="flex items-center gap-2">
            <AudioLines /> Recent Listens
          </span>
        </h2>
        <ScrobbleList pds={loaderData.pds} limit={3} />
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-semibold">
          <span className="flex items-center gap-2">
            <Rss /> Recent Blogs
          </span>
        </h2>
        <PostList posts={loaderData.posts} limit={3} />
      </section>
    </>
  );
}
