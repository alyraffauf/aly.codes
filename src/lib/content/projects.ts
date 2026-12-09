import fs from "node:fs";
import path from "node:path";

const projectsPath = path.join(process.cwd(), "content/projects.md");

export function getProjectsContent(): string {
  return fs.readFileSync(projectsPath, "utf8");
}
