import {
  getStyledPhotoAsset,
  isMissingPhotoObject,
  isPhotoTimeout,
  peekStyledPhotoAsset,
} from "@/lib/wedding/memoriesPhotoAssets";
import { createArrivalState } from "@/lib/wedding/memoriesGalleryState";
import type { ThumbnailWidth } from "@/lib/wedding/memoriesPhotoPreview";
import { createThumbnailLoader } from "@/lib/wedding/memoriesThumbnailLoader";
import type { GalleryTab } from "./MemoryGallery";

const thumbnailConcurrency = 6;

// What the gallery remembers while the guest visits another tab or page.
export function createGalleryMemory() {
  return {
    loader: createThumbnailLoader({
      load: (request, options) =>
        getStyledPhotoAsset(request, "thumbnail", options),
      peek: (request) => peekStyledPhotoAsset(request, "thumbnail"),
      isMissing: isMissingPhotoObject,
      isTimeout: isPhotoTimeout,
      concurrency: thumbnailConcurrency,
    }),
    scroll: { photos: 0, wishes: 0, "voice-notes": 0 } as Record<
      GalleryTab,
      number
    >,
    arrivals: { public: createArrivalState(), personal: createArrivalState() },
    // My album keeps its own place and its own waiting photos.
    album: {
      scroll: { photos: 0, uploads: 0 },
      arrivals: createArrivalState(),
    },
    totals: {} as { all?: number; my?: number },
    // Whose album and personal total these are.
    guestUid: undefined as string | undefined,
    width: undefined as ThumbnailWidth | undefined,
  };
}

export type GalleryMemory = ReturnType<typeof createGalleryMemory>;
