import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./MemoryPhotoUploadScreen.module.css";

export function MemoryPhotoUploadScreen({
  theme,
  fontClassName,
  preparing,
  jobs,
}: {
  theme: "garden" | "songket";
  fontClassName: string;
  preparing: boolean;
  jobs: { id: string; status: string; percent?: number }[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const previous = document.activeElement;
    const nativeModal = typeof node.showModal === "function";
    const background = nativeModal
      ? []
      : Array.from(document.body.children)
          .filter(
            (child): child is HTMLElement =>
              child instanceof HTMLElement && child !== node
          )
          .map((child) => ({ child, inert: child.inert }));
    if (nativeModal) node.showModal();
    else {
      node.setAttribute("open", "");
      node.classList.add(styles.fallback);
      background.forEach(({ child }) => {
        child.inert = true;
      });
    }
    node.focus();
    function blockKeys(event: KeyboardEvent) {
      if (event.key === "Escape" || event.key === "Tab") {
        if (event.key === "Escape" || !nativeModal) event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    window.addEventListener("keydown", blockKeys, true);
    return () => {
      window.removeEventListener("keydown", blockKeys, true);
      if (typeof node.close === "function") node.close();
      else {
        node.removeAttribute("open");
        background.forEach(({ child, inert }) => {
          child.inert = inert;
        });
      }
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialog}
      className={
        theme === "songket"
          ? `${styles.screen} ${styles.heirloom} ${fontClassName}`
          : styles.screen
      }
      aria-labelledby="memory-photo-upload-title"
      aria-describedby="memory-photo-upload-instruction"
      onCancel={(event) => event.preventDefault()}
      tabIndex={-1}
    >
      <h2 id="memory-photo-upload-title">Sharing your photos</h2>
      <p id="memory-photo-upload-instruction">
        Keep this tab open until your photos are shared. Please don’t refresh,
        close the page or switch apps during the upload.
      </p>
      <div role="status" aria-live="polite">
        {preparing && <p>Preparing your photos…</p>}
        {jobs.length > 1 && <p>{jobs.length} photos being shared…</p>}
        {jobs.length === 1 && (
          <div className={styles.transfer}>
            <p>{jobs[0].status}</p>
            <progress
              aria-label="Photo upload progress"
              max={100}
              value={jobs[0].percent}
            />
            {jobs[0].percent !== undefined && <span>{jobs[0].percent}%</span>}
          </div>
        )}
      </div>
    </dialog>,
    document.body
  );
}
