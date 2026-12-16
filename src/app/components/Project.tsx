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
    Gleam: "bg-pink-200",
    Go: "bg-cyan-200",
    TypeScript: "bg-blue-200",
    JavaScript: "bg-yellow-200",
    Python: "bg-green-200",
    Rust: "bg-orange-200",
    Nix: "bg-indigo-200",
    Shell: "bg-zinc-200",
    CSS: "bg-purple-200",
  };

  return colors[language] ?? "bg-zinc-500";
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
      className="block border-r border-b border-rose-200 p-4 transition-colors hover:bg-rose-300 md:last:odd:col-span-2"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">{title}</h3>

        <div className="flex gap-2 text-sm shrink-0">
          <span className={`${getLanguageColor(language)} px-2 py-0.5 rounded-xs`}>
            {language}
          </span>
          <span className="flex items-center gap-1 rounded-xs border border-rose-200 bg-rose-50 px-2 py-0.5">
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-300 text-amber-500"
            />
            {stars}
          </span>
        </div>
      </div>

      <p className="text-sm text-zinc-600 mt-1">{description}</p>
    </a>
  );
}
