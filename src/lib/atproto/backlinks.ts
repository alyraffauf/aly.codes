import { CONSTELLATION } from "@/config/atproto";
import { createAtprotoClient } from "@/lib/atproto/client";

const DOCUMENT_BACKLINK_SOURCE =
  "app.bsky.feed.post:embed.external.associatedRefs[com.atproto.repo.strongRef].uri";
const PAGE_SIZE = 100;

export type BacklinkRecord = {
  did: string;
  collection: string;
  rkey: string;
};

type BacklinksResponse = {
  records?: BacklinkRecord[];
  cursor?: string | null;
};

export function backlinkAtUri(record: BacklinkRecord): string {
  return `at://${record.did}/${record.collection}/${record.rkey}`;
}

function isColonSeparated(value: string): value is `${string}:${string}` {
  return value.includes(":");
}

type BacklinksPageParams = {
  subject: `${string}:${string}`;
  source: `${string}:${string}`;
  pageSize: number;
  cursor: string;
};

async function fetchBacklinksPage({
  subject,
  source,
  pageSize,
  cursor,
}: BacklinksPageParams): Promise<{ records: BacklinkRecord[]; cursor: string }> {
  const response = await createAtprotoClient(CONSTELLATION).get(
    "blue.microcosm.links.getBacklinks",
    {
      params: {
        subject,
        source,
        limit: pageSize,
        cursor: cursor === "" ? undefined : cursor,
      },
    },
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch backlinks: ${response.status}`);
  }
  const page: BacklinksResponse = response.data;
  return {
    records: page.records ?? [],
    cursor: page.cursor ?? "",
  };
}

export async function fetchBacklinks(
  subject: string,
  source: string = DOCUMENT_BACKLINK_SOURCE,
  limit?: number,
): Promise<BacklinkRecord[]> {
  if (!isColonSeparated(subject) || !isColonSeparated(source)) {
    return [];
  }

  const maxRecords = limit ?? Number.POSITIVE_INFINITY;
  const allRecords: BacklinkRecord[] = [];
  let cursor = "";

  do {
    const pageSize = Math.min(PAGE_SIZE, maxRecords - allRecords.length);
    if (pageSize <= 0) {
      break;
    }

    // oxlint-disable-next-line no-await-in-loop -- cursor pagination requires awaiting each page sequentially
    const page = await fetchBacklinksPage({ subject, source, pageSize, cursor });
    allRecords.push(...page.records);
    cursor = page.cursor;
  } while (cursor !== "");

  return allRecords.slice(0, maxRecords);
}
