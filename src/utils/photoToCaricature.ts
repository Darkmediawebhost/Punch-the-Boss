import { CaricatureTraits, CategoryId } from '../types/app';

const exactFaceCanvasCache = new Map<string, HTMLCanvasElement>();

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

function sampleRegionAverage(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x0Frac: number,
  y0Frac: number,
  x1Frac: number,
  y1Frac: number
): [number, number, number] {
  const x0 = Math.max(0, Math.floor(width * x0Frac));
  const y0 = Math.max(0, Math.floor(height * y0Frac));
  const x1 = Math.min(width, Math.ceil(width * x1Frac));
  const y1 = Math.min(height, Math.ceil(height * y1Frac));

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      const idx = (y * width + x) * 4;
      if (data[idx + 3] < 128) continue;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      count++;
    }
  }

  if (count === 0) return [244, 194, 159];
  return [rSum / count, gSum / count, bSum / count];
}

/**
 * Extracts matching skin/hair/outfit colors from the uploaded photo while keeping
 * the exact original face image untouched.
 */
export async function analyzeAndCartoonizePhotoLocally(
  photoDataUrl: string,
  category: CategoryId
): Promise<{
  traits: Partial<CaricatureTraits>;
  cartoonPhotoDataUrl: string;
}> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!photoDataUrl.startsWith('data:') && !photoDataUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ traits: {}, cartoonPhotoDataUrl: photoDataUrl });
          return;
        }

        const w = img.naturalWidth || img.width || size;
        const h = img.naturalHeight || img.height || size;
        const minSide = Math.min(w, h);
        const sx = (w - minSide) / 2;
        const sy = (h - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const raw = ctx.getImageData(0, 0, size, size);
        const [sr, sg, sb] = sampleRegionAverage(raw.data, size, size, 0.35, 0.35, 0.65, 0.65);
        const [hr, hg, hb] = sampleRegionAverage(raw.data, size, size, 0.3, 0.08, 0.7, 0.26);
        const [or, og, ob] = sampleRegionAverage(raw.data, size, size, 0.25, 0.78, 0.75, 0.96);

        const hairLuminance = 0.299 * hr + 0.587 * hg + 0.114 * hb;
        const skinTone = rgbToHex(
          Math.max(150, sr * 1.04),
          Math.max(105, sg * 1.02),
          Math.max(85, sb)
        );
        const hairColor = hairLuminance > 195 ? '#52525B' : rgbToHex(hr, hg, hb);
        const outfitColor =
          category === 'colleagues'
            ? '#2563EB'
            : rgbToHex(Math.max(40, or), Math.max(40, og), Math.max(40, ob));

        resolve({
          traits: {
            skinTone,
            hairColor,
            outfitColor,
            noseScale: 1.15,
            jawWidth: 1.08,
          },
          cartoonPhotoDataUrl: photoDataUrl,
        });
      } catch {
        resolve({ traits: {}, cartoonPhotoDataUrl: photoDataUrl });
      }
    };
    img.onerror = () => resolve({ traits: {}, cartoonPhotoDataUrl: photoDataUrl });
    img.src = photoDataUrl;
  });
}

/**
 * Renders a crisp, undistorted 1:1 square-cropped portrait canvas for mounting
 * the exact face onto the 3D caricature head front plate. Uses a small cache so
 * outfit/accessory changes render synchronously without flashing.
 */
export function buildExactFaceCanvas(
  photoDataUrl: string,
  onReady: (canvas: HTMLCanvasElement) => void
): void {
  const cached = exactFaceCanvasCache.get(photoDataUrl);
  if (cached) {
    onReady(cached);
    return;
  }

  const img = new Image();
  if (!photoDataUrl.startsWith('data:') && !photoDataUrl.startsWith('blob:')) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const w = img.naturalWidth || img.width || size;
    const h = img.naturalHeight || img.height || size;
    const minSide = Math.min(w, h);
    const sx = (w - minSide) / 2;
    const sy = (h - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    if (exactFaceCanvasCache.size >= 5) {
      const oldest = exactFaceCanvasCache.keys().next().value;
      if (oldest) exactFaceCanvasCache.delete(oldest);
    }
    exactFaceCanvasCache.set(photoDataUrl, canvas);
    onReady(canvas);
  };
  img.src = photoDataUrl;
}
