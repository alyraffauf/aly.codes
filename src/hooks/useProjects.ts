import { useSyncExternalStore } from "react";
import type { ProjectProps } from "@/app/components/Project";
import { projects } from "@/content/projects";
import type { GithubProject, TangledProject } from "@/content/projects";
import { getRepoData } from "@/lib/providers/github";
import { getTangledRepo, getTangledStars } from "@/lib/providers/tangled";

const CACHE_KEY = "projectsData:v3";
const CACHE_TIME_KEY = "projectsDataTime:v3";
const CACHE_TTL_MS = 600_000;

export type ProjectsSnapshot = {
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

const REQUIRED_PROJECT_STRING_KEYS = ["title", "description", "language", "link"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProjectProps(value: unknown): value is ProjectProps {
  if (!isRecord(value) || typeof value.stars !== "number") {
    return false;
  }
  return REQUIRED_PROJECT_STRING_KEYS.every((key) => typeof value[key] === "string");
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

type FetchedProject = ProjectProps & { stars: number };

type FetchResult = {
  project: FetchedProject;
  ok: boolean;
};

async function fetchGithubProject(project: GithubProject): Promise<FetchResult> {
  const fallbackLink = `https://github.com/${project.repo}`;
  const repoData = await getRepoData(project.repo);
  if (!repoData) {
    return {
      ok: false,
      project: {
        title: project.title,
        description: "No description",
        language: "Unknown",
        link: fallbackLink,
        stars: 0,
      },
    };
  }

  return {
    ok: true,
    project: {
      title: project.title,
      description: nonEmpty(repoData.description) ?? "No description",
      language: nonEmpty(repoData.language) ?? "Unknown",
      link: nonEmpty(repoData.homepage) ?? nonEmpty(repoData.html_url) ?? fallbackLink,
      stars: repoData.stargazers_count,
    },
  };
}

async function fetchTangledProject(project: TangledProject): Promise<FetchResult> {
  const [repo, stars] = await Promise.all([
    getTangledRepo(project.repoDid),
    getTangledStars(project.repoDid),
  ]);

  return {
    ok: repo !== null && stars !== null,
    project: {
      title: project.title,
      description: nonEmpty(repo?.description) ?? "No description",
      language: project.language,
      link: nonEmpty(repo?.website) ?? `https://tangled.org/${project.repo}`,
      stars: stars ?? 0,
    },
  };
}

type FetchAllResult = {
  projects: FetchedProject[];
  allSucceeded: boolean;
  anySucceeded: boolean;
};

async function fetchAllProjects(): Promise<FetchAllResult> {
  const results = await Promise.all(
    projects.map((project) =>
      project.source === "github"
        ? fetchGithubProject(project)
        : fetchTangledProject(project),
    ),
  );

  const sorted = results
    .map((result) => result.project)
    .toSorted((a, b) => b.stars - a.stars);

  return {
    projects: sorted,
    allSucceeded: results.every((result) => result.ok),
    anySucceeded: results.some((result) => result.ok),
  };
}

function writeCachedProjects(data: FetchedProject[], now: number) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(CACHE_TIME_KEY, String(now));
  } catch {
    // Ignore storage write errors (e.g., private browsing quota).
  }
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

async function refreshProjects() {
  if (inFlight) {
    return;
  }
  inFlight = true;

  try {
    const result = await fetchAllProjects();

    if (result.allSucceeded) {
      const now = Date.now();
      writeCachedProjects(result.projects, now);
      cachedAt = now;
    }

    if (result.anySucceeded || snapshot.projectsWithData.length === 0) {
      snapshot = { projectsWithData: result.projects, isLoading: false };
      notifyListeners();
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

export function useProjects(): ProjectsSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
