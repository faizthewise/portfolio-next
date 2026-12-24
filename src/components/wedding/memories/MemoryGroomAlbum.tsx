import { Camera, ImagePlus, Images, RotateCcw, Upload } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { countPhotos } from "@/lib/wedding/memories";
import type { WeddingEventId } from "@/lib/wedding/invitations";
import {
  holdNewPhotos,
  sharedPhotoLabel,
} from "@/lib/wedding/memoriesGalleryState";
import { getUploadBadge } from "@/lib/wedding/memoriesUploadStatus";
import type { AlbumTab } from "./MemoryAlbum";
import {
  MemoryAlbumUploadSummary,
  type AlbumUploadItem,
} from "./MemoryAlbumUploads";
import { MemoryContentTabs } from "./MemoryContentTabs";
import { MemoryGroomPhotoTile } from "./MemoryGroomPhotoTile";
import type { ViewerItem } from "./MemorySharedPhotoViewer";
import type { GalleryMemory } from "./galleryMemory";
import {
  usePageScrollMemory,
  useSizedItems,
  useStableCallback,
  useThumbnailOutage,
  useThumbnailWidth,
} from "./useGalleryGrid";
import galleryStyles from "./MemoryGroomGallery.module.css";
import homeStyles from "./MemoryGroomHome.module.css";
import styles from "./MemoryGroomAlbum.module.css";

type PhotosProps = {
  eventId: WeddingEventId;
  guestUid: string;
  memory: GalleryMemory;
  items: ViewerItem[];
  status: "loading" | "ready" | "error";
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreFailed: boolean;
  favoriteIds: string[];
  favoriteError: boolean;
  isFavoritePending: (id: string) => boolean;
  onFavorite: (id: string) => void;
  onMissing: (originalKey: string) => void;
  onOpen: (
    items: ViewerItem[],
    index: number,
    hasMore: boolean,
    opener: HTMLButtonElement
  ) => void;
  onRetry: () => void;
  onLoadMore: () => void;
  // A panel, the viewer or the camera is covering the album.
  overlayOpen: boolean;
};

type AlbumProps = PhotosProps & {
  name: string;
  remaining: number;
  photoLimit: number;
  quotaState: "loading" | "ready" | "error";
  addingFiles: boolean;
  // Unknown until the router has read the address.
  tab: AlbumTab | undefined;
  uploadItems: AlbumUploadItem[];
  uploads: ReactNode;
  uploadsLoading: boolean;
  success: string;
  qrHref: string;
  onTabChange: (tab: AlbumTab) => void;
  onCamera: () => void;
  onAdd: () => void;
  onQuotaRetry: () => void;
};

const scrolledDistance = 40;

