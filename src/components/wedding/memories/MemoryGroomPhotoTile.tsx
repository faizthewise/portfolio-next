import { Heart, RotateCcw } from "lucide-react";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getPhotoOriginalKey,
  type SharedPhotoAssetRequest,
} from "@/lib/wedding/memoriesPhotoAssets";
import type {
  ThumbnailDistance,
  ThumbnailLoader,
} from "@/lib/wedding/memoriesThumbnailLoader";
import { useTileDistance } from "./useTileDistance";
import styles from "./MemoryGroomGallery.module.css";

type TileProps = {
  loader: ThumbnailLoader;
  thumbnailKey: string;
  request: SharedPhotoAssetRequest;
  order: number;
  photoId: string;
  guestName: string;
  favorite: boolean;
  favoritePending: boolean;
  onOpen: (id: string, button: HTMLButtonElement) => void;
  onFavorite: (id: string) => void;
  onMissing: (originalKey: string) => void;
};

function PhotoTile({
  loader,
  thumbnailKey,
  request,
  order,
  photoId,
  guestName,
  favorite,
  favoritePending,
  onOpen,
  onFavorite,
  onMissing,
}: TileProps) {
  const tile = useRef<HTMLDivElement>(null);
  const latest = useRef({ request, order });
  latest.current = { request, order };
  loader.register(thumbnailKey, request, order);

  const subscribe = useCallback(
    (listener: () => void) => {
      const { request, order } = latest.current;
      loader.register(thumbnailKey, request, order);
      const unsubscribe = loader.subscribe(thumbnailKey, listener);
      return () => {
        unsubscribe();
        loader.release(thumbnailKey);
      };
    },
    [loader, thumbnailKey]
  );
  const state = useSyncExternalStore(
    subscribe,
    () => loader.getState(thumbnailKey),
    () => loader.getState(thumbnailKey)
  );
  const report = useCallback(
    (distance: ThumbnailDistance) => loader.setDistance(thumbnailKey, distance),
    [loader, thumbnailKey]
  );
  useTileDistance(tile, report, thumbnailKey);

  const blob = state.asset?.blob;
  const [source, setSource] = useState<{ blob: Blob; url: string }>();
  const [painted, setPainted] = useState<string>();
  const [broken, setBroken] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  useLayoutEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setSource({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob, attempt]);

  useEffect(() => {
    if (state.status === "missing") onMissing(getPhotoOriginalKey(request));
  }, [state.status, request, onMissing]);

  const src = blob && source?.blob === blob ? source.url : undefined;
  const failed = state.status === "error" || (src && broken === src);
  const offerOriginal = state.status === "error" && state.offerOriginal;

  return (
    <div
      className={styles.tile}
      ref={tile}
      data-loading={(!failed && painted !== src) || !src || undefined}
    >
      {failed ? (
        <div className={styles.tileError}>
          <button
            type="button"
            aria-label={`${
              offerOriginal ? "Load the full photo" : "Retry loading photo"
            } shared by ${guestName}`}
            onClick={() => {
              if (state.status === "error")
                loader.retry(thumbnailKey, offerOriginal);
              else setAttempt((value) => value + 1);
            }}
          >
            <RotateCcw size={18} aria-hidden="true" />
            {offerOriginal ? "Load full photo" : "Retry photo"}
          </button>
        </div>
      ) : (
        src && (
          <>
            <button
              type="button"
              className={styles.open}
              onClick={(event) => onOpen(photoId, event.currentTarget)}
              aria-label={`Open photo shared by ${guestName}`}
            >
              {/* A client-derived image from protected Storage. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                width={request.thumbnailWidth}
                height={request.thumbnailWidth}
                decoding="async"
                data-painted={painted === src || undefined}
                onLoad={() => setPainted(src)}
                onError={() => setBroken(src)}
              />
            </button>
            <button
              type="button"
              className={styles.heart}
              aria-label={`Favourite photo shared by ${guestName}`}
              aria-pressed={favorite}
              disabled={favoritePending}
              onClick={() => onFavorite(photoId)}
            >
              <span>
                <Heart
                  size={16}
                  fill={favorite ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              </span>
            </button>
          </>
        )
      )}
    </div>
  );
}

// The key stands for everything in the request that changes the picture.
export const MemoryGroomPhotoTile = memo(
  PhotoTile,
  (previous, next) =>
    previous.thumbnailKey === next.thumbnailKey &&
    previous.request.thumbnailWidth === next.request.thumbnailWidth &&
    previous.order === next.order &&
    previous.guestName === next.guestName &&
    previous.favorite === next.favorite &&
    previous.favoritePending === next.favoritePending &&
    previous.loader === next.loader
);
