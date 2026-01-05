import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import { useTextArtRenderer } from './hooks/useTextArtRenderer';
import { ImageUploader, TextInput, SettingsPanel, Toast } from './components';
import type { ToastMessage } from './components';
import { DEFAULT_SETTINGS, IMAGE_CONSTRAINTS, type AppSettings } from './types';

const SAMPLE_TEXT = `The quick brown fox jumps over the lazy dog. She sells seashells by the seashore. How much wood would a woodchuck chuck if a woodchuck could chuck wood? Peter Piper picked a peck of pickled peppers. All that glitters is not gold. A journey of a thousand miles begins with a single step. To be or not to be, that is the question. It was the best of times, it was the worst of times.`;

// Check if Web Share API supports file sharing (iOS/mobile)
const canShareFiles = (() => {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    return navigator.canShare({ files: [new File([], 'test.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
})();

function App() {
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [text, setText] = useState(SAMPLE_TEXT);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const previewRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Toast helpers
  const addToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleImageError = useCallback((message: string) => {
    addToast('error', message);
  }, [addToast]);

  // Process image at target resolution
  const processImageAtResolution = useCallback((img: HTMLImageElement, targetRes: number): ImageData => {
    let { naturalWidth: width, naturalHeight: height } = img;
    const maxSize = IMAGE_CONSTRAINTS.MAX_SIZE;

    // Scale to target resolution (use larger dimension)
    const currentMax = Math.max(width, height);
    if (currentMax !== targetRes) {
      const scale = targetRes / currentMax;
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    // Clamp to max size
    if (width > maxSize || height > maxSize) {
      const scale = Math.min(maxSize / width, maxSize / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');
    ctx.drawImage(img, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  }, []);

  // Re-process image when source or targetResolution changes
  useEffect(() => {
    if (!sourceImage) {
      setImageData(null);
      return;
    }
    try {
      const newImageData = processImageAtResolution(sourceImage, settings.targetResolution);
      setImageData(newImageData);
    } catch (err) {
      console.error('Failed to process image:', err);
    }
  }, [sourceImage, settings.targetResolution, processImageAtResolution]);

  // Get image dimensions for child components
  const imageWidth = imageData?.width ?? null;
  const imageHeight = imageData?.height ?? null;

  const { canvas, isRendering, error } = useTextArtRenderer({
    imageData,
    text,
    settings,
    debounceMs: 150,
  });

  // Update preview when canvas changes
  useEffect(() => {
    if (!canvasContainerRef.current) return;

    // Clear the canvas container
    canvasContainerRef.current.innerHTML = '';

    // If no canvas, just leave it empty
    if (!canvas) return;

    // Clone and add new canvas
    const displayCanvas = canvas.cloneNode(true) as HTMLCanvasElement;
    const ctx = displayCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(canvas, 0, 0);
    }
    displayCanvas.className = 'preview-canvas';
    canvasContainerRef.current.appendChild(displayCanvas);
  }, [canvas]);

  const handleImageLoad = useCallback((image: HTMLImageElement) => {
    setSourceImage(image);
    // imageData will be set by the useEffect when sourceImage changes
  }, []);

  const handleClearImage = useCallback(() => {
    setSourceImage(null);
    setImageData(null);
  }, []);

  const handleTextChange = useCallback((newText: string) => {
    setText(newText);
  }, []);

  const handleRepeatTextChange = useCallback((repeat: boolean) => {
    setSettings((prev) => ({ ...prev, repeatText: repeat }));
  }, []);

  const handleFontSizeReset = useCallback(() => {
    setSettings((prev) => ({ ...prev, fontSize: DEFAULT_SETTINGS.fontSize }));
  }, []);

  const handleSettingsChange = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleDownload = useCallback(async () => {
    if (!canvas) return;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/png');
    });

    if (!blob) return;

    // Try iOS/mobile share sheet first if available
    if (navigator.share && navigator.canShare) {
      try {
        const file = new File([blob], 'text-art.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Text Art',
          });
          return;
        }
      } catch (err) {
        // User cancelled or share failed, fall through to download
        if (err instanceof Error && err.name !== 'AbortError') {
          console.warn('Share failed, falling back to download:', err);
        }
      }
    }

    // Fallback to direct download
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'text-art.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [canvas]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-content">
          <img src="/icons/icon.svg" alt="Text Art" className="app-logo" />
          <h1>Text Art</h1>
        </div>
        <p>Transform images into text-based art</p>
      </header>

      <main className="main-container">
        <section className="controls-panel">
          {/* Image Upload */}
          <ImageUploader
            onImageLoad={handleImageLoad}
            currentImage={sourceImage}
            onError={handleImageError}
            onClearImage={handleClearImage}
          />

          {/* Text Input */}
          <TextInput
            text={text}
            onTextChange={handleTextChange}
            repeatText={settings.repeatText}
            onRepeatTextChange={handleRepeatTextChange}
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            fontSize={settings.fontSize}
            onFontSizeReset={handleFontSizeReset}
          />

          {/* Settings Panel */}
          <SettingsPanel
            settings={settings}
            onSettingsChange={handleSettingsChange}
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            textLength={text.length}
          />
        </section>

        <section className="preview-panel">
          <div className="preview-header">
            <h2>Preview</h2>
            {imageData && (
              <span className="preview-dimensions">
                {imageData.width} x {imageData.height}px
              </span>
            )}
          </div>

          <div className="preview-container" ref={previewRef}>
            {!imageData && (
              <div className="preview-placeholder">
                <svg
                  className="preview-placeholder-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21,15 16,10 5,21" />
                </svg>
                <span>Upload an image to see the text art preview</span>
              </div>
            )}
            {/* Canvas is rendered here via ref to avoid React conflicts */}
            <div ref={canvasContainerRef} style={{ display: imageData ? 'contents' : 'none' }} />
            {isRendering && (
              <div className="loading-overlay">
                <div className="loading-spinner" />
              </div>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="preview-actions">
            <button
              className="download-btn"
              onClick={handleDownload}
              disabled={!canvas || isRendering}
            >
              {canShareFiles ? (
                <svg
                  className="download-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
              ) : (
                <svg
                  className="download-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              )}
              {canShareFiles ? 'Save / Share' : 'Download PNG'}
            </button>
          </div>
        </section>
      </main>

      {/* Toast notifications */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
