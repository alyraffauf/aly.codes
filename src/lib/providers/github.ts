export type RepoData = {
  description: string | null;
  homepage: string | null;
  html_url: string;
  language: string;
  stargazers_count: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseRepoData(value: unknown): RepoData | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.html_url !== "string" ||
    typeof value.stargazers_count !== "number"
  ) {
    return null;
  }
  return {
    description: typeof value.description === "string" ? value.description : null,
    homepage: typeof value.homepage === "string" ? value.homepage : null,
    html_url: value.html_url,
    language: typeof value.language === "string" ? value.language : "",
    stargazers_count: value.stargazers_count,
  };
}

export async function getRepoData(githubRepo: string): Promise<RepoData | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${githubRepo}`);
    if (!response.ok) {
      return null;
    }
    const data: unknown = await response.json();
    return parseRepoData(data);
  } catch {
    return null;
  }
}
