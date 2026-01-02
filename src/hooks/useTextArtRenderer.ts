/**
 * useTextArtRenderer - Core hook for rendering text art from images
 *
 * This hook takes an image and text input and renders the text colored
 * by sampling pixels from the underlying image at each character position.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createOffscreenCanvas,
  getPixelColor,
  adjustColor,
  rgbToString,
  measureCharacter,
  calculateGridDimensions,
} from '../utils/canvasUtils';
import type { AppSettings, RenderResult } from '../types';

interface UseTextArtRendererProps {
  imageData: ImageData | null;
  text: string;
  settings: AppSettings;
  debounceMs?: number;
}

export function useTextArtRenderer({
  imageData,
  text,
  settings,
  debounceMs = 100,
}: UseTextArtRendererProps): RenderResult & { render: () => void } {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const renderIdRef = useRef(0);

  /**
   * Main rendering function that creates the text art canvas
   */
  const renderTextArt = useCallback(() => {
    if (!imageData || !text.trim()) {
      setCanvas(null);
      setError(null);
      return;
    }

    const currentRenderId = ++renderIdRef.current;
    setIsRendering(true);
    setError(null);

    try {
      const { fontFamily, fontSize, backgroundColor, brightness, contrast, repeatText } = settings;

      // Measure character dimensions
      const charDimensions = measureCharacter(fontFamily, fontSize);
      const { width: charWidth, height: charHeight } = charDimensions;

      // Calculate grid dimensions
      const { cols, rows } = calculateGridDimensions(
        imageData.width,
        imageData.height,
        charWidth,
        charHeight
      );

      if (cols === 0 || rows === 0) {
        throw new Error('Font size too large for image dimensions');
      }

      // Calculate total characters needed
      const totalChars = cols * rows;

      // Prepare text (repeat if enabled and needed)
      let renderText = text;
      if (repeatText && text.length < totalChars) {
        const repeats = Math.ceil(totalChars / text.length);
        renderText = text.repeat(repeats);
      }

      // Create output canvas
      const outputCanvas = createOffscreenCanvas(
        Math.ceil(cols * charWidth),
        Math.ceil(rows * charHeight)
      );
      const ctx = outputCanvas.getContext('2d');

      if (!ctx) {
        throw new Error('Failed to get canvas context');
      }

      // Fill background
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);

      // Set up text rendering
      ctx.font = `${fontSize}px ${fontFamily}`;
      ctx.textBaseline = 'top';

      // Render each character
      let charIndex = 0;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (charIndex >= renderText.length) {
            // Stop if we run out of text (and repeat is off)
            break;
          }

          const char = renderText[charIndex];

          // Calculate the center of this character's cell in the original image
          const sampleX = (col + 0.5) * (imageData.width / cols);
          const sampleY = (row + 0.5) * (imageData.height / rows);

          // Get pixel color at this position
          const pixel = getPixelColor(imageData, sampleX, sampleY);

          // Apply brightness and contrast adjustments
          const adjusted = adjustColor(pixel.r, pixel.g, pixel.b, brightness, contrast);

          // Set fill color and draw character
          ctx.fillStyle = rgbToString(adjusted.r, adjusted.g, adjusted.b);

          const x = col * charWidth;
          const y = row * charHeight;

          ctx.fillText(char, x, y);
          charIndex++;
        }

        if (charIndex >= renderText.length && !repeatText) {
          break;
        }
      }

      // Only update state if this is still the latest render
      if (currentRenderId === renderIdRef.current) {
        setCanvas(outputCanvas);
        setIsRendering(false);
      }
    } catch (err) {
      if (currentRenderId === renderIdRef.current) {
        setError(err instanceof Error ? err.message : 'Rendering failed');
        setCanvas(null);
        setIsRendering(false);
      }
    }
  }, [imageData, text, settings]);

  /**
   * Debounced render trigger
   */
  const render = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      renderTextArt();
      debounceTimerRef.current = null;
    }, debounceMs);
  }, [renderTextArt, debounceMs]);

  /**
   * Auto-render when inputs change
   */
  useEffect(() => {
    render();

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [render]);

  return { canvas, isRendering, error, render };
}
