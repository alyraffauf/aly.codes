import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import toml from "toml";

const postsDirectory = path.join(process.cwd(), "content/posts");

export type PostFrontmatter = {
  title: string;
  date: string;
  description: string;
  draft: boolean;
  cover?: string;
  hideCover: boolean;
  tags: string[];
  atUri?: string;
};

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

function readOptionalString(
  record: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = record[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

function readStringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

export function parsePostFrontmatter(raw: string): {
  frontmatter: PostFrontmatter;
  content: string;
} {
  const parsed = matter(raw, {
    delimiters: ["+++", "+++"],
    language: "toml",
    engines: {
      toml: toml.parse.bind(toml),
    },
  });
  const data: Record<string, unknown> = parsed.data;

  return {
    frontmatter: {
      title: readOptionalString(data, "title") ?? "",
      date: readOptionalString(data, "date") ?? "",
      description: readOptionalString(data, "description") ?? "",
      draft: data.draft === true,
      cover: readOptionalString(data, "cover"),
      hideCover: data.hideCover === true,
      tags: readStringArray(data, "tags"),
      atUri: readOptionalString(data, "atUri"),
    },
    content: parsed.content,
  };
}

export function getAllPosts(limit?: number): Post[] {
  const filenames = fs.readdirSync(postsDirectory);

  const posts = filenames
    .filter((name) => name.endsWith(".md"))
    .flatMap((filename) => {
      const slug = filename.replace(/\.md$/, "");
      const fullPath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { frontmatter, content } = parsePostFrontmatter(fileContents);

      if (frontmatter.draft) {
        return [];
      }

      return [
        {
          slug,
          title: frontmatter.title,
          date: frontmatter.date,
          description: frontmatter.description,
          content,
          cover: frontmatter.cover,
          hideCover: frontmatter.hideCover,
          tags: frontmatter.tags,
          atUri: frontmatter.atUri,
        },
      ];
    })
    .toSorted((a, b) => (a.date < b.date ? 1 : -1));

  return limit !== undefined && limit > 0 ? posts.slice(0, limit) : posts;
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}
