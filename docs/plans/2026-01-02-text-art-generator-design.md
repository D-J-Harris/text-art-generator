# Text Art Generator - Design & Implementation Plan

## Overview

A React PWA that generates text-based art from images. Users upload an image (e.g., album artwork), enter text (e.g., lyrics), and the app renders text colored by the underlying pixels to recreate the image.

## Core Specifications

- **Rendering:** Pixel-mapped text in tight monospace grid
- **Stack:** React + Vite, hosted on Vercel
- **Platform:** PWA, mobile-first, iOS "save to photos" support

### Image Constraints
- Minimum: 200x200px (warn & scale up)
- Maximum: 2000x2000px (warn & scale down)
- Warnings shown as dismissible modals on upload

### Text Handling
- Minimum characters scales with image dimensions
- Dynamic warning appears/disappears as user types
- Auto font-size reduction when hitting limit (minimum enforced)
- Optional "repeat text" checkbox for looping
- Font size resets to default when text cleared

### Settings (real-time preview)
- Font family (monospace options)
- Font size (slider, auto-adjusts)
- Background color (black/white/transparent/custom)
- Brightness & contrast adjustments

---

## Epics & Tasks

### Epic 1: Project Setup
- [ ] Initialize Vite + React project
- [ ] Configure ESLint, Prettier
- [ ] Set up project folder structure
- [ ] Add PWA manifest and service worker
- [ ] Configure for Vercel deployment

### Epic 2: Core Rendering Engine
- [ ] Create `useTextArtRenderer` hook
- [ ] Implement pixel sampling from source image
- [ ] Implement character-by-character rendering with color mapping
- [ ] Add brightness/contrast adjustment utilities
- [ ] Add debounced preview updates for performance
- [ ] Test with various image sizes

### Epic 3: Image Upload Component
- [ ] Build `ImageUploader` with drag-drop and file picker
- [ ] Add image validation (type, size)
- [ ] Implement resize logic (scale up/down to limits)
- [ ] Show dismissible warning modals for resizing
- [ ] Display image preview thumbnail

### Epic 4: Text Input Component
- [ ] Build `TextInput` textarea component
- [ ] Calculate minimum character requirement from image dimensions
- [ ] Add dynamic inline warning for insufficient text
- [ ] Implement "repeat text" checkbox option
- [ ] Reset font size to default when text cleared

### Epic 5: Settings Panel
- [ ] Build `SettingsPanel` component
- [ ] Add font family selector (monospace fonts)
- [ ] Add font size slider with auto-decrease logic
- [ ] Enforce minimum font size
- [ ] Add background color picker (presets + custom)
- [ ] Add brightness/contrast sliders
- [ ] Make panel collapsible on mobile

### Epic 6: Preview & Export
- [ ] Build `Preview` component with canvas
- [ ] Wire up real-time preview to state changes
- [ ] Add loading spinner for heavy renders
- [ ] Build `DownloadButton` component
- [ ] Implement PNG export via canvas.toBlob()
- [ ] Add iOS share sheet integration (navigator.share)

### Epic 7: UI/UX Polish
- [ ] Implement responsive layout (mobile stack, desktop side-by-side)
- [ ] Style all components (clean, minimal aesthetic)
- [ ] Add placeholder states (no image, no text)
- [ ] Add error toasts for invalid file types
- [ ] Test on iOS Safari, Android Chrome, desktop browsers

### Epic 8: PWA & Deployment
- [ ] Configure service worker for offline caching
- [ ] Add app icons for install prompts
- [ ] Add iOS meta tags for standalone mode
- [ ] Deploy to Vercel
- [ ] Test PWA install flow on mobile

---

## Architecture

```
src/
├── components/
│   ├── ImageUploader.jsx
│   ├── TextInput.jsx
│   ├── SettingsPanel.jsx
│   ├── Preview.jsx
│   └── DownloadButton.jsx
├── hooks/
│   └── useTextArtRenderer.js
├── utils/
│   ├── canvasUtils.js
│   └── imageUtils.js
├── App.jsx
└── main.jsx

public/
├── manifest.json
└── icons/
```

## State (App.jsx)

```javascript
{
  sourceImage: ImageData | null,
  text: string,
  settings: {
    fontFamily: string,
    fontSize: number,
    backgroundColor: string,
    brightness: number,
    contrast: number,
    repeatText: boolean
  },
  warnings: string[]
}
```
