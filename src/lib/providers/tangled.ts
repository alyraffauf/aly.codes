import { TANGLED_API } from "@/config/atproto";

export type TangledRepoRecord = {
  description?: string;
  website?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function getTangledStars(repoDid: string): Promise<number | null> {
  try {
    const url = new URL("/xrpc/org.tangled.feed.countStars", TANGLED_API);
    url.searchParams.set("subject", repoDid);
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const data: unknown = await response.json();
    if (!isRecord(data)) {
      return null;
    }
    return typeof data.count === "number" &&
      Number.isSafeInteger(data.count) &&
      data.count >= 0
      ? data.count
      : null;
  } catch {
    return null;
  }
}

function parseTangledManifest(
  data: unknown,
  repoDid: string,
): TangledRepoRecord | null {
  if (
    !isRecord(data) ||
    data.uri !== `at://${repoDid}/org.tangled.repo.manifest/self` ||
    !isRecord(data.value) ||
    data.value.$type !== "org.tangled.repo.manifest"
  ) {
    return null;
  }
  return {
    description:
      typeof data.value.description === "string" ? data.value.description : undefined,
    website: typeof data.value.website === "string" ? data.value.website : undefined,
  };
}

export async function getTangledRepo(
  repoDid: string,
): Promise<TangledRepoRecord | null> {
  try {
    // Bobbin resolves the repo identity to its knot-hosted manifest.
    const url = new URL("/xrpc/org.tangled.repo.getRepoByRepoDid", TANGLED_API);
    url.searchParams.set("repoDid", repoDid);
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const data: unknown = await response.json();
    return parseTangledManifest(data, repoDid);
  } catch {
    return null;
  }
}
