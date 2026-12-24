import { useEffect, type RefObject } from "react";
import { ThumbnailDistance } from "@/lib/wedding/memoriesThumbnailLoader";

type Report = (distance: ThumbnailDistance) => void;
type Tile = { report: Report; visible: boolean; near: boolean };

// About two rows on a phone.
const nearby = "240px";
const tiles = new Map<Element, Tile>();
let observers: IntersectionObserver[] | undefined;

function createObserver(field: "visible" | "near", rootMargin: string) {
  return new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const tile = tiles.get(target);
        if (!tile) return;
        tile[field] = isIntersecting;
        tile.report(
          tile.visible
            ? ThumbnailDistance.Visible
            : tile.near
            ? ThumbnailDistance.Near
            : ThumbnailDistance.Far
        );
      });
    },
    { rootMargin }
  );
}

// Every tile shares one pair of observers.
export function useTileDistance(
  element: RefObject<Element>,
  report: Report,
  key: string
) {
  useEffect(() => {
    const target = element.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      report(ThumbnailDistance.Visible);
      return;
    }
    observers ??= [
      createObserver("visible", "0px"),
      createObserver("near", `${nearby} 0px`),
    ];
    tiles.set(target, { report, visible: false, near: false });
    observers.forEach((observer) => observer.observe(target));
    return () => {
      tiles.delete(target);
      observers?.forEach((observer) => observer.unobserve(target));
    };
  }, [element, report, key]);
}
