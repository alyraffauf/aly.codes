import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import toml from "toml";

const postsDirectory = path.join(process.cwd(), "content/posts");

export type Post = {
  slug: string;
  title: string;
  date: string;
  description: string;
  content: string;
  cover?: string;
  hideCover?: boolean;
  tags?: string[];
  atUri?: string;
};

export function getAllPosts(limit?: number): Post[] {
  const filenames = fs.readdirSync(postsDirectory);

  const posts = filenames
    .filter((name) => name.endsWith(".md"))
    .flatMap((filename) => {
      const slug = filename.replace(/\.md$/, "");
      const fullPath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter(fileContents, {
        delimiters: ["+++", "+++"],
        language: "toml",
        engines: {
          toml: toml.parse.bind(toml),
        },
      });

      if (data.draft === true) {
        return [];
      }

      return [
        {
          slug,
          title: data.title,
          date: data.date,
          description: data.description,
          content,
          cover: data.cover ?? null,
          hideCover: data.hideCover ?? false,
          tags: data.tags ?? [],
          atUri: data.atUri ?? null,
        },
      ];
    })
    .toSorted((a, b) => (a.date < b.date ? 1 : -1));

  return limit ? posts.slice(0, limit) : posts;
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}
