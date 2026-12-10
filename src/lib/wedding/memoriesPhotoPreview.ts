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
