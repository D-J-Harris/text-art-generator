/**
 * Image utility functions for loading and processing images
 */

import { IMAGE_CONSTRAINTS } from '../types';

/**
 * Loads an image from a File object
 */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Loads an image from a URL
 */
export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image from URL'));
    img.src = url;
  });
}

/**
 * Validates image dimensions and returns any warnings
 * Small images are auto-upscaled without warning
 * Only large images trigger a warning (for performance)
 */
export function validateImageDimensions(
  width: number,
  height: number
): { valid: boolean; warnings: string[]; needsResize: boolean } {
  const warnings: string[] = [];
  let needsResize = false;

  const { MIN_SIZE, MAX_SIZE } = IMAGE_CONSTRAINTS;

  // Small images are silently upscaled - no warning needed
  if (width < MIN_SIZE || height < MIN_SIZE) {
    needsResize = true;
  }

  // Large images get a warning since downscaling affects quality
  if (width > MAX_SIZE || height > MAX_SIZE) {
    warnings.push(
      `Image is larger than ${MAX_SIZE}x${MAX_SIZE}px. It will be scaled down to improve performance.`
    );
    needsResize = true;
  }

  return { valid: true, warnings, needsResize };
}

/**
 * Resizes an image to fit within constraints while maintaining aspect ratio
 */
export function resizeImage(
  image: HTMLImageElement,
  maxSize: number = IMAGE_CONSTRAINTS.MAX_SIZE,
  minSize: number = IMAGE_CONSTRAINTS.MIN_SIZE
): HTMLCanvasElement {
  let { naturalWidth: width, naturalHeight: height } = image;

  // Scale up if too small
  if (width < minSize || height < minSize) {
    const scale = Math.max(minSize / width, minSize / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  // Scale down if too large
  if (width > maxSize || height > maxSize) {
    const scale = Math.min(maxSize / width, maxSize / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.drawImage(image, 0, 0, width, height);
  return canvas;
}

/**
 * Calculates the minimum number of characters needed for an image
 * Based on typical character dimensions
 */
export function calculateMinChars(imageWidth: number, imageHeight: number, fontSize: number): number {
  // Approximate character dimensions for monospace font
  const charWidth = fontSize * 0.6;
  const charHeight = fontSize * 1.2;

  const cols = Math.floor(imageWidth / charWidth);
  const rows = Math.floor(imageHeight / charHeight);

  return cols * rows;
}

/**
 * Checks if file is a valid image type
 */
export function isValidImageType(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  return validTypes.includes(file.type);
}
