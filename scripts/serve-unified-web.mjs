import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../expo-client/dist');
const adminDir = path.join(distDir, 'admin');
const port = Number(process.env.PORT || 3005);

const app = express();

// Serve Admin CMS static assets and SPA fallback under /admin
app.use('/admin', express.static(adminDir));
app.get(['/admin', '/admin/*'], (_req, res) => {
  res.sendFile(path.join(adminDir, 'index.html'));
});

// Serve Expo Web static assets and SPA fallback for all public routes
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Unified Web + Admin preview running at:`);
  console.log(`  Public Web (Expo): http://127.0.0.1:${port}/`);
  console.log(`  Admin CMS (Vite):  http://127.0.0.1:${port}/admin`);
});
