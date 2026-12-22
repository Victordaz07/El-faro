import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
// Build SSR del motor de dibujo con el arte emitido como archivos (se cargan con node-canvas).
export default defineConfig({
  root: here,
  base: './',
  logLevel: 'warn',
  define: { __ALBA_URL__: '""', __BUILD__: '"captura"' },
  build: { ssr: here + 'entry.ts', ssrEmitAssets: true, outDir: here + '.build', emptyOutDir: true, assetsInlineLimit: 0, target: 'node20' },
});
