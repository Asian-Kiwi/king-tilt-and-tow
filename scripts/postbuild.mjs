import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const indexFile = path.join(distDir, 'index.html');

if (fs.existsSync(indexFile)) {
  // Support direct static hosting (e.g. GitHub Pages) for /calculator and SPA fallbacks
  const calculatorDir = path.join(distDir, 'calculator');
  fs.mkdirSync(calculatorDir, { recursive: true });
  fs.copyFileSync(indexFile, path.join(calculatorDir, 'index.html'));
  fs.copyFileSync(indexFile, path.join(distDir, '404.html'));
}
