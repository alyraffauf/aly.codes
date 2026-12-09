import type { ReactElement } from "react";
import { Link } from "react-router";

type PostPreviewProps = {
  slug: string;
  title: string;
  date: string;
  description: string;
  cover?: string | null;
  hideCover?: boolean;
};

export function PostPreview({
  slug,
  title,
  date,
  description,
  cover,
  hideCover,
}: PostPreviewProps): ReactElement {
  return (
    <>
      <Link
        key={slug}
        to={`/blog/${slug}`}
        className="block p-4 border-2 border-rose-200 rounded-lg hover:bg-rose-300 transition-colors hover:scale-105 hover:animate-jiggle"
      >
        {cover !== undefined &&
          cover !== null &&
          cover !== "" &&
          hideCover !== true && (
            <div className="relative h-80 mb-3">
              <img src={`/${cover}`} alt={title} className="object-cover rounded" />
            </div>
          )}

        <h3 className="text-lg font-semibold">{title}</h3>

        <p className="text-xs text-zinc-600 mt-1">{date}</p>

        <p className="text-sm text-zinc-600 mt-1">{description}</p>
      </Link>
    </>
  );
}
