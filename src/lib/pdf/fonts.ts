import fs from 'fs';
import path from 'path';
import { Font } from '@react-pdf/renderer';

let registered = false;
let cachedLogoDataUri: string | null = null;

export function registerPdfFonts() {
  if (registered) return;
  const fontsDir = path.join(process.cwd(), 'public', 'fonts');
  Font.register({
    family: 'NotoSans',
    fonts: [
      { src: path.join(fontsDir, 'NotoSans-Regular.ttf'), fontWeight: 'normal' },
      { src: path.join(fontsDir, 'NotoSans-Bold.ttf'), fontWeight: 'bold' },
    ],
  });
  registered = true;
}

export function getBrandingLogoDataPath(): string {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  const logoPath = path.join(process.cwd(), 'public', 'branding', 'unbroken-technologies.png');
  const buf = fs.readFileSync(logoPath);
  cachedLogoDataUri = `data:image/png;base64,${buf.toString('base64')}`;
  return cachedLogoDataUri;
}
