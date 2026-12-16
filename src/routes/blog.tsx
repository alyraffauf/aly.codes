import type { ReactElement } from "react";
import { Rss } from "lucide-react";
import type { LinksFunction, MetaFunction } from "react-router";
import { PostList } from "@/app/components/PostList";
import { SectionHeading } from "@/app/components/SectionHeading";
import { getAllPosts } from "@/lib/content/posts";
import type { Post } from "@/lib/content/posts";

export const meta: MetaFunction = () => [
  { title: "Blog · Aly Raffauf" },
  { name: "description", content: "Posts by Aly Raffauf" },
];

export const links: LinksFunction = () => [
  { rel: "canonical", href: "https://aly.codes/blog/" },
];

export function loader(): { posts: Post[] } {
  return { posts: getAllPosts() };
}

type BlogProps = {
  loaderData: { posts: Post[] };
};

export default function Blog({ loaderData }: BlogProps): ReactElement {
  return (
    <>
      <SectionHeading as="h1" icon={Rss}>
        Blog
      </SectionHeading>
      <PostList posts={loaderData.posts} />
    </>
  );
}
