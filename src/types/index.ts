export interface AppSettings {
  fontFamily: string;
  fontSize: number;
  backgroundColor: string;
  brightness: number;
  contrast: number;
  repeatText: boolean;
}

export interface AppState {
  sourceImage: HTMLImageElement | null;
  imageData: ImageData | null;
  text: string;
  settings: AppSettings;
  warnings: string[];
}

export interface RenderResult {
  canvas: HTMLCanvasElement | null;
  isRendering: boolean;
  error: string | null;
}

export const DEFAULT_SETTINGS: AppSettings = {
  fontFamily: 'monospace',
  fontSize: 10,
  backgroundColor: '#000000',
  brightness: 100,
  contrast: 100,
  repeatText: false,
};

export const IMAGE_CONSTRAINTS = {
  MIN_SIZE: 200,
  MAX_SIZE: 2000,
};
