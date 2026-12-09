import fs from "node:fs";
import path from "node:path";

const aboutPath = path.join(process.cwd(), "content/about.md");

export function getAboutContent(): string {
  return fs.readFileSync(aboutPath, "utf8");
}
