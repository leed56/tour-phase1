import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../expo-client/dist');
const oldAssetsDir = path.join(distDir, 'assets', 'node_modules');
const newAssetsDir = path.join(distDir, 'assets', 'vendor');

if (fs.existsSync(oldAssetsDir)) {
  fs.rmSync(newAssetsDir, { recursive: true, force: true });
  fs.renameSync(oldAssetsDir, newAssetsDir);
  console.log('Renamed expo-client/dist/assets/node_modules -> assets/vendor');
} else if (fs.existsSync(newAssetsDir)) {
  console.log('assets/vendor already exists');
} else {
  console.log('No assets/node_modules directory found — nothing to rename');
}

const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');
const indexHtmlPath = path.join(distDir, 'index.html');
let indexHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : '';
let indexHtmlChanged = false;

if (fs.existsSync(jsDir)) {
  for (const file of fs.readdirSync(jsDir)) {
    if (!file.endsWith('.js')) continue;
    const filePath = path.join(jsDir, file);
    const before = fs.readFileSync(filePath, 'utf8');
    const after = before.replaceAll('assets/node_modules/', 'assets/vendor/');
    if (after !== before) {
      const shortHash = crypto.createHash('md5').update(after).digest('hex').slice(0, 8);
      const newFile = file.replace(/\.js$/, `-${shortHash}.js`);
      const newFilePath = path.join(jsDir, newFile);
      fs.writeFileSync(newFilePath, after, 'utf8');
      fs.unlinkSync(filePath);
      if (indexHtml.includes(file)) {
        indexHtml = indexHtml.replaceAll(file, newFile);
        indexHtmlChanged = true;
      }
      console.log(`Rewrote asset paths and cache-busted bundle: ${file} -> ${newFile}`);
    }
  }
}

if (indexHtmlChanged) {
  fs.writeFileSync(indexHtmlPath, indexHtml, 'utf8');
  console.log('Updated index.html with cache-busted bundle filename');
}
