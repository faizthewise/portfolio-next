import Image from "next/image";
import { Camera, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { countPhotos } from "@/lib/wedding/memories";
import type { WeddingEventId } from "@/lib/wedding/invitations";
import { getStyledPhotoKey } from "@/lib/wedding/memoriesPhotoAssets";
import { selectThumbnailWidth } from "@/lib/wedding/memoriesPhotoPreview";
import {
  emptyPageLimit,
  holdNewPhotos,
  trackFilteredPage,
} from "@/lib/wedding/memoriesGalleryState";
import type { GalleryFilters, GalleryStatus } from "./MemoryGallery";
import type { ViewerItem } from "./MemorySharedPhotoViewer";
import { MemoryGroomFilterSheet } from "./MemoryGroomFilterSheet";
import { MemoryGroomPhotoTile } from "./MemoryGroomPhotoTile";
import type { GalleryMemory } from "./galleryMemory";
import { useToolbarHidden } from "./useToolbarHidden";
import styles from "./MemoryGroomGallery.module.css";

export type GroomPhotosProps = {
  eventId: WeddingEventId;
  guestUid: string;
  memory: GalleryMemory;
  items: ViewerItem[];
  filters: GalleryFilters;
  status: GalleryStatus;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreFailed: boolean;
  favoriteIds: string[];
  favoritesLoading: boolean;
  favoriteLoadFailed: boolean;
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
  onFiltersChange: (next: GalleryFilters) => void;
  onLoadMore: () => void;
  onRetry: () => void;
  onContribute: () => void;
  // "Add a photo" was tapped and is waiting for the allowance.
  contributePending: boolean;
  onOpenFilters: () => void;
  // A panel, the viewer or the camera is covering the gallery.
  overlayOpen: boolean;
  backgroundRef: React.RefObject<HTMLElement>;
  fontClassName: string;
};

const scrolledDistance = 40;
const scopeLabels = {
  all: "All photos",
  my: "My photos",
  favorites: "Favourites",
};
const defaultFilters: GalleryFilters = { scope: "all", guest: null };
const skeletons = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <div className={styles.tile} data-loading key={`skeleton-${index}`} />
  ));

// Returns a function that keeps one identity while calling the latest version.
function useStableCallback<A extends unknown[]>(
  callback: (...args: A) => void
) {
  const latest = useRef(callback);
  latest.current = callback;
  return useCallback((...args: A) => latest.current(...args), []);
}

