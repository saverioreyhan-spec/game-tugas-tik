import type { Adjustments } from '../types';

export const applyAdjustments = (
  ctx: CanvasRenderingContext2D,
  imageData: ImageData,
  adjustments: Adjustments
): ImageData => {
  const data = imageData.data;
  const newImageData = ctx.createImageData(imageData.width, imageData.height);
  const newData = newImageData.data;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    const a = data[i + 3];

    // Exposure
    const exposureFactor = Math.pow(2, adjustments.exposure / 100);
    r *= exposureFactor;
    g *= exposureFactor;
    b *= exposureFactor;

    // Contrast
    const contrastFactor = (259 * (adjustments.contrast + 255)) / (255 * (259 - adjustments.contrast));
    r = contrastFactor * (r - 128) + 128;
    g = contrastFactor * (g - 128) + 128;
    b = contrastFactor * (b - 128) + 128;

    // Highlights (affect bright areas)
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    if (luminance > 128) {
      const highlightFactor = 1 + (adjustments.highlights / 100) * ((luminance - 128) / 127);
      r *= highlightFactor;
      g *= highlightFactor;
      b *= highlightFactor;
    }

    // Shadows (affect dark areas)
    if (luminance < 128) {
      const shadowFactor = 1 + (adjustments.shadows / 100) * ((128 - luminance) / 128);
      r *= shadowFactor;
      g *= shadowFactor;
      b *= shadowFactor;
    }

    // Whites (brighten bright areas)
    if (luminance > 170) {
      const whiteFactor = 1 + (adjustments.whites / 100);
      r *= whiteFactor;
      g *= whiteFactor;
      b *= whiteFactor;
    }

    // Blacks (darken dark areas)
    if (luminance < 85) {
      const blackFactor = 1 - (adjustments.blacks / 100);
      r *= blackFactor;
      g *= blackFactor;
      b *= blackFactor;
    }

    // Temperature (warm/cool)
    r += adjustments.temperature * 0.5;
    b -= adjustments.temperature * 0.5;

    // Tint (magenta/green)
    r += adjustments.tint * 0.3;
    g += adjustments.tint * 0.3;

    // Saturation
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    const satFactor = 1 + adjustments.saturation / 100;
    r = gray + (r - gray) * satFactor;
    g = gray + (g - gray) * satFactor;
    b = gray + (b - gray) * satFactor;

    // Vibrance (smart saturation)
    const maxChannel = Math.max(r, g, b);
    const minChannel = Math.min(r, g, b);
    const saturation = maxChannel > 0 ? (maxChannel - minChannel) / maxChannel : 0;
    const vibranceFactor = 1 + (adjustments.vibrance / 100) * (1 - saturation);
    r = gray + (r - gray) * vibranceFactor;
    g = gray + (g - gray) * vibranceFactor;
    b = gray + (b - gray) * vibranceFactor;

    // Clarity (local contrast)
    if (adjustments.clarity !== 0) {
      const clarityFactor = 1 + adjustments.clarity / 200;
      const avgLum = (r + g + b) / 3;
      r = avgLum + (r - avgLum) * clarityFactor;
      g = avgLum + (g - avgLum) * clarityFactor;
      b = avgLum + (b - avgLum) * clarityFactor;
    }

    // Clamp values
    newData[i] = Math.max(0, Math.min(255, r));
    newData[i + 1] = Math.max(0, Math.min(255, g));
    newData[i + 2] = Math.max(0, Math.min(255, b));
    newData[i + 3] = a;
  }

  // Sharpness (simple unsharp mask approximation)
  if (adjustments.sharpness !== 0) {
    return applySharpen(ctx, newImageData, adjustments.sharpness);
  }

  return newImageData;
};

const applySharpen = (
  ctx: CanvasRenderingContext2D,
  imageData: ImageData,
  amount: number
): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const newImageData = ctx.createImageData(width, height);
  const newData = newImageData.data;

  const factor = amount / 50;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        const center = data[idx + c];
        const top = data[((y - 1) * width + x) * 4 + c];
        const bottom = data[((y + 1) * width + x) * 4 + c];
        const left = data[(y * width + (x - 1)) * 4 + c];
        const right = data[(y * width + (x + 1)) * 4 + c];

        const edge = center * 5 - top - bottom - left - right;
        newData[idx + c] = Math.max(0, Math.min(255, center + edge * factor));
      }
      newData[idx + 3] = data[idx + 3];
    }
  }

  return newImageData;
};

export const loadImage = (file: File): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};
