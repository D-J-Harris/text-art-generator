import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');

// Read SVG and convert to PNG
const svgBuffer = readFileSync(join(publicDir, 'og-image.svg'));

await sharp(svgBuffer)
  .resize(1200, 630)
  .png()
  .toFile(join(publicDir, 'og-image.png'));

console.log('Generated og-image.png');

// Also generate apple-touch-icon PNG from icon.svg
const iconSvg = readFileSync(join(publicDir, 'icons', 'icon.svg'));

await sharp(iconSvg)
  .resize(180, 180)
  .png()
  .toFile(join(publicDir, 'icons', 'apple-touch-icon.png'));

console.log('Generated apple-touch-icon.png');
