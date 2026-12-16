import { config } from "dotenv";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { Client, ok } from "@atcute/client";
import { PasswordSession } from "@atcute/password-session";
import type {} from "@atcute/atproto";
import type {} from "@atcute/standard-site";
import { parsePostFrontmatter } from "../src/lib/content/posts";

const SITE_URL = "https://aly.codes";
const SITE_NAME = "Aly Raffauf";
const SITE_DESCRIPTION = "Aly's corner of the internet.";
const SITE_ICON = "profile.jpg";

const POSTS_DIR = path.join(process.cwd(), "content/posts");
const STANDARD_SITE_CONFIG = path.join(process.cwd(), "src/config/standard-site.ts");

const PUBLICATION_COLLECTION = "site.standard.publication";
const DOCUMENT_COLLECTION = "site.standard.document";
const MAX_BLOB_BYTES = 1_000_000;

function rgb(r: number, g: number, b: number) {
  return {
    $type: "site.standard.theme.color#rgb",
    r,
    g,
    b,
  };
}

// Matches the site's madoromi palette: kami (#f8eff3), sumi (#624b55),
// sakura (#d84a92) accent.
const BASIC_THEME = {
  $type: "site.standard.theme.basic",
  background: rgb(248, 239, 243),
  foreground: rgb(98, 75, 85),
  accent: rgb(216, 74, 146),
  accentForeground: rgb(248, 239, 243),
};

const MIME_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
};

config({ path: path.join(process.cwd(), ".env.local") });

async function loadImageBlob(
  imagePath: string,
): Promise<{ data: Uint8Array; mimeType: string }> {
  const fullPath = path.join(process.cwd(), "public", imagePath);
  const buffer = fs.readFileSync(fullPath);
  const mimeType = MIME_TYPES[path.extname(imagePath).toLowerCase()];
  if (mimeType === undefined) {
    throw new Error(`Unsupported image type: ${imagePath}`);
  }

  if (buffer.length <= MAX_BLOB_BYTES) {
    return { data: buffer, mimeType };
  }

  // Standard.site blob fields (coverImage, icon) must be under 1MB;
  // re-encode oversized images as webp at shrinking quality/size until they fit.
  let quality = 80;
  const metadata = await sharp(buffer).metadata();
  let width = metadata.width;
  let resized: Uint8Array = buffer;
  while (resized.length > MAX_BLOB_BYTES && quality >= 20) {
    let pipeline = sharp(buffer).webp({ quality });
    if (width) {
      pipeline = pipeline.resize({ width, withoutEnlargement: true });
    }
    // oxlint-disable-next-line no-await-in-loop -- re-encoding shrinks iteratively until under MAX_BLOB_BYTES
    resized = await pipeline.toBuffer();
    quality -= 15;
    if (width) {
      width = Math.round(width * 0.85);
    }
  }

  return { data: resized, mimeType: "image/webp" };
}

function extractRkey(atUri: string): string {
  const rkey = atUri.split("/").at(-1);
  if (rkey === undefined || rkey === "") {
    throw new Error(`Invalid AT URI: ${atUri}`);
  }
  return rkey;
}

function createUploadBlob(data: Uint8Array, mimeType: string): Blob {
  const bytes = new Uint8Array(data.byteLength);
  bytes.set(data);
  return new Blob([bytes.buffer], { type: mimeType });
}

