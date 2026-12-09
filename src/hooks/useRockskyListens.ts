import { useSyncExternalStore } from "react";
import { getRecentRocksky } from "@/lib/providers/rocksky";
import type { RockskyScrobbleRecord } from "@/lib/providers/rocksky";

const REFRESH_INTERVAL = 20_000;

type UseRockskyListensOptions = {
  pds: string | null;
  limit?: number;
};

export type RockskySnapshot = {
  scrobbles: RockskyScrobbleRecord[];
  isLoading: boolean;
};

type RockskyStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => RockskySnapshot;
};

const INITIAL_SNAPSHOT: RockskySnapshot = {
  scrobbles: [],
  isLoading: true,
};

const EMPTY_SNAPSHOT: RockskySnapshot = {
  scrobbles: [],
  isLoading: false,
};

const stores = new Map<string, RockskyStore>();

function getServerSnapshot(): RockskySnapshot {
  return INITIAL_SNAPSHOT;
}

function getRockskyStore(pds: string | null, limit: number): RockskyStore {
  const key = `${pds ?? ""}\0${limit}`;
  const existing = stores.get(key);
  if (existing) {
    return existing;
  }

  const hasPds = pds !== null && pds !== "";
  let snapshot: RockskySnapshot = hasPds ? INITIAL_SNAPSHOT : EMPTY_SNAPSHOT;
  const listeners = new Set<() => void>();
  let timerId: number | null = null;
  let generation = 0;

  async function refresh(currentGeneration: number) {
    const recentScrobbles = await getRecentRocksky(pds, limit);
    if (generation !== currentGeneration) {
      return;
    }

    snapshot = { scrobbles: recentScrobbles, isLoading: false };
    for (const listener of listeners) {
      listener();
    }
  }

  const store: RockskyStore = {
    subscribe(listener) {
      listeners.add(listener);

      if (hasPds && listeners.size === 1) {
        const currentGeneration = generation;
        void refresh(currentGeneration);
        timerId = window.setInterval(() => {
          void refresh(currentGeneration);
        }, REFRESH_INTERVAL);
      }

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          generation += 1;
          if (timerId !== null) {
            window.clearInterval(timerId);
            timerId = null;
          }
        }
      };
    },
    getSnapshot() {
      return snapshot;
    },
  };

  stores.set(key, store);
  return store;
}

export function useRockskyListens({
  pds,
  limit,
}: UseRockskyListensOptions): RockskySnapshot {
  const store = getRockskyStore(pds, limit ?? 4);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
}
