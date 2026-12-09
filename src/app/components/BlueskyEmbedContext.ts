import { createContext } from "react";
import type { BlueskyPostData } from "@/lib/atproto/bluesky";

export const BlueskyEmbedContext = createContext<Map<string, BlueskyPostData | null>>(
  new Map(),
);
