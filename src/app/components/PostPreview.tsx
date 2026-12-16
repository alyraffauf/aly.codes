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
      className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 px-2 py-3 transition-colors hover:bg-chitsu"
    >
      {showCover ? (
        <img
          src={`/${cover}`}
          alt={title}
          className="size-12 rounded-xs border-2 border-nijimi-0 object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-xs border-2 border-nijimi-0 bg-hyoshi text-sakura/55"
        >
          <Rose className="size-6" />
        </div>
      )}

      <div className="min-w-0">
        <h3 className="text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-tight text-usuzumi-0">
          {description}
        </p>
      </div>

      <span className="flex items-center gap-1 whitespace-nowrap rounded-xs border border-nijimi-0 bg-hyoshi px-2 py-0.5 text-xs text-usuzumi-1">
        <Calendar aria-hidden="true" className="size-3 text-sakura" />
        {date}
      </span>
    </Link>
  );
}