function stripMarkdown(markdown: string): string {
  return markdown
    .replaceAll(/```[\s\S]*?```/g, "")
    .replaceAll(/`([^`]+)`/g, "$1")
    .replaceAll(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replaceAll(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replaceAll(/^#{1,6}\s+/gm, "")
    .replaceAll(/^>\s?/gm, "")
    .replaceAll(/(\*\*|__)(.*?)\1/g, "$2")
    .replaceAll(/(\*|_)(.*?)\1/g, "$2")
    .replaceAll(/^[-*+]\s+/gm, "")
    .replaceAll(/^\d+\.\s+/gm, "")
    .trim();
}

function setFrontmatterField(raw: string, field: string, value: string): string {
  const escaped = value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
  const line = `${field} = "${escaped}"`;
  const fieldRegex = new RegExp(`^${field}\\s*=.*$`, "m");

  const match = raw.match(/^\+\+\+\n([\s\S]*?)\n\+\+\+/);
  const block = match?.[1];
  if (!match || block === undefined) {
    throw new Error("Could not find frontmatter block");
  }

  const newBlock = fieldRegex.test(block)
    ? block.replace(fieldRegex, line)
    : `${block}\n${line}`;

  return raw.replace(match[0], `+++\n${newBlock}\n+++`);
}

async function main() {
  const handle = process.env.ATPROTO_HANDLE;
  const password = process.env.ATPROTO_APP_PASSWORD;
  const service = process.env.ATPROTO_SERVICE ?? "https://aly.social";

  if (
    handle === undefined ||
    handle === "" ||
    password === undefined ||
    password === ""
  ) {
    throw new Error(
      "ATPROTO_HANDLE and ATPROTO_APP_PASSWORD must be set (see .env.local)",
    );
  }

  const session = await PasswordSession.login({
    service,
    identifier: handle,
    password,
  });
  const rpc = new Client({ handler: session });
  const did = session.did;

  const { data: iconData, mimeType: iconMimeType } = await loadImageBlob(SITE_ICON);
  const { blob: icon } = await ok(
    rpc.post("com.atproto.repo.uploadBlob", {
      input: createUploadBlob(iconData, iconMimeType),
    }),
  );

  const existingPubs = await ok(
    rpc.get("com.atproto.repo.listRecords", {
      params: { repo: did, collection: PUBLICATION_COLLECTION },
    }),
  );

  let publicationUri: string;
  const existingRecord = existingPubs.records[0];
  if (existingRecord === undefined) {
    const created = await ok(
      rpc.post("com.atproto.repo.createRecord", {
        input: {
          repo: did,
          collection: PUBLICATION_COLLECTION,
          record: {
            $type: PUBLICATION_COLLECTION,
            url: SITE_URL,
            name: SITE_NAME,
            description: SITE_DESCRIPTION,
            icon,
            basicTheme: BASIC_THEME,
            preferences: { showInDiscover: true },
          },
        },
      }),
    );
    publicationUri = created.uri;
    console.log(`Created publication record: ${publicationUri}`);
  } else {
    publicationUri = existingRecord.uri;
    await ok(
      rpc.post("com.atproto.repo.putRecord", {
        input: {
          repo: did,
          collection: PUBLICATION_COLLECTION,
          rkey: extractRkey(existingRecord.uri),
          record: {
            $type: PUBLICATION_COLLECTION,
            url: SITE_URL,
            name: SITE_NAME,
            description: SITE_DESCRIPTION,
            icon,
            basicTheme: BASIC_THEME,
            preferences: { showInDiscover: true },
          },
        },
      }),
    );
    console.log(`Updated publication record: ${publicationUri}`);
  }

  fs.writeFileSync(
    STANDARD_SITE_CONFIG,
    `// Populated by \`bun run sync:standard-site\`. Do not edit by hand.\nexport const PUBLICATION_URI: string = "${publicationUri}";\n`,
  );

  const filenames = fs.readdirSync(POSTS_DIR).filter((name) => name.endsWith(".md"));

  async function syncPost(filename: string) {
    const fullPath = path.join(POSTS_DIR, filename);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { frontmatter, content } = parsePostFrontmatter(raw);

    if (frontmatter.draft) {
      return;
    }

    const slug = filename.replace(/\.md$/, "");

    let coverImage;
    if (frontmatter.cover !== undefined) {
      const { data: blobData, mimeType } = await loadImageBlob(frontmatter.cover);
      const { blob } = await ok(
        rpc.post("com.atproto.repo.uploadBlob", {
          input: createUploadBlob(blobData, mimeType),
        }),
      );
      coverImage = blob;
    }

    const record = {
      $type: DOCUMENT_COLLECTION,
      site: publicationUri,
      title: frontmatter.title,
      path: `/blog/${slug}/`,
      description: frontmatter.description === "" ? undefined : frontmatter.description,
      publishedAt: new Date(frontmatter.date).toISOString(),
      tags: frontmatter.tags.length > 0 ? frontmatter.tags : undefined,
      textContent: stripMarkdown(content),
      coverImage,
    };

    let documentUri: string;
    if (frontmatter.atUri === undefined) {
      const created = await ok(
        rpc.post("com.atproto.repo.createRecord", {
          input: { repo: did, collection: DOCUMENT_COLLECTION, record },
        }),
      );
      documentUri = created.uri;
      fs.writeFileSync(fullPath, setFrontmatterField(raw, "atUri", documentUri));
      console.log(`Created document record for ${slug}: ${documentUri}`);
    } else {
      const rkey = extractRkey(frontmatter.atUri);
      await ok(
        rpc.post("com.atproto.repo.putRecord", {
          input: { repo: did, collection: DOCUMENT_COLLECTION, rkey, record },
        }),
      );
      documentUri = frontmatter.atUri;
      console.log(`Updated document record for ${slug}: ${documentUri}`);
    }
  }

  for (const filename of filenames) {
    // oxlint-disable-next-line no-await-in-loop -- sync posts sequentially to avoid PDS rate limits
    await syncPost(filename);
  }
}

try {
  await main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