export function MemoryGroomAlbum({
  name,
  remaining,
  photoLimit,
  quotaState,
  addingFiles,
  tab,
  uploadItems,
  uploads,
  uploadsLoading,
  success,
  qrHref,
  onTabChange,
  onCamera,
  onAdd,
  onQuotaRetry,
  ...photos
}: AlbumProps) {
  const { memory } = photos;
  // Added once the content above it has its height, so it is never pushed down.
  const showFooter =
    tab === "uploads"
      ? !uploadsLoading
      : tab === "photos" &&
        (photos.status !== "loading" || photos.items.length > 0);
  const guestName = name.trim();
  const initials = guestName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();
  const canContribute = quotaState === "ready" && remaining > 0;
  const outage = useThumbnailOutage(memory.loader);
  const badge = getUploadBadge(uploadItems);
  const tabs = [
    { id: "photos", label: "Photos", Icon: Images },
    {
      id: "uploads",
      label: "Uploads",
      Icon: Upload,
      badge: badge.count,
      badgeLabel: badge.label,
      badgeAlert: badge.failed,
    },
  ] as const;

  // Photos stay in place behind Uploads, so returning repaints nothing. Going
  // straight to Uploads loads no photos.
  const photosOpened = useRef(false);
  if (tab === "photos") photosOpened.current = true;

  usePageScrollMemory(memory.album.scroll, tab ?? "photos", "/my-album");
  const tabsStart = useRef<HTMLDivElement>(null);
  const shownTab = useRef(tab);
  useLayoutEffect(() => {
    const previous = shownTab.current;
    shownTab.current = tab;
    const bar = document.getElementById("memory-album-tabs");
    if (!previous || !tab || previous === tab || !tabsStart.current || !bar)
      return;
    const start =
      tabsStart.current.getBoundingClientRect().bottom +
      window.scrollY -
      (parseFloat(getComputedStyle(bar).top) || 0);
    // Back to this tab's place; otherwise keep the tabs where they were.
    window.scrollTo(
      0,
      Math.max(
        memory.album.scroll[tab],
        Math.min(memory.album.scroll[previous], start)
      )
    );
  }, [tab, memory]);

  function changeTab(next: AlbumTab) {
    if (next === tab) return;
    if (tab) memory.album.scroll[tab] = window.scrollY;
    onTabChange(next);
  }

  return (
    <div className={`${galleryStyles.content} ${styles.album}`}>
      <header className={styles.header}>
        <h1>My album</h1>
        {initials && (
          <span className={styles.initials}>
            <span aria-hidden="true">{initials}</span>
            <span className={galleryStyles.visuallyHidden}>{guestName}</span>
          </span>
        )}
      </header>

      <section aria-labelledby="album-camera">
        <div className={homeStyles.cameraHeading}>
          <h2 id="album-camera">Your camera</h2>
          <p className={homeStyles.allowance} role="status">
            {/* One line either way, so learning the count moves nothing. */}
            {quotaState === "ready" &&
              (remaining === 0
                ? `All ${photoLimit} shots in use`
                : `${remaining} ${remaining === 1 ? "shot" : "shots"} left`)}
            {quotaState === "loading" && "Checking shots…"}
            {quotaState === "error" && "Shot count unavailable"}
          </p>
        </div>
        <div className={homeStyles.exposureMeter} aria-hidden="true">
          {Array.from({ length: photoLimit }, (_, index) => (
            <span
              key={index}
              className={
                quotaState === "ready" && index < remaining
                  ? homeStyles.availableExposure
                  : undefined
              }
            />
          ))}
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={homeStyles.primaryAction}
            disabled={!canContribute}
            onClick={onCamera}
          >
            <Camera size={20} aria-hidden="true" />
            Take a photo
          </button>
          <button
            type="button"
            className={homeStyles.secondaryAction}
            disabled={!canContribute || addingFiles}
            onClick={onAdd}
          >
            <ImagePlus size={20} aria-hidden="true" />
            {addingFiles ? "Adding photos…" : "Upload photos"}
          </button>
        </div>
        {quotaState === "error" && (
          <button
            type="button"
            className={homeStyles.textAction}
            onClick={onQuotaRetry}
          >
            Retry shot count
          </button>
        )}
      </section>

      <div className={styles.tabsStart} ref={tabsStart} />
      <MemoryContentTabs<AlbumTab>
        id="memory-album"
        label="Album content"
        tabs={tabs}
        active={tab}
        onChange={changeTab}
      >
        {photosOpened.current && (
          <div hidden={tab !== "photos"}>
            <AlbumPhotos
              {...photos}
              active={tab === "photos"}
              outage={outage}
              canContribute={canContribute}
              uploadItems={uploadItems}
              onOpenUploads={() => changeTab("uploads")}
            />
          </div>
        )}
        {tab === "uploads" && uploads}
      </MemoryContentTabs>

      {showFooter && (
        <footer className={`${galleryStyles.visibility} ${styles.footer}`}>
          <p>Photos you share can be viewed by anyone with the album link.</p>
          <nav aria-label="Album links">
            <Link href="/wedding-memories" prefetch={false}>
              All albums
            </Link>
            <Link href={qrHref} prefetch={false}>
              QR card
            </Link>
          </nav>
        </footer>
      )}

      {/* Fixed, so a finished upload never moves the photos. */}
      <p
        className={styles.success}
        role="status"
        // Clear of the "Retry photos" button.
        data-raised={(outage && tab === "photos") || undefined}
      >
        {success && <span>{success}</span>}
      </p>
    </div>
  );
}

