import type { NextApiRequest, NextApiResponse } from "next";
import sharp from "sharp";
import { resolveWeddingPhotoTime } from "@/lib/wedding/memoriesPhotoTime";
import {
  parseThumbnailQuery,
  WEDDING_PHOTO_THUMBNAIL_SIZE,
  WEDDING_STORAGE_BUCKET,
} from "@/lib/wedding/memoriesPhotoPreview";

const maxOriginalBytes = 12 * 1024 * 1024;

export default async function weddingPhotoThumbnail(
  request: NextApiRequest,
  response: NextApiResponse
) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    response.status(405).end();
    return;
  }

  const query = parseThumbnailQuery(request.query);
  if (!query) {
    response.status(400).end();
    return;
  }
  const { path, width } = query;

  const storage =
    process.env.NEXT_PUBLIC_WEDDING_EMULATORS === "1"
      ? "http://127.0.0.1:9199"
      : "https://firebasestorage.googleapis.com";
  const source = `${storage}/v0/b/${WEDDING_STORAGE_BUCKET}/o/${encodeURIComponent(
    path
  )}`;
  const signal = AbortSignal.timeout(10_000);

  try {
    // Validate the cache version before resizing. Other generations must never
    // populate this URL, even if a file is replaced during a guest's visit.
    const metadata = await fetch(source, { signal, redirect: "error" });
    if (!canReadSource(metadata, response)) return;
    const details = await metadata.json();
    const generation = String(details.generation);
    if (
      query.uploadKey === undefined
        ? generation !== query.generation
        : details.metadata?.uploadKey !== query.uploadKey ||
          !/^\d{1,24}$/.test(generation)
    ) {
      response.status(409).end();
      return;
    }
    const size = Number(details.size);
    if (!Number.isSafeInteger(size) || size <= 0 || size > maxOriginalBytes) {
      response.status(422).end();
      return;
    }

    const photo = await fetch(`${source}?alt=media&generation=${generation}`, {
      signal,
      redirect: "error",
    });
    if (!canReadSource(photo, response)) return;
    const downloadedGeneration = photo.headers.get("x-goog-generation");
    if (downloadedGeneration && downloadedGeneration !== generation) {
      response.status(409).end();
      return;
    }
    const original = await photo.arrayBuffer();
    if (original.byteLength > maxOriginalBytes) {
      response.status(422).end();
      return;
    }
    const { time } = await resolveWeddingPhotoTime(new Blob([original]));
    const image = sharp(Buffer.from(original), {
      limitInputPixels: 60_000_000,
    });
    let thumbnail: Buffer;
    if (width === undefined) {
      thumbnail = await image
        .rotate()
        .resize(WEDDING_PHOTO_THUMBNAIL_SIZE, WEDDING_PHOTO_THUMBNAIL_SIZE)
        .jpeg({ quality: 82 })
        .toBuffer();
    } else {
      // Small sources stay at their own size but are still cropped square.
      const source = await image.metadata();
      const side = Math.min(
        width,
        source.width ?? width,
        source.height ?? width
      );
      thumbnail = await image
        .rotate()
        .resize(side, side)
        .webp({ quality: 75 })
        .toBuffer();
    }

    if (time !== undefined) {
      response.setHeader("X-Wedding-Capture-Time", String(time));
    }
    response.setHeader(
      "Content-Type",
      width === undefined ? "image/jpeg" : "image/webp"
    );
    if (width !== undefined) {
      response.setHeader("X-Wedding-Photo-Generation", generation);
    }
    response.setHeader("Cache-Control", "public, max-age=86400");
    response.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=86400");
    response.status(200).send(thumbnail);
  } catch {
    response.status(502).end();
  }
}

function canReadSource(source: Response, response: NextApiResponse) {
  if (source.ok) return true;
  if (source.status === 404) {
    response.setHeader("X-Wedding-Photo-Missing", "1");
    response.status(404).end();
  } else {
    response.status(502).end();
  }
  return false;
}
