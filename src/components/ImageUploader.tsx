/**
 * ImageUploader Component
 *
 * Handles image upload via drag-drop or file picker, validates image type and size,
 * and displays a preview thumbnail. Resolution scaling is handled by App.tsx.
 */

import { useState, useRef, useCallback, useEffect, type DragEvent, type ChangeEvent } from 'react';
import { loadImageFromFile, isValidImageType } from '../utils/imageUtils';
import './ImageUploader.css';

interface ImageUploaderProps {
  onImageLoad: (image: HTMLImageElement) => void;
  currentImage: HTMLImageElement | null;
  onError?: (message: string) => void;
  onClearImage?: () => void;
}

const SAMPLE_IMAGES = [
  { src: '/images/fuji.jpg', label: 'Mountain' },
  { src: '/images/music.jpg', label: 'Music' },
  { src: '/images/twist.jpg', label: 'Abstract' },
];

export function ImageUploader({ onImageLoad, currentImage, onError, onClearImage }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingInternal, setIsLoadingInternal] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadingTimerRef = useRef<number | null>(null);

  // Only show loading UI after a delay to prevent jitter on fast loads
  useEffect(() => {
    if (isLoadingInternal) {
      loadingTimerRef.current = window.setTimeout(() => {
        setShowLoading(true);
      }, 150);
    } else {
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
      setShowLoading(false);
    }
    return () => {
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
      }
    };
  }, [isLoadingInternal]);

  const isLoading = showLoading;

  const processImage = useCallback(async (file: File) => {
    setError(null);
    setIsLoadingInternal(true);

    try {
      // Validate file type
      if (!isValidImageType(file)) {
        throw new Error('Invalid file type. Please use JPEG, PNG, GIF, or WebP.');
      }

      // Validate file size (max 10MB)
      const maxFileSize = 10 * 1024 * 1024;
      if (file.size > maxFileSize) {
        throw new Error('File too large. Maximum size is 10MB.');
      }

      // Load the image
      const img = await loadImageFromFile(file);
      onImageLoad(img);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load image';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoadingInternal(false);
    }
  }, [onImageLoad, onError]);

  const handleDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processImage(files[0]);
    }
  }, [processImage]);

  const handleFileInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImage(file);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [processImage]);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const loadSampleImage = useCallback(async (src: string) => {
    setError(null);
    setIsLoadingInternal(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load sample image'));
        img.src = src;
      });

      onImageLoad(img);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load sample image';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoadingInternal(false);
    }
  }, [onImageLoad, onError]);

  return (
    <div className="image-uploader">
      <label className="image-uploader-label">Source Image</label>

      <div
        className={`image-uploader-dropzone ${isDragging ? 'dragging' : ''} ${currentImage ? 'has-image' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
        aria-label="Upload image"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileInputChange}
          className="image-uploader-input"
        />

        {isLoading ? (
          <div className="image-uploader-loading">
            <div className="loading-spinner" />
            <span>Loading image...</span>
          </div>
        ) : currentImage ? (
          <div className="image-uploader-preview">
            <img
              src={currentImage.src}
              alt="Source preview"
              className="image-uploader-thumbnail"
            />
            <span className="image-uploader-change">Click or drop to change</span>
            {onClearImage && (
              <button
                type="button"
                className="image-uploader-clear-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearImage();
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Clear
              </button>
            )}
          </div>
        ) : (
          <div className="image-uploader-placeholder">
            <svg
              className="image-uploader-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21,15 16,10 5,21" />
            </svg>
            <span className="image-uploader-text">
              Drag & drop an image here
            </span>
            <span className="image-uploader-subtext">
              or click to browse
            </span>
            <span className="image-uploader-hint">
              JPEG, PNG, GIF, WebP (max 10MB)
            </span>
          </div>
        )}
      </div>

      {/* Sample Images */}
      <div className="sample-images">
        <span className="sample-images-label">Or try a sample:</span>
        <div className="sample-images-grid">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.src}
              type="button"
              className="sample-image-btn"
              onClick={() => loadSampleImage(sample.src)}
              disabled={isLoading}
              aria-label={`Use ${sample.label} sample image`}
            >
              <img src={sample.src} alt={sample.label} className="sample-image-thumb" />
              <span className="sample-image-label">{sample.label}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="image-uploader-error">
          {error}
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
