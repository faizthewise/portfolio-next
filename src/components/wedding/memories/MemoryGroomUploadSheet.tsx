import { Image as ImageIcon, ImagePlus, X } from "lucide-react";
import { MemoryGuestPanel } from "./MemoryGuestPanel";
import sheetStyles from "./MemoryGroomGallery.module.css";
import homeStyles from "./MemoryGroomHome.module.css";
import styles from "./MemoryGroomUploadSheet.module.css";

// The groom's bottom sheet, shared with the name sheet.
export function groomSheetSlot(title: string, onClose: () => void) {
  return {
    backdrop: sheetStyles.sheetBackdrop,
    panel: sheetStyles.sheet,
    header: (titleId: string) => (
      <header className={sheetStyles.sheetHeader}>
        <span className={sheetStyles.dragHandle} aria-hidden="true" />
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose} aria-label={`Close ${title}`}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
    ),
  };
}

export function MemoryGroomUploadSheet({
  backgroundRef,
  returnFocusRef,
  fontClassName,
  visibility,
  quotaState,
  remaining,
  photoLimit,
  adding,
  success,
  error,
  onChoose,
  onViewAlbum,
  onClose,
  children,
}: {
  backgroundRef: React.RefObject<HTMLElement>;
  returnFocusRef: React.RefObject<HTMLElement>;
  fontClassName: string;
  visibility: string;
  quotaState: "loading" | "ready" | "error";
  remaining: number;
  photoLimit: number;
  adding: boolean;
  success: string;
  error: string;
  onChoose: () => void;
  onViewAlbum: () => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <MemoryGuestPanel
      title="Upload photos"
      theme="songket"
      backgroundRef={backgroundRef}
      returnFocusRef={returnFocusRef}
      className={fontClassName}
      contribution={groomSheetSlot("Upload photos", onClose)}
      onClose={onClose}
    >
      <div className={styles.body}>
        <p className={styles.shots}>
          {quotaState === "ready" &&
            (remaining === 0
              ? `All ${photoLimit} shots in use`
              : `${remaining} ${remaining === 1 ? "shot" : "shots"} left`)}
          {quotaState === "loading" && "Checking shots…"}
          {quotaState === "error" && "Shot count unavailable"}
        </p>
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
        {success && (
          <p className={styles.success} role="status">
            {success}
          </p>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={homeStyles.primaryAction}
            disabled={adding || quotaState !== "ready" || remaining === 0}
            onClick={onChoose}
          >
            <ImagePlus size={22} aria-hidden="true" />
            {adding ? "Adding photos…" : "Choose photos"}
          </button>
          {children}
          <button
            type="button"
            className={homeStyles.secondaryAction}
            onClick={onViewAlbum}
          >
            <ImageIcon size={20} aria-hidden="true" />
            View My album
          </button>
        </div>
        <p className={styles.visibility}>{visibility}</p>
      </div>
    </MemoryGuestPanel>
  );
}
