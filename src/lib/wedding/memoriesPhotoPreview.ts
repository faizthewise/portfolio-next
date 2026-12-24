export const WEDDING_STORAGE_BUCKET =
  "jemputan-kahwin-6bd29.firebasestorage.app";
export const WEDDING_PHOTO_THUMBNAIL_SIZE = 400;

export function isWeddingPhotoOriginal(path: string) {
  return (
    /^weddings\/(?:faiz-harissa|faiz-harissa-groom)\/memoryAlbums\/main\/photos\/[\w-]{1,128}\/(?:[1-9]|1[0-9]|20)\/original$/.exec(
      path
    )?.[0] === path
  );
}

export const WEDDING_THUMBNAIL_WIDTHS = [256, 384, 512] as const;
export type ThumbnailWidth = (typeof WEDDING_THUMBNAIL_WIDTHS)[number];

// The same rule srcset/sizes would apply: the smallest variant that covers the
// rendered device pixels. srcset itself can't be used because the film look is
// painted on a canvas after the original is confirmed to exist.
export function selectThumbnailWidth(
  cssWidth: number,
  devicePixelRatio: number
): ThumbnailWidth {
  const pixels = Math.floor(cssWidth * devicePixelRatio);
  return (
    WEDDING_THUMBNAIL_WIDTHS.find((width) => width >= pixels) ??
    WEDDING_THUMBNAIL_WIDTHS[WEDDING_THUMBNAIL_WIDTHS.length - 1]
  );
}

export function isWeddingPhotoUploadKey(key: string) {
  return /^[a-zA-Z0-9-]{36}$/.test(key);
}

export type ThumbnailQuery = {
  path: string;
  width?: ThumbnailWidth;
} & (
  | { generation: string; uploadKey?: undefined }
  | { generation?: undefined; uploadKey: string }
);

// Every accepted URL becomes a CDN cache entry, so anything unexpected is refused.
export function parseThumbnailQuery(
  query: Partial<Record<string, string | string[]>>
): ThumbnailQuery | undefined {
  const { path, generation, uploadKey, width } = query;
  if (typeof path !== "string" || !isWeddingPhotoOriginal(path)) return;
  const size = WEDDING_THUMBNAIL_WIDTHS.find(
    (option) => String(option) === width
  );
  if (width !== undefined && size === undefined) return;
  if (Object.keys(query).length !== (size === undefined ? 2 : 3)) return;
  if (typeof generation === "string" && /^\d{1,24}$/.test(generation))
    return { path, generation, width: size };
  // Versioning by upload key is only offered for the sized variants.
  if (
    size !== undefined &&
    typeof uploadKey === "string" &&
    isWeddingPhotoUploadKey(uploadKey)
  )
    return { path, uploadKey, width: size };
}
