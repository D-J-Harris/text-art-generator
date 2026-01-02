/**
 * SettingsPanel Component
 *
 * Provides controls for font family, font size, background color,
 * brightness, and contrast. Features auto font-size decrease logic
 * and collapsible behavior on mobile.
 */

import { useState, useCallback, useEffect, type ChangeEvent } from 'react';
import { calculateMinChars } from '../utils/imageUtils';
import type { AppSettings } from '../types';
import './SettingsPanel.css';

interface SettingsPanelProps {
  settings: AppSettings;
  onSettingsChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  imageWidth: number | null;
  imageHeight: number | null;
  textLength: number;
}

const FONT_OPTIONS = [
  { value: 'monospace', label: 'System Monospace' },
  { value: "'Courier New', monospace", label: 'Courier New' },
  { value: "'Monaco', monospace", label: 'Monaco' },
  { value: "'Consolas', monospace", label: 'Consolas' },
  { value: "'SF Mono', monospace", label: 'SF Mono' },
  { value: "'Menlo', monospace", label: 'Menlo' },
];

const BACKGROUND_PRESETS = [
  { value: '#000000', label: 'Black' },
  { value: '#ffffff', label: 'White' },
  { value: '#1a1a1a', label: 'Dark Gray' },
  { value: '#f5f5f5', label: 'Light Gray' },
  { value: 'transparent', label: 'Transparent' },
];

const MIN_FONT_SIZE = 4;
const MAX_FONT_SIZE = 24;

export function SettingsPanel({
  settings,
  onSettingsChange,
  imageWidth,
  imageHeight,
  textLength,
}: SettingsPanelProps) {
  // Initialize collapsed state based on current viewport
  const [isCollapsed, setIsCollapsed] = useState(() => window.innerWidth < 768);
  const [customColor, setCustomColor] = useState(
    BACKGROUND_PRESETS.some(p => p.value === settings.backgroundColor)
      ? '#333333'
      : settings.backgroundColor
  );

  // Update collapsed state on viewport resize (only for mobile threshold crossing)
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      // Auto-collapse when crossing to mobile, but don't auto-expand on desktop
      if (isMobile) {
        setIsCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-decrease font size when hitting character limit
  useEffect(() => {
    if (!imageWidth || !imageHeight || settings.repeatText || textLength === 0) return;

    const minChars = calculateMinChars(imageWidth, imageHeight, settings.fontSize);

    // If text is insufficient at current font size, try to find a smaller font that works
    if (textLength < minChars && settings.fontSize > MIN_FONT_SIZE) {
      // Calculate what font size would make the text fit
      // This is an approximation - smaller font = more characters fit
      for (let testSize = settings.fontSize - 1; testSize >= MIN_FONT_SIZE; testSize--) {
        const charsAtSize = calculateMinChars(imageWidth, imageHeight, testSize);
        if (textLength >= charsAtSize) {
          onSettingsChange('fontSize', testSize);
          break;
        }
      }
    }
  }, [imageWidth, imageHeight, textLength, settings.fontSize, settings.repeatText, onSettingsChange]);

  const handleFontFamilyChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange('fontFamily', e.target.value);
  }, [onSettingsChange]);

  const handleFontSizeChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const newSize = Number(e.target.value);
    // Enforce minimum font size
    onSettingsChange('fontSize', Math.max(MIN_FONT_SIZE, newSize));
  }, [onSettingsChange]);

  const handleBackgroundPreset = useCallback((value: string) => {
    onSettingsChange('backgroundColor', value);
  }, [onSettingsChange]);

  const handleCustomColorChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCustomColor(color);
    onSettingsChange('backgroundColor', color);
  }, [onSettingsChange]);

  const handleBrightnessChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    onSettingsChange('brightness', Number(e.target.value));
  }, [onSettingsChange]);

  const handleContrastChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    onSettingsChange('contrast', Number(e.target.value));
  }, [onSettingsChange]);

  const handleResetBrightnessContrast = useCallback(() => {
    onSettingsChange('brightness', 100);
    onSettingsChange('contrast', 100);
  }, [onSettingsChange]);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed(prev => !prev);
  }, []);

  return (
    <div className={`settings-panel ${isCollapsed ? 'collapsed' : ''}`}>
      <button
        type="button"
        className="settings-panel-header"
        onClick={toggleCollapse}
        aria-expanded={!isCollapsed}
      >
        <span className="settings-panel-title">
          <svg
            className="settings-panel-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          Settings
        </span>
        <svg
          className={`settings-panel-chevron ${isCollapsed ? 'collapsed' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div className="settings-panel-content">
        {/* Font Family */}
        <div className="settings-group">
          <label className="settings-label">Font Family</label>
          <select
            value={settings.fontFamily}
            onChange={handleFontFamilyChange}
            className="settings-select"
          >
            {FONT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Font Size */}
        <div className="settings-group">
          <div className="settings-label-row">
            <label className="settings-label">Font Size</label>
            <span className="settings-value">{settings.fontSize}px</span>
          </div>
          <input
            type="range"
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            value={settings.fontSize}
            onChange={handleFontSizeChange}
            className="settings-slider"
          />
          <div className="settings-slider-labels">
            <span>{MIN_FONT_SIZE}px</span>
            <span>{MAX_FONT_SIZE}px</span>
          </div>
          {settings.fontSize === MIN_FONT_SIZE && (
            <div className="settings-hint warning">
              Minimum font size reached
            </div>
          )}
        </div>

        {/* Background Color */}
        <div className="settings-group">
          <label className="settings-label">Background Color</label>
          <div className="settings-color-presets">
            {BACKGROUND_PRESETS.map(preset => (
              <button
                key={preset.value}
                type="button"
                className={`settings-color-preset ${settings.backgroundColor === preset.value ? 'selected' : ''}`}
                onClick={() => handleBackgroundPreset(preset.value)}
                title={preset.label}
                style={{
                  backgroundColor: preset.value === 'transparent' ? undefined : preset.value,
                }}
              >
                {preset.value === 'transparent' && (
                  <span className="transparent-pattern" />
                )}
                {settings.backgroundColor === preset.value && (
                  <svg className="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          <div className="settings-custom-color">
            <label className="settings-custom-label">
              <span>Custom:</span>
              <input
                type="color"
                value={customColor}
                onChange={handleCustomColorChange}
                className="settings-color-picker"
              />
              <span className="settings-color-value">{customColor}</span>
            </label>
          </div>
        </div>

        {/* Brightness & Contrast */}
        <div className="settings-group">
          <div className="settings-label-row">
            <label className="settings-label">Brightness</label>
            <span className="settings-value">{settings.brightness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            value={settings.brightness}
            onChange={handleBrightnessChange}
            className="settings-slider"
          />
        </div>

        <div className="settings-group">
          <div className="settings-label-row">
            <label className="settings-label">Contrast</label>
            <span className="settings-value">{settings.contrast}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            value={settings.contrast}
            onChange={handleContrastChange}
            className="settings-slider"
          />
        </div>

        {(settings.brightness !== 100 || settings.contrast !== 100) && (
          <button
            type="button"
            className="settings-reset-btn"
            onClick={handleResetBrightnessContrast}
          >
            Reset Brightness & Contrast
          </button>
        )}
      </div>
    </div>
  );
}

export default SettingsPanel;
