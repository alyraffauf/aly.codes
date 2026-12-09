import { ATPROTO_DID } from "@/config/atproto";
import { createAtprotoClient } from "@/lib/atproto/client";

export type RockskyScrobbleRecord = {
  $type: "app.rocksky.scrobble";
  album: string;
  albumArtUrl: string;
  albumArtist: string;
  artist: string;
  artists: RockskyArtist[];
  createdAt: string;
  discNumber: number;
  duration: number;
  isrc: string;
  mbid: string;
  releaseDate: string;
  spotifyLink: string;
  tags: string[];
  title: string;
  trackNumber: number;
  year: number;
};

export type RockskyArtist = {
  mbid: string;
  name: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  return typeof value === "number" ? value : 0;
}

function parseRockskyArtist(value: unknown): RockskyArtist | null {
  if (!isRecord(value) || typeof value.name !== "string") {
    return null;
  }
  return {
    mbid: readString(value, "mbid"),
    name: value.name,
  };
}

function readArray(record: Record<string, unknown>, key: string): unknown[] {
  const value = record[key];
  return Array.isArray(value) ? value : [];
}

function parseRockskyScrobble(value: unknown): RockskyScrobbleRecord | null {
  if (
    !isRecord(value) ||
    value.$type !== "app.rocksky.scrobble" ||
    typeof value.title !== "string" ||
    typeof value.artist !== "string" ||
    typeof value.album !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    return null;
  }

  return {
    $type: "app.rocksky.scrobble",
    album: value.album,
    albumArtUrl: readString(value, "albumArtUrl"),
    albumArtist: readString(value, "albumArtist"),
    artist: value.artist,
    artists: readArray(value, "artists")
      .map(parseRockskyArtist)
      .filter((artist): artist is RockskyArtist => artist !== null),
    createdAt: value.createdAt,
    discNumber: readNumber(value, "discNumber"),
    duration: readNumber(value, "duration"),
    isrc: readString(value, "isrc"),
    mbid: readString(value, "mbid"),
    releaseDate: readString(value, "releaseDate"),
    spotifyLink: readString(value, "spotifyLink"),
    tags: readArray(value, "tags").filter(
      (tag): tag is string => typeof tag === "string",
    ),
    title: value.title,
    trackNumber: readNumber(value, "trackNumber"),
    year: readNumber(value, "year"),
  };
}

export async function getRecentRocksky(
  pds: string | null,
  limit = 4,
): Promise<RockskyScrobbleRecord[]> {
  if (pds === null || pds === "") {
    return [];
  }

  try {
    const response = await createAtprotoClient(pds).get(
      "com.atproto.repo.listRecords",
      {
        params: {
          repo: ATPROTO_DID,
          collection: "app.rocksky.scrobble",
          limit,
          reverse: false,
        },
      },
    );

    if (!response.ok) {
      return [];
    }

    return response.data.records
      .map(({ value }) => parseRockskyScrobble(value))
      .filter((record): record is RockskyScrobbleRecord => record !== null);
  } catch {
    return [];
  }
}
