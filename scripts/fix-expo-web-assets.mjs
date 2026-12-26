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
if (fs.existsSync(jsDir)) {
  for (const file of fs.readdirSync(jsDir)) {
    if (!file.endsWith('.js')) continue;
    const filePath = path.join(jsDir, file);
    const before = fs.readFileSync(filePath, 'utf8');
    const after = before.replaceAll('assets/node_modules/', 'assets/vendor/');
    if (after !== before) {
      fs.writeFileSync(filePath, after, 'utf8');
      console.log(`Rewrote asset paths in ${file}`);
    }
  }
}
