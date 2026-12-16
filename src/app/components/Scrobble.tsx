import type { ReactElement } from "react";
import { Music2 } from "lucide-react";
import type { RockskyScrobbleRecord } from "@/lib/providers/rocksky";

type ScrobbleProps = Pick<
  RockskyScrobbleRecord,
  "album" | "artist" | "createdAt" | "title" | "spotifyLink"
> & {
  albumArt?: string;
};

function formatRelativeTime(createdAt: string) {
  const elapsedMinutes = Math.round(
    (Date.now() - new Date(createdAt).getTime()) / 60000,
  );

  if (elapsedMinutes < 1) {
    return "just now";
  }
  if (elapsedMinutes < 60) {
    return `${elapsedMinutes} min ago`;
  }

  const elapsedHours = Math.round(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${elapsedHours} hr ago`;
  }

  return `${Math.round(elapsedHours / 24)} days ago`;
}

export function Scrobble({
  title,
  artist,
  album,
  createdAt,
  spotifyLink,
  albumArt,
  index,
}: ScrobbleProps & { index: number }): ReactElement {
  return (
    <a
      href={spotifyLink}
      target="_blank"
      rel="noreferrer"
      className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 px-2 py-3 transition-colors hover:bg-rose-300"
    >
      {albumArt !== undefined && albumArt !== "" ? (
        <img
          src={albumArt}
          alt={`${album} album art`}
          width={48}
          height={48}
          className={`size-12 rounded-xs border-2 border-rose-200 object-cover shadow-sm transition-transform group-hover:rotate-0 ${index % 2 === 0 ? "-rotate-2" : "rotate-2"}`}
        />
      ) : (
        <div />
      )}

      <div className="min-w-0">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-tight text-zinc-600">
          {artist} · {album}
        </p>
      </div>

      <span className="flex items-center gap-1 whitespace-nowrap rounded-xs border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-zinc-700">
        <Music2 aria-hidden="true" className="size-3 text-rose-500" />
        {formatRelativeTime(createdAt)}
      </span>
    </a>
  );
}
