// What the Gallery and My album photo grids share, so that both ask for the
// same thumbnails and return guests to where they were.
import { useRouter } from "next/router";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { getStyledPhotoKey } from "@/lib/wedding/memoriesPhotoAssets";
import { selectThumbnailWidth } from "@/lib/wedding/memoriesPhotoPreview";
import type { ViewerItem } from "./MemorySharedPhotoViewer";
import type { GalleryMemory } from "./galleryMemory";

// Returns a function that keeps one identity while calling the latest version.
export function useStableCallback<A extends unknown[], R>(
  callback: (...args: A) => R
) {
  const latest = useRef(callback);
  latest.current = callback;
  return useCallback((...args: A) => latest.current(...args), []);
}

// One variant is chosen from the first layout and kept for the visit.
export function useThumbnailWidth(
  memory: GalleryMemory,
  container: RefObject<HTMLElement>
) {
  const [width, setWidth] = useState(memory.width);
  useLayoutEffect(() => {
    if (memory.width || !container.current) return;
    const columns = window.matchMedia("(min-width: 1100px)").matches
      ? 5
      : window.matchMedia("(min-width: 768px)").matches
      ? 4
      : 3;
    memory.width = selectThumbnailWidth(
      container.current.clientWidth / columns,
      window.devicePixelRatio || 1
    );
    setWidth(memory.width);
  }, [memory, container]);
  return width;
}

export function useSizedItems(
  items: ViewerItem[],
  width: GalleryMemory["width"],
  manualOriginalOnly = false
) {
  return useMemo(
    () =>
      width
        ? items.map(({ photo, request }) => {
            const sizedRequest = {
              ...request,
              thumbnailWidth: width,
              manualOriginalOnly,
            };
            return {
              photo,
              request: sizedRequest,
              key: getStyledPhotoKey(sizedRequest, "thumbnail"),
            };
          })
        : [],
    [items, width, manualOriginalOnly]
  );
}

// True while enough tiles have failed to offer one retry for all of them.
export function useThumbnailOutage(loader: GalleryMemory["loader"]) {
  const outage = useSyncExternalStore(
    loader.subscribeOutage,
    loader.hasOutage,
    loader.hasOutage
  );
  useEffect(() => {
    const reconnect = () => loader.retryFailed();
    window.addEventListener("online", reconnect);
    return () => window.removeEventListener("online", reconnect);
  }, [loader]);
  return outage;
}

// Coming back from another page returns to the same place. The router scrolls
// to the top after rendering, so restore on the following frame.
export function usePageScrollMemory<T extends string>(
  scroll: Record<T, number>,
  tab: T,
  page: "/gallery" | "/my-album"
) {
  const { events } = useRouter();
  const currentTab = useRef(tab);
  currentTab.current = tab;

  useEffect(() => {
    const saved = scroll[currentTab.current];
    const frame = window.requestAnimationFrame(() => {
      if (saved > 0) window.scrollTo(0, saved);
    });
    // The next page is shorter and scrolls to its top, so stop recording as
    // soon as the guest starts to leave.
    let leaving = false;
    const remember = () => {
      if (!leaving) scroll[currentTab.current] = window.scrollY;
    };
    const routeChange = (url: string) => {
      if (!leaving) remember();
      leaving = !url.split(/[?#]/)[0].endsWith(page);
    };
    window.addEventListener("scroll", remember, { passive: true });
    events.on("routeChangeStart", routeChange);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
      events.off("routeChangeStart", routeChange);
    };
  }, [events, scroll, page]);
}
