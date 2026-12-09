import { useSyncExternalStore } from "react";
import { backlinkAtUri, fetchBacklinks } from "@/lib/atproto/backlinks";
import { getBlueskyPostsByUris } from "@/lib/atproto/bluesky";
import type { BlueskyPostData } from "@/lib/atproto/bluesky";

export type UseBlueskyMentionsResult = {
  posts: BlueskyPostData[] | null;
  isLoading: boolean;
  loadFailed: boolean;
};

type MentionsStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => UseBlueskyMentionsResult;
};

const INITIAL_SNAPSHOT: UseBlueskyMentionsResult = {
  posts: null,
  isLoading: true,
  loadFailed: false,
};

const stores = new Map<string, MentionsStore>();

function getServerSnapshot(): UseBlueskyMentionsResult {
  return INITIAL_SNAPSHOT;
}

function getMentionsStore(subject: string): MentionsStore {
  const existing = stores.get(subject);
  if (existing) {
    return existing;
  }

  let snapshot: UseBlueskyMentionsResult = INITIAL_SNAPSHOT;
  const listeners = new Set<() => void>();
  let inFlight = false;

  async function load() {
    if (inFlight) {
      return;
    }
    inFlight = true;

    try {
      const records = await fetchBacklinks(subject);
      const uris = records.map(backlinkAtUri);
      const fetched = await getBlueskyPostsByUris(uris);
      const resolved = fetched.filter((post): post is BlueskyPostData => post !== null);
      resolved.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      snapshot = { posts: resolved, isLoading: false, loadFailed: false };
    } catch {
      snapshot = { posts: null, isLoading: false, loadFailed: true };
    } finally {
      inFlight = false;
      if (listeners.size === 0 && snapshot.loadFailed) {
        stores.delete(subject);
      } else {
        for (const listener of listeners) {
          listener();
        }
      }
    }
  }

  const store: MentionsStore = {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1 && !inFlight) {
        void load();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && snapshot.loadFailed) {
          stores.delete(subject);
        }
      };
    },
    getSnapshot() {
      return snapshot;
    },
  };

  stores.set(subject, store);
  return store;
}

export function useBlueskyMentions(subject: string): UseBlueskyMentionsResult {
  const store = getMentionsStore(subject);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
}
