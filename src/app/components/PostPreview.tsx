import type { ReactElement } from "react";
import { Calendar, Rose } from "lucide-react";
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
  const showCover =
    cover !== undefined && cover !== null && cover !== "" && hideCover !== true;

  return (
    <Link
      key={slug}
      to={`/blog/${slug}`}
      className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 px-2 py-3 transition-colors hover:bg-rose-300"
    >
      {showCover ? (
        <img
          src={`/${cover}`}
          alt={title}
          className="size-12 rounded-xs border-2 border-rose-200 object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-xs border-2 border-rose-200 bg-rose-50 text-rose-300"
        >
          <Rose className="size-6" />
        </div>
      )}

      <div className="min-w-0">
        <h3 className="text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-tight text-zinc-600">
          {description}
        </p>
      </div>

      <span className="flex items-center gap-1 whitespace-nowrap rounded-xs border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-zinc-700">
        <Calendar aria-hidden="true" className="size-3 text-rose-500" />
        {date}
      </span>
    </Link>
  );
}
