/**
 * TextInput Component
 *
 * Handles text input for the art generator with character requirement calculation,
 * dynamic inline warnings, repeat text option, and font size reset on clear.
 */

import { useRef, useEffect, useCallback, useMemo, type ChangeEvent } from 'react';
import { calculateMinChars } from '../utils/imageUtils';
import './TextInput.css';

interface TextInputProps {
  text: string;
  onTextChange: (text: string) => void;
  repeatText: boolean;
  onRepeatTextChange: (repeat: boolean) => void;
  imageWidth: number | null;
  imageHeight: number | null;
  fontSize: number;
  onFontSizeReset: () => void;
}

export function TextInput({
  text,
  onTextChange,
  repeatText,
  onRepeatTextChange,
  imageWidth,
  imageHeight,
  fontSize,
  onFontSizeReset,
}: TextInputProps) {
  const previousTextLengthRef = useRef(text.length);

  // Calculate minimum characters needed based on image dimensions
  const minCharsRequired = useMemo(() => {
    if (!imageWidth || !imageHeight) return 0;
    return calculateMinChars(imageWidth, imageHeight, fontSize);
  }, [imageWidth, imageHeight, fontSize]);

  // Check if we have insufficient characters
  const charCount = text.length;
  const isInsufficient = !repeatText && imageWidth && imageHeight && charCount < minCharsRequired;
  const charsNeeded = Math.max(0, minCharsRequired - charCount);

  // Reset font size to default when text is cleared
  useEffect(() => {
    if (previousTextLengthRef.current > 0 && text.length === 0) {
      // Text was cleared, reset font size
      onFontSizeReset();
    }
    previousTextLengthRef.current = text.length;
  }, [text.length, onFontSizeReset]);

  const handleTextChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    onTextChange(e.target.value);
  }, [onTextChange]);

  const handleRepeatChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    onRepeatTextChange(e.target.checked);
  }, [onRepeatTextChange]);

  const handleClear = useCallback(() => {
    onTextChange('');
  }, [onTextChange]);

  // Calculate percentage filled
  const fillPercentage = minCharsRequired > 0
    ? Math.min(100, Math.round((charCount / minCharsRequired) * 100))
    : 0;

  return (
    <div className="text-input">
      <div className="text-input-header">
        <label className="text-input-label">Text Content</label>
        {text.length > 0 && (
          <button
            type="button"
            className="text-input-clear"
            onClick={handleClear}
            aria-label="Clear text"
          >
            Clear
          </button>
        )}
      </div>

      <textarea
        value={text}
        onChange={handleTextChange}
        placeholder="Enter your text here... (e.g., song lyrics, poem, story)"
        className="text-input-textarea"
        rows={6}
      />

      <div className="text-input-info">
        <div className="text-input-stats">
          <span className="text-input-count">
            {charCount.toLocaleString()} characters
          </span>
          {imageWidth && imageHeight && (
            <span className="text-input-requirement">
              {repeatText ? (
                <span className="text-input-repeat-badge">Repeating enabled</span>
              ) : (
                <>
                  / {minCharsRequired.toLocaleString()} needed
                </>
              )}
            </span>
          )}
        </div>

        {/* Progress bar */}
        {imageWidth && imageHeight && !repeatText && (
          <div className="text-input-progress">
            <div
              className={`text-input-progress-bar ${fillPercentage >= 100 ? 'complete' : ''}`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        )}
      </div>

      {/* Dynamic inline warning */}
      {isInsufficient && (
        <div className="text-input-warning">
          <svg
            className="text-input-warning-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>
            Need {charsNeeded.toLocaleString()} more character{charsNeeded !== 1 ? 's' : ''} to fill the image.
            Enable "Repeat text" or add more content.
          </span>
        </div>
      )}

      {/* Repeat text checkbox */}
      <div className="text-input-repeat">
        <label className="text-input-repeat-label">
          <input
            type="checkbox"
            checked={repeatText}
            onChange={handleRepeatChange}
            className="text-input-repeat-checkbox"
          />
          <span className="text-input-repeat-text">Repeat text to fill image</span>
        </label>
        <span className="text-input-repeat-hint">
          Loops your text to cover the entire image area
        </span>
      </div>
    </div>
  );
}

export default TextInput;
