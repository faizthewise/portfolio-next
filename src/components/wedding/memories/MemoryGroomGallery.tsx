import { Images, Mic, PenLine } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MemoryContentTabs } from "./MemoryContentTabs";
import type { GalleryTab } from "./MemoryGallery";
import type { GalleryMemory } from "./galleryMemory";
import { usePageScrollMemory } from "./useGalleryGrid";
import styles from "./MemoryGroomGallery.module.css";

const tabs = [
  { id: "photos", label: "Photos", Icon: Images },
  { id: "wishes", label: "Wishes", Icon: PenLine },
  { id: "voice-notes", label: "Voice notes", Icon: Mic },
] as const;

export function MemoryGroomGallery({
  coupleNames,
  welcome,
  tab,
  memory,
  onTabChange,
  children,
}: {
  coupleNames: string;
  welcome?: string;
  tab: GalleryTab;
  memory: GalleryMemory;
  onTabChange: (tab: GalleryTab) => void;
  children: ReactNode;
}) {
  const names = coupleNames.split(" & ");
  const customWelcome = welcome?.trim();
  const restore = useRef(0);
  usePageScrollMemory(memory.scroll, tab, "/gallery");

  const shownTab = useRef(tab);
  useLayoutEffect(() => {
    if (shownTab.current === tab) return;
    shownTab.current = tab;
    const saved = restore.current;
    restore.current = 0;
    if (saved > window.scrollY) window.scrollTo(0, saved);
    memory.scroll[tab] = window.scrollY;
  }, [tab, memory]);

  function changeTab(next: GalleryTab) {
    if (next === tab) return;
    memory.scroll[tab] = window.scrollY;
    restore.current = memory.scroll[next];
    onTabChange(next);
  }

  return (
    <div className={styles.content}>
      <header className={styles.masthead}>
        <span className={styles.corners} aria-hidden="true" />
        <p className={styles.coupleNames}>
          {names.length === 2 ? (
            <>
              {names[0]} <span className={styles.ampersand}>&amp;</span>{" "}
              {names[1]}
            </>
          ) : (
            coupleNames
          )}
        </p>
        <span className={styles.divider} aria-hidden="true" />
        <h1>Our day, together</h1>
        {customWelcome &&
          customWelcome !== "Share the moments you captured with us." && (
            <p className={styles.welcome}>{customWelcome}</p>
          )}
      </header>
      <MemoryContentTabs
        id="memory-gallery"
        label="Gallery content"
        tabs={tabs}
        active={tab}
        onChange={changeTab}
      >
        {children}
      </MemoryContentTabs>
      <footer className={styles.visibility}>
        Photos, wishes and shared voice notes are visible to anyone with the
        album link.
      </footer>
    </div>
  );
}
