import { defineConfig } from 'vite';

// base './' para que funcione dentro de Capacitor y dentro del artifact.
// Fase 1 (5 dic): la web ya no es un HTML único con todo el arte en base64 (19 MB). Ahora la página
// pesa ~0.8 MB y las imágenes van como archivos aparte en dist/assets (nombre con huella: si una no
// cambia, no hay que volver a subirla). art.ts las baja en fila después de pintar el menú.
// Modo `android` (npm run build:android): lo mismo en dist-android para Capacitor.
export default defineConfig(({ mode }) => ({
  base: './',
  build: { target: 'es2019', outDir: mode === 'android' ? 'dist-android' : 'dist', assetsInlineLimit: 4096, chunkSizeWarningLimit: 1500 },
}));
