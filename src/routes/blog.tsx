import type { ReactElement } from "react";
import type { LinksFunction, MetaFunction } from "react-router";
import { PostList } from "@/app/components/PostList";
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
      <h1 className="mb-4 text-2xl font-semibold">Blog</h1>
      <PostList posts={loaderData.posts} />
    </>
  );
}
