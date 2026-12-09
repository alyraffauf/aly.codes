import { useSyncExternalStore } from "react";
import type { ProjectProps } from "@/app/components/Project";
import { projects } from "@/content/projects";
import { getRepoData } from "@/lib/providers/github";
import { getTangledRepo, getTangledStars } from "@/lib/providers/tangled";

const CACHE_KEY = "projectsData:v2";
const CACHE_TIME_KEY = "projectsDataTime:v2";
const CACHE_TTL_MS = 600_000;

type ProjectsSnapshot = {
  projectsWithData: ProjectProps[];
  isLoading: boolean;
};

const INITIAL_SNAPSHOT: ProjectsSnapshot = {
  projectsWithData: [],
  isLoading: true,
};

let snapshot: ProjectsSnapshot = INITIAL_SNAPSHOT;
let cachedAt: number | null = null;
let initializedFromCache = false;
let inFlight = false;
const listeners = new Set<() => void>();

function getServerSnapshot(): ProjectsSnapshot {
  return INITIAL_SNAPSHOT;
}

function nonEmpty(value: string | null | undefined): string | undefined {
  return value !== null && value !== undefined && value !== "" ? value : undefined;
}

function isProjectProps(value: unknown): value is ProjectProps {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "title" in value &&
    typeof value.title === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "language" in value &&
    typeof value.language === "string" &&
    "link" in value &&
    typeof value.link === "string" &&
    "stars" in value &&
    typeof value.stars === "number"
  );
}

function readCachedProjects(): { data: ProjectProps[]; timestamp: number } | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const cacheTime = localStorage.getItem(CACHE_TIME_KEY);
    const timestamp = Number(cacheTime);

    if (
      cached !== null &&
      cacheTime !== null &&
      cacheTime !== "" &&
      Date.now() - timestamp < CACHE_TTL_MS
    ) {
      const parsed: unknown = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.every(isProjectProps)) {
        return { data: parsed, timestamp };
      }
    }
  } catch {
    // Corrupted or unavailable cache; fall through to refetch.
  }

  return null;
}

function ensureInitializedFromCache() {
  if (initializedFromCache) {
    return;
  }
  initializedFromCache = true;

  const cached = readCachedProjects();
  if (cached) {
    snapshot = { projectsWithData: cached.data, isLoading: false };
    cachedAt = cached.timestamp;
  }
}

async function fetchAllProjects(): Promise<ProjectProps[]> {
  const data = await Promise.all(
    projects.map(async (project) => {
      if (project.source === "github") {
        const repoData = await getRepoData(project.repo);

        return {
          title: project.title,
          description: nonEmpty(repoData?.description) ?? "No description",
          language: nonEmpty(repoData?.language) ?? "Unknown",
          link:
            nonEmpty(repoData?.homepage) ??
            nonEmpty(repoData?.html_url) ??
            `https://github.com/${project.repo}`,
          stars: repoData?.stargazers_count ?? 0,
        };
      }

      const [repo, stars] = await Promise.all([
        getTangledRepo(project.repoDid),
        getTangledStars(project.repoDid),
      ]);

      return {
        title: project.title,
        description: nonEmpty(repo?.description) ?? "No description",
        language: project.language,
        link: nonEmpty(repo?.website) ?? `https://tangled.org/${project.repo}`,
        stars,
      };
    }),
  );

  return data.toSorted((a, b) => b.stars - a.stars);
}

async function refreshProjects() {
  if (inFlight) {
    return;
  }
  inFlight = true;

  try {
    const sorted = await fetchAllProjects();
    const now = Date.now();

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(sorted));
      localStorage.setItem(CACHE_TIME_KEY, String(now));
    } catch {
      // Ignore storage write errors (e.g., private browsing quota).
    }

    cachedAt = now;
    snapshot = { projectsWithData: sorted, isLoading: false };
    for (const listener of listeners) {
      listener();
    }
  } finally {
    inFlight = false;
  }
}

function getSnapshot(): ProjectsSnapshot {
  ensureInitializedFromCache();
  return snapshot;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  ensureInitializedFromCache();

  const isStale = cachedAt === null || Date.now() - cachedAt >= CACHE_TTL_MS;
  if (isStale) {
    void refreshProjects();
  }

  return () => {
    listeners.delete(listener);
  };
}

export function useProjects() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
