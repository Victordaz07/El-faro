import { defineConfig } from 'vite';

// Página web del juego (web/ → site/). Usa el motor del juego de verdad (src/) para la portada en vivo
// y el menú animado; el arte del juego entra con nombre con huella en site/assets, y lo propio de la
// página (capturas, videos, recortes) está en web/public.
// npm run build:web · npm run dev:web
export default defineConfig({
  root: 'web',
  base: './',
  publicDir: 'public',
  server: { fs: { allow: ['..'] } },
  build: { target: 'es2019', outDir: '../site', emptyOutDir: true, assetsInlineLimit: 4096, chunkSizeWarningLimit: 2000 },
});
