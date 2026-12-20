const MAX_SIDE = 1600;

/** Downscale a camera photo to ≤maxSide px (default 1600) JPEG (base64 without the data: prefix) to stay far below Vercel's body limit. */
export async function compressImage(file: File, maxSide = MAX_SIDE): Promise<{ image: string; mimeType: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { image: canvas.toDataURL('image/jpeg', 0.85).split(',')[1], mimeType: 'image/jpeg' };
}
