import type { ReactElement } from "react";
import { Star } from "lucide-react";

export type ProjectProps = {
  title: string;
  description: string;
  link: string;
  stars?: number;
  language: string;
};

function getLanguageColor(language: string): string {
  const colors: Record<string, string> = {
    Gleam: "bg-kaki/20 text-botan",
    Go: "bg-sora/20 text-ruri",
    TypeScript: "bg-lang-ts/18 text-lang-ts",
    JavaScript: "bg-lang-js/18 text-lang-js",
    Python: "bg-yamabuki/20 text-wakaba",
    Rust: "bg-lang-rust/18 text-lang-rust",
    Nix: "bg-lang-nix/18 text-lang-nix",
    Shell: "bg-nijimi-0/70 text-sumi",
    CSS: "bg-lang-css/18 text-lang-css",
  };

  return colors[language] ?? "bg-nijimi-0/70 text-sumi";
}

export function Project({
  title,
  description,
  language,
  link,
  stars,
}: ProjectProps): ReactElement {
  return (
    <a
      href={link}
      target="_blank"
      className="block border-r border-b border-nijimi-0 p-4 transition-colors hover:bg-chitsu md:last:odd:col-span-2"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">{title}</h3>

        <div className="flex gap-2 text-sm shrink-0">
          <span className={`${getLanguageColor(language)} px-2 py-0.5 rounded-xs`}>
            {language}
          </span>
          <span className="flex items-center gap-1 rounded-xs border border-nijimi-0 bg-hyoshi px-2 py-0.5 text-usuzumi-1">
            <Star aria-hidden="true" className="size-3.5 fill-kaki/30 text-sakura" />
            {stars}
          </span>
        </div>
      </div>

      <p className="mt-1 text-sm text-usuzumi-0">{description}</p>
    </a>
  );
}