export function MemoryGroomPhotos({
  eventId,
  guestUid,
  memory,
  items,
  filters,
  status,
  hasMore,
  loadingMore,
  loadMoreFailed,
  favoriteIds,
  favoritesLoading,
  favoriteLoadFailed,
  favoriteError,
  isFavoritePending,
  onFavorite,
  onMissing,
  onOpen,
  onFiltersChange,
  onLoadMore,
  onRetry,
  onContribute,
  contributePending,
  onOpenFilters,
  overlayOpen,
  backgroundRef,
  fontClassName,
}: GroomPhotosProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [width, setWidth] = useState(memory.width);
  const [revision, render] = useReducer((value: number) => value + 1, 0);
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const toolbarHidden = useToolbarHidden(toolbar);
  const outage = useSyncExternalStore(
    memory.loader.subscribeOutage,
    memory.loader.hasOutage,
    memory.loader.hasOutage
  );
  const favouritesOnly = filters.scope === "favorites";
  const filtered = favouritesOnly || filters.guest !== null;
  const activeFilters =
    Number(filters.scope !== "all") + Number(filters.guest !== null);
  const source = filters.scope === "my" ? "personal" : "public";

  // One variant is chosen from the first layout and kept for the visit.
  useLayoutEffect(() => {
    if (memory.width || !root.current) return;
    const columns = window.matchMedia("(min-width: 1100px)").matches
      ? 5
      : window.matchMedia("(min-width: 768px)").matches
      ? 4
      : 3;
    memory.width = selectThumbnailWidth(
      root.current.clientWidth / columns,
      window.devicePixelRatio || 1
    );
    setWidth(memory.width);
  }, [memory]);

  const sized = useMemo(
    () =>
      width
        ? items.map(({ photo, request }) => {
            const sizedRequest = { ...request, thumbnailWidth: width };
            return {
              photo,
              request: sizedRequest,
              key: getStyledPhotoKey(sizedRequest, "thumbnail"),
            };
          })
        : [],
    [items, width]
  );

  const held = useMemo(() => {
    if (sized.length) {
      // Before the grid is back on screen, go by where the guest left it.
      const position = grid.current ? window.scrollY : memory.scroll.photos;
      memory.arrivals[source] = holdNewPhotos(
        memory.arrivals[source],
        sized.map(({ photo }) => photo.id),
        position > scrolledDistance
      );
    }
    // A new revision means the guest asked to see the held photos.
    void revision;
    return memory.arrivals[source].held;
  }, [sized, source, memory, revision]);

  const shown = sized.filter(
    ({ photo }) =>
      !held.has(photo.id) &&
      (!favouritesOnly || favoriteIds.includes(photo.id)) &&
      (filters.guest === null || photo.guestName === filters.guest)
  );
  const shownRef = useRef(shown);
  shownRef.current = shown;

  const open = useStableCallback((id: string, button: HTMLButtonElement) => {
    const index = shownRef.current.findIndex(({ photo }) => photo.id === id);
    if (index >= 0) onOpen(shownRef.current, index, hasMore, button);
  });
  const favorite = useStableCallback(onFavorite);

  // Narrow filters stop paging on their own after a few pages without a match.
  const pagingBusy = loadingMore || (favouritesOnly && favoritesLoading);
  const matched = shown.length;
  const filterKey = `${filters.scope}:${filters.guest}`;
  const pages = useRef({ filterKey, rows: 0, matched: 0, misses: 0 });
  const [pagingPaused, setPagingPaused] = useState(false);
  const loadNearEnd = useStableCallback(() => {
    const end = sentinel.current?.getBoundingClientRect().top;
    if (end === undefined || !hasMore || pagingBusy || loadMoreFailed) return;
    if (filtered && pages.current.misses >= emptyPageLimit) return;
    // Until the guest scrolls, only fill the screen.
    const ahead = window.scrollY > 0 ? 800 : 0;
    if (end <= window.innerHeight + ahead) onLoadMore();
  });

  useEffect(() => {
    if (pagingBusy) return;
    const current = pages.current;
    if (current.filterKey !== filterKey || !current.rows)
      pages.current = { filterKey, rows: items.length, matched, misses: 0 };
    else if (items.length > current.rows)
      pages.current = {
        filterKey,
        rows: items.length,
        ...trackFilteredPage(current, matched),
      };
    setPagingPaused(filtered && pages.current.misses >= emptyPageLimit);
    loadNearEnd();
  }, [
    filterKey,
    filtered,
    items.length,
    matched,
    pagingBusy,
    hasMore,
    loadMoreFailed,
    loadNearEnd,
  ]);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        loadNearEnd();
      });
    };
    const reconnect = () => memory.loader.retryFailed();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    window.addEventListener("online", reconnect);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      window.removeEventListener("online", reconnect);
    };
  }, [loadNearEnd, memory]);

  function loadByHand() {
    if (loadingMore) return;
    pages.current.misses = 0;
    setPagingPaused(false);
    onLoadMore();
  }

  function scrollToStart() {
    const top = root.current?.getBoundingClientRect().top;
    const tabs = document.getElementById("memory-gallery-tabs");
    if (top === undefined || !tabs) return;
    const offset = tabs.getBoundingClientRect().height;
    if (top < offset) window.scrollTo(0, window.scrollY + top - offset);
  }

  function applyFilters(next: GalleryFilters) {
    onFiltersChange(next);
    setSheetOpen(false);
    if (next.scope !== filters.scope || next.guest !== filters.guest)
      scrollToStart();
  }

  function clearFilters() {
    applyFilters(defaultFilters);
    filterButton.current?.focus({ preventScroll: true });
  }

  function showNewPhotos() {
    // The pill goes away, so keep focus on the photos.
    grid.current?.focus({ preventScroll: true });
    memory.arrivals[source].held = new Set();
    render();
    scrollToStart();
  }

  // The total comes from a server count. It is only asked for where the rules
  // allow it, and the loaded number is never presented as the total.
  const [totals, setTotals] = useState(memory.totals);
  const newest = items[0]?.photo.id;
  useEffect(() => {
    const scope = filters.scope;
    if (scope === "favorites" || filters.guest !== null || !newest) return;
    if (scope === "my" && !guestUid) return;
    let active = true;
    void countPhotos(eventId, scope === "my" ? guestUid : undefined)
      .then((total) => {
        if (!active) return;
        memory.totals = { ...memory.totals, [scope]: total };
        setTotals(memory.totals);
      })
      .catch((reason) => {
        console.warn("Could not count Wedding Memories photos", reason);
      });
    return () => {
      active = false;
    };
  }, [eventId, guestUid, filters.scope, filters.guest, newest, memory]);

  const total =
    filtered && !(filters.scope === "my" && filters.guest === null)
      ? undefined
      : totals[filters.scope === "my" ? "my" : "all"];
  const memories = (count: number) =>
    `${count} ${count === 1 ? "memory" : "memories"}`;
  let countLabel = "";
  if (shown.length || (status === "ready" && !hasMore)) {
    if (!hasMore) countLabel = memories(shown.length);
    else if (total !== undefined)
      countLabel = memories(Math.max(total, shown.length));
    else countLabel = `${memories(shown.length)} loaded`;
  }

  const failed = status === "error" || (favouritesOnly && favoriteLoadFailed);
  const loading =
    !shown.length &&
    !failed &&
    (status === "loading" ||
      (favouritesOnly && favoritesLoading) ||
      loadingMore ||
      !width);
  const empty = !shown.length && !failed && !loading && !hasMore;
  // Only one "Add a photo" control is offered at a time. The empty gallery has
  // its own, and otherwise the floating one stands in for the toolbar's.
  const emptyInvitation = empty && !activeFilters;
  const floatingAdd = toolbarHidden && !emptyInvitation;

  function retryFailedPhotos() {
    // The button goes away, so keep focus on the photos.
    grid.current?.focus({ preventScroll: true });
    memory.loader.retryFailed();
  }

  return (
    <section className={styles.photos} ref={root}>
      <div className={styles.toolbar} ref={toolbar}>
        <div>
          <h2>{scopeLabels[filters.scope]}</h2>
          <p role="status">{countLabel}</p>
        </div>
        <button
          type="button"
          ref={filterButton}
          className={styles.filterButton}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          onClick={() => {
            onOpenFilters();
            setSheetOpen(true);
          }}
        >
          <SlidersHorizontal size={17} strokeWidth={1.7} aria-hidden="true" />
          {activeFilters ? `Filters (${activeFilters})` : "Filters"}
        </button>
        {!emptyInvitation && (
          <button
            type="button"
            className={styles.addButton}
            data-hidden={floatingAdd || undefined}
            aria-label="Add a photo"
            aria-busy={contributePending}
            onClick={onContribute}
          >
            <Camera size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        )}
      </div>
      <div
        className={styles.floating}
        data-hidden={overlayOpen || sheetOpen || undefined}
      >
        {outage && shown.length > 0 && (
          <button
            type="button"
            className={styles.retryAll}
            onClick={retryFailedPhotos}
          >
            <RotateCcw size={17} aria-hidden="true" />
            Retry photos
          </button>
        )}
        <button
          type="button"
          className={styles.floatingAdd}
          data-hidden={!floatingAdd || undefined}
          aria-label="Add a photo"
          aria-busy={contributePending}
          onClick={onContribute}
        >
          <Camera size={22} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
      {contributePending && (
        <p className={styles.visuallyHidden} role="status">
          Getting your camera ready…
        </p>
      )}
      {activeFilters > 0 && (
        <div className={styles.activeFilters}>
          <p>
            {filters.guest === null
              ? "Filters applied"
              : `Shared by ${filters.guest}`}
          </p>
          <button type="button" onClick={clearFilters}>
            {empty ? "Reset filters" : "Clear filters"}
          </button>
        </div>
      )}
      {held.size > 0 && (
        <div className={styles.arrivals}>
          <button type="button" onClick={showNewPhotos}>
            {held.size} new {held.size === 1 ? "photo" : "photos"}
          </button>
        </div>
      )}
      {favoriteError && (
        <p className={styles.feedback} role="alert">
          Favourites could not be updated. Please try again.
        </p>
      )}

      {failed && (
        <div className={shown.length ? styles.banner : styles.state}>
          <div role="alert">
            <h3>
              {shown.length
                ? "We couldn’t refresh the gallery"
                : "Unable to load photos"}
            </h3>
            <p>Check your connection and try again.</p>
          </div>
          <button type="button" className={styles.textAction} onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
      {loading && (
        <p className={styles.visuallyHidden} role="status">
          Loading photos…
        </p>
      )}
      {(shown.length > 0 || loading) && (
        <div className={styles.grid} ref={grid} tabIndex={-1}>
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
          {loading && skeletons(18)}
          {shown.length > 0 && loadingMore && skeletons(6)}
        </div>
      )}
      {!shown.length && !failed && !loading && hasMore && (
        <p className={styles.feedback} role="status">
          No matches so far. Load more photos to keep looking.
        </p>
      )}
      {empty && (
        <div className={styles.state}>
          {!activeFilters && (
            <Image
              src="/images/memories-heirloom-v2/album.webp"
              alt=""
              width={108}
              height={72}
              unoptimized
              onError={(event) => {
                event.currentTarget.style.visibility = "hidden";
              }}
            />
          )}
          <h3>
            {activeFilters
              ? "No photos found"
              : "Every memory starts somewhere"}
          </h3>
          <p>
            {activeFilters
              ? "Try changing your filters to discover more memories."
              : "Be the first to share a little moment from our day."}
          </p>
          <button
            type="button"
            className={styles.primaryAction}
            aria-busy={!activeFilters && contributePending}
            onClick={activeFilters ? clearFilters : onContribute}
          >
            {!activeFilters && <Camera size={18} aria-hidden="true" />}
            {activeFilters ? "Clear filters" : "Add a photo"}
          </button>
        </div>
      )}
      <div ref={sentinel} aria-hidden="true" />
      {hasMore && !loading && !failed && (
        <div className={styles.pagination}>
          {loadMoreFailed && (
            <p className={styles.feedback} role="alert">
              Unable to load more photos. Please try again.
            </p>
          )}
          {pagingPaused && shown.length > 0 && (
            <p className={styles.feedback} role="status">
              No new matches in the last few pages.
            </p>
          )}
          <button
            type="button"
            className={styles.secondaryAction}
            aria-disabled={loadingMore}
            onClick={loadByHand}
          >
            {loadingMore
              ? "Loading photos…"
              : loadMoreFailed
              ? "Try loading more photos"
              : "Load more photos"}
          </button>
        </div>
      )}
      {!hasMore && shown.length > 0 && (
        <div className={styles.end}>
          <p>You’ve seen every memory here.</p>
          <button
            type="button"
            className={styles.textAction}
            aria-busy={contributePending}
            onClick={onContribute}
          >
            <Camera size={17} aria-hidden="true" />
            Add your own moment
          </button>
        </div>
      )}
      {sheetOpen && (
        <MemoryGroomFilterSheet
          filters={filters}
          guests={Array.from(
            new Set([
              ...items.map(({ photo }) => photo.guestName),
              ...(filters.guest ? [filters.guest] : []),
            ])
          ).sort((a, b) => a.localeCompare(b))}
          moreToLoad={hasMore}
          backgroundRef={backgroundRef}
          fontClassName={fontClassName}
          onApply={applyFilters}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </section>
  );
}
