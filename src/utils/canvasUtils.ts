/**
 * Canvas utility functions for text art rendering
 */

/**
 * Creates an off-screen canvas for image processing
 */
export function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Extracts ImageData from an image element
 */
export function getImageDataFromImage(image: HTMLImageElement): ImageData {
  const canvas = createOffscreenCanvas(image.naturalWidth, image.naturalHeight);
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * Gets the color at a specific pixel position from ImageData
 */
export function getPixelColor(
  imageData: ImageData,
  x: number,
  y: number
): { r: number; g: number; b: number; a: number } {
  const index = (Math.floor(y) * imageData.width + Math.floor(x)) * 4;

  return {
    r: imageData.data[index],
    g: imageData.data[index + 1],
    b: imageData.data[index + 2],
    a: imageData.data[index + 3],
  };
}

/**
 * Converts RGB values to a CSS color string
 */
export function rgbToString(r: number, g: number, b: number): string {
  return `rgb(${r},${g},${b})`;
}

/**
 * Applies brightness adjustment to a color value
 * brightness: 0-200, where 100 is normal
 */
export function applyBrightness(value: number, brightness: number): number {
  const factor = brightness / 100;
  return Math.min(255, Math.max(0, Math.round(value * factor)));
}

/**
 * Applies contrast adjustment to a color value
 * contrast: 0-200, where 100 is normal
 */
export function applyContrast(value: number, contrast: number): number {
  const factor = (contrast / 100 - 1) * 255;
  const adjusted = value + ((value - 128) * factor) / 255;
  return Math.min(255, Math.max(0, Math.round(adjusted)));
}

/**
 * Applies both brightness and contrast to RGB values
 */
export function adjustColor(
  r: number,
  g: number,
  b: number,
  brightness: number,
  contrast: number
): { r: number; g: number; b: number } {
  // Apply brightness first, then contrast
  let adjustedR = applyBrightness(r, brightness);
  let adjustedG = applyBrightness(g, brightness);
  let adjustedB = applyBrightness(b, brightness);

  adjustedR = applyContrast(adjustedR, contrast);
  adjustedG = applyContrast(adjustedG, contrast);
  adjustedB = applyContrast(adjustedB, contrast);

  return { r: adjustedR, g: adjustedG, b: adjustedB };
}

/**
 * Measures the dimensions of a single character in a given font
 */
export function measureCharacter(
  fontFamily: string,
  fontSize: number
): { width: number; height: number } {
  const canvas = createOffscreenCanvas(100, 100);
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.font = `${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText('M');

  // For monospace fonts, width should be consistent
  const width = metrics.width;
  // Height is approximated from font size (ascent + descent)
  const height = fontSize * 1.2;

  return { width, height };
}

/**
 * Calculates how many characters fit in the given dimensions
 */
export function calculateGridDimensions(
  imageWidth: number,
  imageHeight: number,
  charWidth: number,
  charHeight: number
): { cols: number; rows: number } {
  return {
    cols: Math.floor(imageWidth / charWidth),
    rows: Math.floor(imageHeight / charHeight),
  };
}
