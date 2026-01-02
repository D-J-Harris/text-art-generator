/**
 * ImageUploader Component
 *
 * Handles image upload via drag-drop or file picker, validates image type and size,
 * shows dismissible warning modals for resize operations, and displays a preview thumbnail.
 */

import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { loadImageFromFile, isValidImageType, validateImageDimensions, resizeImage } from '../utils/imageUtils';
import { getImageDataFromImage } from '../utils/canvasUtils';
import { IMAGE_CONSTRAINTS } from '../types';
import './ImageUploader.css';

interface ImageUploaderProps {
  onImageLoad: (image: HTMLImageElement, imageData: ImageData) => void;
  currentImage: HTMLImageElement | null;
}

interface WarningModal {
  isOpen: boolean;
  message: string;
  type: 'small' | 'large' | null;
}

export function ImageUploader({ onImageLoad, currentImage }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warningModal, setWarningModal] = useState<WarningModal>({
    isOpen: false,
    message: '',
    type: null,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingImageRef = useRef<HTMLImageElement | null>(null);

  // Define finalizeImage first since it's used by processImage
  const finalizeImage = useCallback((img: HTMLImageElement) => {
    try {
      // Resize if needed
      const { needsResize } = validateImageDimensions(
        img.naturalWidth,
        img.naturalHeight
      );

      let imageData: ImageData;

      if (needsResize) {
        const resizedCanvas = resizeImage(img);
        const ctx = resizedCanvas.getContext('2d');
        if (!ctx) throw new Error('Failed to get canvas context');
        imageData = ctx.getImageData(0, 0, resizedCanvas.width, resizedCanvas.height);

        // Create a new image element from the resized canvas
        const resizedImg = new Image();
        resizedImg.src = resizedCanvas.toDataURL();
        resizedImg.onload = () => {
          onImageLoad(resizedImg, imageData);
        };
        // Fallback in case onload doesn't fire (data URL should be immediate)
        onImageLoad(img, imageData);
      } else {
        imageData = getImageDataFromImage(img);
        onImageLoad(img, imageData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setIsLoading(false);
    }
  }, [onImageLoad]);

  const processImage = useCallback(async (file: File) => {
    setError(null);
    setIsLoading(true);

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

      // Validate dimensions
      const { warnings, needsResize } = validateImageDimensions(
        img.naturalWidth,
        img.naturalHeight
      );

      if (needsResize && warnings.length > 0) {
        // Store the image and show warning modal
        pendingImageRef.current = img;
        const isSmall = img.naturalWidth < IMAGE_CONSTRAINTS.MIN_SIZE ||
                        img.naturalHeight < IMAGE_CONSTRAINTS.MIN_SIZE;
        setWarningModal({
          isOpen: true,
          message: warnings[0],
          type: isSmall ? 'small' : 'large',
        });
        setIsLoading(false);
        return;
      }

      // No resize needed, process directly
      finalizeImage(img);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image');
      setIsLoading(false);
    }
  }, [finalizeImage]);

  const handleWarningConfirm = useCallback(() => {
    setWarningModal({ isOpen: false, message: '', type: null });
    if (pendingImageRef.current) {
      setIsLoading(true);
      finalizeImage(pendingImageRef.current);
      pendingImageRef.current = null;
    }
  }, [finalizeImage]);

  const handleWarningDismiss = useCallback(() => {
    setWarningModal({ isOpen: false, message: '', type: null });
    pendingImageRef.current = null;
  }, []);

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

      {error && (
        <div className="image-uploader-error">
          {error}
        </div>
      )}

      {/* Warning Modal */}
      {warningModal.isOpen && (
        <div className="modal-overlay" onClick={handleWarningDismiss}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">
              {warningModal.type === 'small' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              )}
            </div>
            <h3 className="modal-title">
              {warningModal.type === 'small' ? 'Image Too Small' : 'Image Too Large'}
            </h3>
            <p className="modal-message">{warningModal.message}</p>
            <div className="modal-actions">
              <button className="modal-btn modal-btn-secondary" onClick={handleWarningDismiss}>
                Cancel
              </button>
              <button className="modal-btn modal-btn-primary" onClick={handleWarningConfirm}>
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
