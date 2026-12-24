import type {
  SharedPhotoAssetRequest,
  StyledPhotoAsset,
} from "./memoriesPhotoAssets";

export const enum ThumbnailDistance {
  Visible = 0,
  Near = 1,
  Far = 2,
}

export type ThumbnailState =
  | { status: "loading"; asset?: undefined }
  | { status: "ready"; asset: StyledPhotoAsset }
  | { status: "missing"; asset?: undefined }
  // offerOriginal: a manual retry also failed, so the guest may ask for the
  // full photo instead.
  | { status: "error"; asset?: undefined; offerOriginal: boolean };

type Entry = {
  request: SharedPhotoAssetRequest;
  order: number;
  distance: ThumbnailDistance;
  state: ThumbnailState;
  listeners: Set<() => void>;
  queued: boolean;
  running: boolean;
  retried: boolean;
  manual: boolean;
  useOriginal: boolean;
};

const loading: ThumbnailState = { status: "loading" };
// This many failed tiles looks like an outage, worth one shared retry.
const outageSize = 3;

export function createThumbnailLoader({
  load,
  peek,
  isMissing,
  isTimeout,
  concurrency,
  retryDelay = 1000,
}: {
  load: (
    request: SharedPhotoAssetRequest,
    options: { useOriginal: boolean }
  ) => Promise<StyledPhotoAsset>;
  peek: (request: SharedPhotoAssetRequest) => StyledPhotoAsset | undefined;
  isMissing: (error: unknown) => boolean;
  isTimeout: (error: unknown) => boolean;
  concurrency: number;
  retryDelay?: number;
}) {
  const entries = new Map<string, Entry>();
  let active = 0;
  let scheduled = false;
  const outageListeners = new Set<() => void>();

  function outageChanged() {
    outageListeners.forEach((listener) => listener());
  }

  function publish(entry: Entry, state: ThumbnailState) {
    entry.state = state;
    entry.listeners.forEach((listener) => listener());
    outageChanged();
  }

  // Waiting a microtask lets a batch of visibility reports arrive first, so the
  // first request goes to the best candidate and not just the first to report.
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      pump();
    });
  }

  function pump() {
    while (active < concurrency) {
      let next: [string, Entry] | undefined;
      entries.forEach((entry, key) => {
        if (!entry.queued || entry.distance === ThumbnailDistance.Far) return;
        // Originals are large, so only photos on screen may use them.
        if (entry.useOriginal && entry.distance !== ThumbnailDistance.Visible)
          return;
        if (
          !next ||
          entry.distance < next[1].distance ||
          (entry.distance === next[1].distance && entry.order < next[1].order)
        )
          next = [key, entry];
      });
      if (!next) return;
      void run(next[0], next[1]);
    }
  }

  async function run(key: string, entry: Entry) {
    entry.queued = false;
    entry.running = true;
    active++;
    try {
      const asset = await load(entry.request, {
        useOriginal: entry.useOriginal,
      });
      publish(entry, { status: "ready", asset });
    } catch (error) {
      if (isMissing(error)) publish(entry, { status: "missing" });
      // Only quick failures are retried unasked: repeating a stalled request
      // would keep the guest waiting twice as long for a retry button.
      else if (!entry.retried && !isTimeout(error)) {
        entry.retried = true;
        setTimeout(() => {
          entry.queued = true;
          schedule();
        }, retryDelay);
      } else if (
        !entry.useOriginal &&
        !entry.request.manualOriginalOnly &&
        !isTimeout(error)
      ) {
        // The thumbnail service is failing. A slower photo beats no photo.
        entry.useOriginal = true;
        entry.queued = true;
      } else publish(entry, { status: "error", offerOriginal: entry.manual });
    } finally {
      entry.running = false;
      active--;
      // Its tile went away while loading; the asset cache has the result.
      if (!entry.listeners.size && entries.get(key) === entry) {
        entries.delete(key);
        outageChanged();
      }
      schedule();
    }
  }

  function requeue(entry: Entry, useOriginal: boolean) {
    entry.manual = true;
    entry.useOriginal = useOriginal;
    entry.distance = ThumbnailDistance.Visible;
    entry.queued = true;
    publish(entry, loading);
    schedule();
  }

  return {
    // Returns an unsubscribe function, in the useSyncExternalStore shape.
    subscribe(key: string, listener: () => void) {
      const entry = entries.get(key);
      entry?.listeners.add(listener);
      return () => {
        entry?.listeners.delete(listener);
      };
    },
    register(key: string, request: SharedPhotoAssetRequest, order: number) {
      const known = entries.get(key);
      if (known) {
        known.request = request;
        known.order = order;
        // Drop an automatic original another grid queued but never started.
        // Its retry is already spent, so the tile waits for the guest.
        if (
          request.manualOriginalOnly &&
          known.queued &&
          known.useOriginal &&
          !known.manual
        ) {
          known.useOriginal = false;
          known.queued = false;
          known.state = { status: "error", offerOriginal: false };
          // Tiles register while rendering, so tell listeners afterwards.
          queueMicrotask(() => publish(known, known.state));
        }
        return;
      }
      const asset = peek(request);
      entries.set(key, {
        request,
        order,
        distance: ThumbnailDistance.Far,
        state: asset ? { status: "ready", asset } : loading,
        listeners: new Set(),
        queued: !asset,
        running: false,
        retried: false,
        manual: false,
        useOriginal: false,
      });
    },
    // Drops what no tile is showing. The asset cache keeps the finished images.
    release(key: string) {
      const entry = entries.get(key);
      if (entry && !entry.listeners.size && !entry.running) {
        entries.delete(key);
        outageChanged();
      }
    },
    getState(key: string) {
      return entries.get(key)?.state ?? loading;
    },
    setDistance(key: string, distance: ThumbnailDistance) {
      const entry = entries.get(key);
      if (!entry || entry.distance === distance) return;
      entry.distance = distance;
      schedule();
    },
    retry(key: string, useOriginal = false) {
      const entry = entries.get(key);
      if (entry?.state.status === "error") requeue(entry, useOriginal);
    },
    subscribeOutage(listener: () => void) {
      outageListeners.add(listener);
      return () => {
        outageListeners.delete(listener);
      };
    },
    hasOutage() {
      let failed = 0;
      entries.forEach((entry) => {
        if (entry.state.status === "error") failed++;
      });
      return failed >= outageSize;
    },
    // One more try for every failed tile still around, thumbnails first.
    retryFailed() {
      entries.forEach((entry) => {
        if (entry.state.status !== "error") return;
        const { distance } = entry;
        requeue(entry, false);
        entry.distance = distance;
        entry.manual = false;
      });
    },
  };
}

export type ThumbnailLoader = ReturnType<typeof createThumbnailLoader>;
