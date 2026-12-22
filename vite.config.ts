import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';

// Sello del build: commit corto + fecha (se ve en Ajustes → versión, para saber qué código corre el teléfono)
const stamp = (() => { try { return execSync('git rev-parse --short HEAD').toString().trim(); } catch { return 'sin-git'; } })() + ' ' + new Date().toISOString().slice(5, 16).replace('T', ' ');

// base './' para que funcione dentro de Capacitor y dentro del artifact.
// Fase 1 (5 dic): la web ya no es un HTML único con todo el arte en base64 (19 MB). Ahora la página
// pesa ~0.8 MB y las imágenes van como archivos aparte en dist/assets (nombre con huella: si una no
// cambia, no hay que volver a subirla). art.ts las baja en fila después de pintar el menú.
// assetsInlineLimit 4400 (22 dic): las 4 imágenes más chicas van dentro del JS para que el artifact no pase de 512 archivos.
// Modo `android` (npm run build:android): lo mismo en dist-android para Capacitor.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __ALBA_URL__: JSON.stringify(mode === 'android' ? process.env.ALBA_URL || '' : ''), __BUILD__: JSON.stringify(stamp) },
  build: { target: 'es2019', outDir: mode === 'android' ? 'dist-android' : 'dist', assetsInlineLimit: 4400, chunkSizeWarningLimit: 1500 },
}));
