import { useEffect, useState, type RefObject } from "react";

// True once the toolbar has scrolled up behind the sticky tabs.
export function useToolbarHidden(toolbar: RefObject<Element>) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const target = toolbar.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const tabs = document.getElementById("memory-gallery-tabs");
    const covered = tabs
      ? tabs.offsetHeight + (parseFloat(getComputedStyle(tabs).top) || 0)
      : 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        setHidden(
          !latest.isIntersecting && latest.boundingClientRect.top < covered
        );
      },
      { rootMargin: `-${covered}px 0px 0px 0px` }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [toolbar]);
  return hidden;
}