function AlbumPhotos({
  eventId,
  guestUid,
  memory,
  items,
  status,
  hasMore,
  loadingMore,
  loadMoreFailed,
  favoriteIds,
  favoriteError,
  isFavoritePending,
  onFavorite,
  onMissing,
  onOpen,
  onRetry,
  onLoadMore,
  overlayOpen,
  active,
  outage,
  canContribute,
  uploadItems,
  onOpenUploads,
}: PhotosProps & {
  active: boolean;
  outage: boolean;
  canContribute: boolean;
  uploadItems: AlbumUploadItem[];
  onOpenUploads: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const width = useThumbnailWidth(memory, root);
  const sized = useSizedItems(items, width, true);

  const [revision, render] = useReducer((value: number) => value + 1, 0);
  const held = useMemo(() => {
    if (sized.length) {
      // While the grid is away, go by where the guest left it.
      const position =
        active && grid.current ? window.scrollY : memory.album.scroll.photos;
      memory.album.arrivals = holdNewPhotos(
        memory.album.arrivals,
        sized.map(({ photo }) => photo.id),
        position > scrolledDistance
      );
    }
    // A new revision means the guest asked to see the held photos.
    void revision;
    return memory.album.arrivals.held;
    // Changing tabs alone must not hold or release anything.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sized, memory, revision]);
  const shown = sized.filter(({ photo }) => !held.has(photo.id));
  const shownRef = useRef(shown);
  shownRef.current = shown;

  const open = useStableCallback((id: string, button: HTMLButtonElement) => {
    const index = shownRef.current.findIndex(({ photo }) => photo.id === id);
    if (index >= 0) onOpen(shownRef.current, index, hasMore, button);
  });
  const favorite = useStableCallback(onFavorite);

  // A server count is only needed while some photos are still unloaded.
  // Read from memory, which is cleared if the guest changes.
  const [, showTotal] = useReducer((value: number) => value + 1, 0);
  const total = memory.totals.my;
  const newest = items[0]?.photo.id;
  useEffect(() => {
    if (!hasMore || !guestUid || !newest) return;
    let current = true;
    void countPhotos(eventId, guestUid)
      .then((count) => {
        if (!current) return;
        memory.totals = { ...memory.totals, my: count };
        showTotal();
      })
      .catch((reason) => {
        console.warn("Could not count Wedding Memories photos", reason);
      });
    return () => {
      current = false;
    };
  }, [eventId, guestUid, hasMore, newest, memory]);

  const failed = status === "error";
  const loading =
    !shown.length && !failed && (status === "loading" || loadingMore || !width);
  const empty = !items.length && !failed && !loading && !hasMore;
  const pending = uploadItems.length > 0;

  function showNewPhotos() {
    // The pill goes away, so keep focus on the photos.
    grid.current?.focus({ preventScroll: true });
    memory.album.arrivals.held = new Set();
    render();
    const top = root.current?.getBoundingClientRect().top;
    const bar = document.getElementById("memory-album-tabs");
    if (top !== undefined && bar && top < bar.offsetHeight)
      window.scrollTo(0, window.scrollY + top - bar.offsetHeight);
  }

  function retryFailedPhotos() {
    grid.current?.focus({ preventScroll: true });
    memory.loader.retryFailed();
  }

  return (
    <section
      className={galleryStyles.photos}
      ref={root}
      aria-label="Your photos"
    >
      {pending && !empty && (
        <div className={styles.unfinished}>
          <MemoryAlbumUploadSummary
            items={uploadItems}
            onOpen={onOpenUploads}
            className={styles.unfinishedLink}
          />
        </div>
      )}
      <p className={styles.count} role="status">
        {items.length > 0 && sharedPhotoLabel(items.length, hasMore, total)}
      </p>
      <div
        className={galleryStyles.floating}
        data-hidden={overlayOpen || undefined}
      >
        {outage && shown.length > 0 && (
          <button
            type="button"
            className={galleryStyles.retryAll}
            onClick={retryFailedPhotos}
          >
            <RotateCcw size={17} aria-hidden="true" />
            Retry photos
          </button>
        )}
      </div>
      {held.size > 0 && (
        <div className={galleryStyles.arrivals}>
          <button type="button" onClick={showNewPhotos}>
            {held.size} new {held.size === 1 ? "photo" : "photos"}
          </button>
        </div>
      )}
      {favoriteError && (
        <p className={galleryStyles.feedback} role="alert">
          Favourites could not be updated. Please try again.
        </p>
      )}
      {failed && (
        <div
          className={shown.length ? galleryStyles.banner : galleryStyles.state}
        >
          <div role="alert">
            <h3>Couldn&apos;t load your album</h3>
            <p>Check your connection and try again.</p>
          </div>
          <button
            type="button"
            className={galleryStyles.textAction}
            onClick={onRetry}
          >
            Try again
          </button>
        </div>
      )}
      {loading && (
        <p className={galleryStyles.visuallyHidden} role="status">
          Loading your photos…
        </p>
      )}
      {(shown.length > 0 || loading) && (
        <div className={galleryStyles.grid} ref={grid} tabIndex={-1}>
          {shown.map(({ photo, request, key }, index) => (
            <MemoryGroomPhotoTile
              key={photo.id}
              loader={memory.loader}
              thumbnailKey={key}
              request={request}
              order={index}
              photoId={photo.id}
              guestName={photo.guestName}
              favorite={favoriteIds.includes(photo.id)}
              favoritePending={isFavoritePending(photo.id)}
              onOpen={open}
              onFavorite={favorite}
              onMissing={onMissing}
            />
          ))}
          {loading &&
            Array.from({ length: 9 }, (_, index) => (
              <div className={galleryStyles.tile} data-loading key={index} />
            ))}
        </div>
      )}
      {empty && (
        <div className={galleryStyles.state}>
          <h3>
            {canContribute
              ? "Your first photo starts here"
              : "No shared photos yet"}
          </h3>
          <p>
            {canContribute && !pending
              ? "Take a photo or upload one from your phone."
              : "Your photos will appear here once they’re shared."}
          </p>
          {pending && (
            <button
              type="button"
              className={galleryStyles.secondaryAction}
              onClick={onOpenUploads}
            >
              View uploads
            </button>
          )}
        </div>
      )}
      {hasMore && !loading && !failed && (
        <div className={galleryStyles.pagination}>
          {loadMoreFailed && (
            <p className={galleryStyles.feedback} role="alert">
              Couldn&apos;t load more photos. Please try again.
            </p>
          )}
          <button
            type="button"
            className={galleryStyles.secondaryAction}
            aria-disabled={loadingMore}
            onClick={() => {
              if (!loadingMore) onLoadMore();
            }}
          >
            {loadingMore
              ? "Loading photos…"
              : loadMoreFailed
              ? "Try loading more photos"
              : "Load more photos"}
          </button>
        </div>
      )}
    </section>
  );
}
