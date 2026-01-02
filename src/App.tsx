import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import { useTextArtRenderer } from './hooks/useTextArtRenderer';
import { ImageUploader, TextInput, SettingsPanel } from './components';
import { DEFAULT_SETTINGS, type AppSettings } from './types';

const SAMPLE_TEXT = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`;

function App() {
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [text, setText] = useState(SAMPLE_TEXT);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const previewRef = useRef<HTMLDivElement>(null);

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
    if (canvas && previewRef.current) {
      // Clear existing content
      previewRef.current.innerHTML = '';
      // Clone and append the canvas
      const displayCanvas = canvas.cloneNode(true) as HTMLCanvasElement;
      const ctx = displayCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(canvas, 0, 0);
      }
      displayCanvas.className = 'preview-canvas';
      previewRef.current.appendChild(displayCanvas);
    }
  }, [canvas]);

  const handleImageLoad = useCallback((image: HTMLImageElement, data: ImageData) => {
    setSourceImage(image);
    setImageData(data);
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

  const handleDownload = useCallback(() => {
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'text-art.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, [canvas]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Text Art Generator</h1>
        <p>Transform images into text-based art</p>
      </header>

      <main className="main-container">
        <section className="controls-panel">
          {/* Image Upload */}
          <ImageUploader
            onImageLoad={handleImageLoad}
            currentImage={sourceImage}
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
              Download PNG
            </button>
          </div>

          <p className="info-text">
            The text is colored by sampling the pixel color at each character position from the source image.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
