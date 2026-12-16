import { useState } from "react";
import type { ReactElement } from "react";
import type Hls from "hls.js";
import { Play } from "lucide-react";

async function startPlayback(video: HTMLVideoElement): Promise<void> {
  try {
    await video.play();
  } catch {
    // Ignore autoplay rejections.
  }
}

export function BlueskyVideoPlayer({
  playlist,
  thumbnail,
}: {
  playlist: string;
  thumbnail: string;
}): ReactElement {
  const [playing, setPlaying] = useState(false);

  function attachVideo(video: HTMLVideoElement | null): (() => void) | undefined {
    if (!video) {
      return undefined;
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playlist;
      void startPlayback(video);
      return () => {
        video.pause();
        video.removeAttribute("src");
        video.load();
      };
    }

    let hls: Hls | undefined;
    let cancelled = false;

    async function loadHls(target: HTMLVideoElement) {
      const { default: HlsModule } = await import("hls.js");
      if (cancelled || !HlsModule.isSupported()) {
        return;
      }
      hls = new HlsModule();
      hls.loadSource(playlist);
      hls.attachMedia(target);
      await startPlayback(target);
    }

    void loadHls(video);

    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }

  if (!playing) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setPlaying(true);
        }}
        className="relative block w-full overflow-hidden rounded-xs border-2 border-nijimi-0"
      >
        <img
          src={thumbnail}
          alt=""
          width={600}
          height={340}
          className="w-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/20">
          <Play className="h-12 w-12 fill-white text-white" />
        </span>
      </button>
    );
  }

  return (
    <video
      ref={attachVideo}
      controls
      autoPlay
      poster={thumbnail}
      className="w-full rounded-xs border-2 border-nijimi-0"
      onClick={(e) => e.preventDefault()}
    />
  );
}
