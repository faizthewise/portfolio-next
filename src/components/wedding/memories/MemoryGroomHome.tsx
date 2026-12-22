import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";
import {
  Album,
  ArrowRight,
  Camera,
  ImagePlus,
  Mic,
  PenLine,
} from "lucide-react";
import type {
  MemoryPhoto,
  MemoryVoice,
  MemoryWish,
} from "@/lib/wedding/memories";
import { useStyledPhotoAsset } from "@/lib/wedding/memoriesPhotoAssets";
import type { PhotoFilm } from "@/lib/wedding/memoriesRender";
import styles from "./MemoryGroomHome.module.css";

type PreviewFeed<T> = {
  rows: T[];
  status: "loading" | "ready" | "error";
  retry: () => void;
};

type GroomHomeProps = {
  coupleNames: string;
  date: string;
  remaining: number;
  photoLimit: number;
  quotaState: "loading" | "ready" | "error";
  draftCount: number;
  canReviewDrafts: boolean;
  onCamera: (reviewOnly?: boolean) => void;
  onQuotaRetry: () => void;
  onUpload: () => void;
  onVoice: () => void;
  onWish: () => void;
  galleryHref: string;
  photos: PreviewFeed<MemoryPhoto>;
  wishes: PreviewFeed<MemoryWish>;
  voices: PreviewFeed<MemoryVoice>;
  defaultFilm: PhotoFilm;
  children?: ReactNode;
};

