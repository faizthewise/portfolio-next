import type { ReactNode, SyntheticEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, ImagePlus, Mic } from "lucide-react";
import type {
  MemoryPhoto,
  MemoryVoice,
  MemoryWish,
} from "@/lib/wedding/memories";
import { useStyledPhotoAsset } from "@/lib/wedding/memoriesPhotoAssets";
import type { PhotoFilm } from "@/lib/wedding/memoriesRender";
import styles from "./MemoryGroomHome.module.css";

function hideFailedArtwork(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.visibility = "hidden";
}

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
  const names = coupleNames.split(" & ");

  return (
    <div className={styles.content}>
      <header className={styles.masthead}>
        <span className={styles.songketCorners} aria-hidden="true" />
        <p className={styles.metadata}>The wedding of</p>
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
        <p className={styles.metadata}>{date}</p>
      </header>

      <section className={styles.invitation} aria-labelledby="guest-invitation">
        <div className={styles.divider} aria-hidden="true" />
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
            className={`${styles.contributionCard} ${styles.wishCard}`}
            onClick={onWish}
          >
            <Image
              src="/images/memories-heirloom-v2/letter.webp"
              alt=""
              width={48}
              height={48}
              className={styles.cardArtwork}
              onError={hideFailedArtwork}
              unoptimized
            />
            <span className={styles.cardTitle}>Write a wish</span>
            <span className={styles.cardDescription}>
              A few heartfelt words
            </span>
          </button>
          <button
            type="button"
            className={`${styles.contributionCard} ${styles.voiceCard}`}
            onClick={onVoice}
          >
            <Image
              src="/images/memories-heirloom-v2/microphone.webp"
              alt=""
              width={48}
              height={48}
              className={styles.cardArtwork}
              onError={hideFailedArtwork}
              unoptimized
            />
            <span className={styles.cardTitle}>Record a message</span>
            <span className={styles.cardDescription}>
              Let us hear your voice
            </span>
          </button>
        </div>
        <p className={styles.visibility}>
          Anyone with the album link can enjoy your shared memories. You can
          also leave a private voice message just for us.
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
  const photoRows =
    photos.status === "ready"
      ? photos.rows
          .filter(
            (photo, index, rows) =>
              rows.findIndex(
                (row) => row.originalPath === photo.originalPath
              ) === index
          )
          .slice(0, 3)
      : [];
  const wish = wishes.status === "ready" ? wishes.rows[0] : undefined;
  const voice = voices.status === "ready" ? voices.rows[0] : undefined;
  const loading = feeds.some(({ status }) => status === "loading");
  const failed = feeds.filter(({ status }) => status === "error");

  if (allEmpty)
    return (
      <div className={styles.emptyGallery}>
        <Image
          src="/images/memories-heirloom-v2/album.webp"
          alt=""
          width={108}
          height={72}
          loading="lazy"
          onError={hideFailedArtwork}
          unoptimized
        />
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
          <span className={styles.wishQuote} aria-hidden="true">
            “
          </span>
          <blockquote>{wish.message}</blockquote>
          <figcaption>{wish.guestName}</figcaption>
        </figure>
      )}
      {voice && (
        <Link
          href={`${galleryHref}#voice-notes`}
          className={styles.voicePreview}
        >
          <span className={styles.voiceBadge}>
            <Mic size={23} aria-hidden="true" />
          </span>
          <span className={styles.voiceDetails}>
            <small>Voice note from</small>
            <strong>{voice.guestName}</strong>
            <span className={styles.voiceListen}>
              Listen in gallery <ArrowRight size={16} aria-hidden="true" />
            </span>
          </span>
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
