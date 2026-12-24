import { Images, Mic, PenLine } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { MemoryContentTabs } from "./MemoryContentTabs";
import type { GalleryTab } from "./MemoryGallery";
import type { GalleryMemory } from "./galleryMemory";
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
  const { events } = useRouter();
  const names = coupleNames.split(" & ");
  const customWelcome = welcome?.trim();
  const currentTab = useRef(tab);
  currentTab.current = tab;
  const restore = useRef(0);

  // Coming back from Home or My album returns to the same place. The router
  // scrolls to the top after rendering, so restore on the following frame.
  useEffect(() => {
    const saved = memory.scroll[currentTab.current];
    const frame = window.requestAnimationFrame(() => {
      if (saved > 0) window.scrollTo(0, saved);
    });
    // The next page is shorter and scrolls to its top, so stop recording as
    // soon as the guest starts to leave.
    let leaving = false;
    const remember = () => {
      if (!leaving) memory.scroll[currentTab.current] = window.scrollY;
    };
    const routeChange = (url: string) => {
      if (!leaving) remember();
      leaving = !url.split(/[?#]/)[0].endsWith("/gallery");
    };
    window.addEventListener("scroll", remember, { passive: true });
    events.on("routeChangeStart", routeChange);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
      events.off("routeChangeStart", routeChange);
    };
  }, [events, memory]);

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
