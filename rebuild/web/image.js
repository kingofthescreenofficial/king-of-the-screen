const MAX_BYTES = 5 * 1024 * 1024;
const MAX_PIXELS = 24_000_000;
const MAX_EDGE = 1920;

/** Decode and normalize raster files locally. This is validation, not moderation. */
export async function prepareImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG or WebP image.');
  }
  if (file.size > MAX_BYTES) throw new Error('This image is too large. Maximum size is 5 MB.');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This file could not be opened as an image. Choose another image.');
  }
  try {
    if (bitmap.width * bitmap.height > MAX_PIXELS) {
      throw new Error('Choose an image with no more than 24 megapixels.');
    }
    // Bound the in-memory history size and strip file metadata by re-encoding pixels.
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image preview is unavailable in this browser.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.85);
  } finally {
    bitmap.close();
  }
}