export function MemoryGroomHome({
  coupleNames,
  date,
  remaining,
  photoLimit,
  quotaState,
  draftCount,
  canReviewDrafts,
  onCamera,
  onQuotaRetry,
  onUpload,
  onVoice,
  onWish,
  galleryHref,
  photos,
  wishes,
  voices,
  defaultFilm,
  children,
}: GroomHomeProps) {
  const canTakePhoto = quotaState === "ready" && remaining > 0;
  const reviewOnly = !canTakePhoto && canReviewDrafts;

  return (
    <div className={styles.content}>
      <header className={styles.masthead}>
        <p className={styles.metadata}>The wedding of</p>
        <p className={styles.coupleNames}>{coupleNames}</p>
        <p className={styles.metadata}>{date}</p>
      </header>

      <section className={styles.invitation} aria-labelledby="guest-invitation">
        <div className={styles.divider} aria-hidden="true">
          <svg width="25" height="21" viewBox="0 0 25 21" fill="none">
            <g stroke="currentColor" strokeWidth=".8">
              <path d="M12.5 1l9.5 9.5-9.5 9.5L3 10.5z" />
              <path d="M12.5 5l5.5 5.5-5.5 5.5-5.5-5.5zM12.5 8v5m-2.5-2.5h5" />
            </g>
            <circle cx="1" cy="10.5" r="1" fill="currentColor" />
            <circle cx="24" cy="10.5" r="1" fill="currentColor" />
          </svg>
        </div>
        <h1 id="guest-invitation">Through your eyes</h1>
        <p>
          The little moments we might miss are the memories we’d love to keep.
        </p>
      </section>

      <section className={styles.cameraSection} aria-labelledby="guest-camera">
        <div className={styles.cameraHeading}>
          <h2 id="guest-camera">Your camera</h2>
          <p className={styles.allowance} role="status">
            {quotaState === "ready" &&
              `${remaining} ${remaining === 1 ? "shot" : "shots"} left`}
            {quotaState === "loading" && "Checking shots…"}
            {quotaState === "error" && "Shot count unavailable"}
          </p>
        </div>
        {quotaState === "ready" && photoLimit > 0 && photoLimit <= 30 && (
          <div className={styles.exposureMeter} aria-hidden="true">
            {Array.from({ length: photoLimit }, (_, index) => (
              <span
                className={
                  index < remaining ? styles.availableExposure : undefined
                }
                key={index}
              />
            ))}
          </div>
        )}
        <div className={styles.cameraActions}>
          <button
            type="button"
            className={styles.primaryAction}
            onClick={() => onCamera(reviewOnly)}
            disabled={!canTakePhoto && !reviewOnly}
          >
            {reviewOnly ? (
              <ImagePlus size={24} aria-hidden="true" />
            ) : (
              <Camera size={24} aria-hidden="true" />
            )}
            <span>{reviewOnly ? "Review photos" : "Take a photo"}</span>
          </button>
          <button
            type="button"
            className={styles.secondaryAction}
            onClick={onUpload}
            disabled={!canTakePhoto}
          >
            <ImagePlus size={22} aria-hidden="true" />
            <span>Upload photos</span>
          </button>
        </div>
        {quotaState === "error" && (
          <button
            type="button"
            className={styles.textAction}
            onClick={onQuotaRetry}
          >
            Retry shot count
          </button>
        )}
        {quotaState === "ready" && !canTakePhoto && (
          <p className={styles.cameraNote}>
            All {photoLimit} {photoLimit === 1 ? "shot is" : "shots are"} in
            use.
          </p>
        )}
        {draftCount > 0 && (
          <p className={styles.cameraNote} role="status">
            {draftCount} {draftCount === 1 ? "photo" : "photos"} saved on this
            device.
          </p>
        )}
        {children}
      </section>

      <section className={styles.section} aria-labelledby="guest-messages">
        <h2 id="guest-messages">A little note for us</h2>
        <div className={styles.contributionGrid}>
          <button
            type="button"
            className={styles.contributionCard}
            onClick={onWish}
          >
            <PenLine size={23} aria-hidden="true" />
            <span className={styles.cardTitle}>Write a wish</span>
            <span className={styles.cardDescription}>
              A few heartfelt words
            </span>
          </button>
          <button
            type="button"
            className={styles.contributionCard}
            onClick={onVoice}
          >
            <Mic size={23} aria-hidden="true" />
            <span className={styles.cardTitle}>Record a message</span>
            <span className={styles.cardDescription}>
              Let us hear your voice
            </span>
          </button>
        </div>
        <p className={styles.visibility}>
          Anyone with the album link can see shared memories. Voice messages can
          also be private.
        </p>
      </section>

      <section
        className={`${styles.section} ${styles.gallerySection}`}
        aria-labelledby="guest-gallery"
      >
        <h2 id="guest-gallery">Our day, together</h2>
        <p className={styles.galleryDescription}>
          A collection of memories from everyone we love.
        </p>
        <GalleryPreview
          coupleNames={coupleNames}
          galleryHref={galleryHref}
          photos={photos}
          wishes={wishes}
          voices={voices}
          defaultFilm={defaultFilm}
        />
        <Link className={styles.textAction} href={galleryHref}>
          View gallery <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

function GalleryPreview({
  coupleNames,
  galleryHref,
  photos,
  wishes,
  voices,
  defaultFilm,
}: Pick<
  GroomHomeProps,
  "coupleNames" | "galleryHref" | "photos" | "wishes" | "voices" | "defaultFilm"
>) {
  const feeds = [
    { label: "photos", ...photos },
    { label: "wishes", ...wishes },
    { label: "voice notes", ...voices },
  ];
  const allEmpty = feeds.every(
    ({ status, rows }) => status === "ready" && rows.length === 0
  );
  const photoRows = photos.status === "ready" ? photos.rows.slice(0, 3) : [];
  const wish = wishes.status === "ready" ? wishes.rows[0] : undefined;
  const voice = voices.status === "ready" ? voices.rows[0] : undefined;
  const loading = feeds.some(({ status }) => status === "loading");
  const failed = feeds.filter(({ status }) => status === "error");

  if (allEmpty)
    return (
      <div className={styles.emptyGallery}>
        <Album size={30} strokeWidth={1.35} aria-hidden="true" />
        <p>Be the first to share a little moment from our day.</p>
      </div>
    );

  return (
    <div className={styles.preview}>
      {photoRows.length > 0 && (
        <div className={styles.photoGrid} data-count={photoRows.length}>
          {photoRows.map((photo) => (
            <PreviewPhoto
              key={photo.id}
              photo={photo}
              coupleNames={coupleNames}
              defaultFilm={defaultFilm}
              galleryHref={galleryHref}
            />
          ))}
        </div>
      )}
      {wish && (
        <figure className={styles.wishPreview}>
          <blockquote>{wish.message}</blockquote>
          <figcaption>{wish.guestName}</figcaption>
        </figure>
      )}
      {voice && (
        <Link
          href={`${galleryHref}#voice-notes`}
          className={styles.voicePreview}
        >
          <Mic size={22} aria-hidden="true" />
          <span>
            <strong>Voice note</strong>
            <small>{voice.guestName}</small>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
      {loading && (
        <p className={styles.previewState} role="status">
          Loading memories…
        </p>
      )}
      {failed.map(({ label, retry }) => (
        <div className={styles.previewState} key={label}>
          <p role="status">Could not load {label}.</p>
          <button type="button" className={styles.textAction} onClick={retry}>
            Retry {label}
          </button>
        </div>
      ))}
    </div>
  );
}

// A missing Storage object has an explicit unavailable state in the preview.
const ignoreMissing = () => undefined;

function PreviewPhoto({
  photo,
  coupleNames,
  defaultFilm,
  galleryHref,
}: {
  photo: MemoryPhoto;
  coupleNames: string;
  defaultFilm: PhotoFilm;
  galleryHref: string;
}) {
  const { src, status, retry } = useStyledPhotoAsset(
    {
      originalPath: photo.originalPath,
      uploadKey: photo.uploadKey,
      coupleNames,
      film: photo.photoStyle?.film ?? defaultFilm,
      recordedAt: photo.photoStyle?.capturedAt,
      sharedAt: photo.createdAt?.toDate().getTime(),
    },
    "thumbnail",
    ignoreMissing
  );
  const [failedSource, setFailedSource] = useState<string>();
  const imageFailed = Boolean(src && failedSource === src);

  if (status === "ready" && src && !imageFailed)
    return (
      <Link href={galleryHref} className={styles.previewPhoto}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Local Blob URL for a protected thumbnail. */}
        <img
          src={src}
          alt={`Photo shared by ${photo.guestName}`}
          decoding="async"
          onError={() => setFailedSource(src)}
        />
      </Link>
    );

  return (
    <div className={styles.photoPlaceholder}>
      <p role="status">
        {status === "loading" ? "Loading photo…" : "Photo unavailable"}
      </p>
      {(status === "error" || imageFailed) && (
        <button type="button" className={styles.textAction} onClick={retry}>
          Retry photo
        </button>
      )}
    </div>
  );
}
