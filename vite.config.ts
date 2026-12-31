import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';

// Sello del build: commit corto + fecha (se ve en Ajustes → versión, para saber qué código corre el teléfono)
const stamp = (() => { try { return execSync('git rev-parse --short HEAD').toString().trim(); } catch { return 'sin-git'; } })() + ' ' + new Date().toISOString().slice(5, 16).replace('T', ' ');

// base './' para que funcione dentro de Capacitor y dentro del artifact.
// Fase 1 (5 dic): la web ya no es un HTML único con todo el arte en base64 (19 MB). Ahora la página
// pesa ~0.8 MB y las imágenes van como archivos aparte en dist/assets (nombre con huella: si una no
// cambia, no hay que volver a subirla). art.ts las baja en fila después de pintar el menú.
// assetsInlineLimit 5400 (22 dic): las imágenes más chicas van dentro del JS para que el artifact no pase de 512 archivos.
// Modo `android` (npm run build:android): lo mismo en dist-android para Capacitor.
// POCOS=1 con el modo tienda: el arte va dentro de unos pocos archivos, para subir la prueba fácil (pesa más al abrir).
export default defineConfig(({ mode }) => { const pocos = mode === 'tienda' && !!process.env.POCOS; return {
  base: './',
  plugins: mode === 'jest' ? [{
    name: 'jest-sdk',
    transformIndexHtml: { order: 'pre' as const, handler: (html: string) => html
      .replace('src="/src/main.ts"', 'src="/src/jestBoot.ts"')
      .replace('</head>', '<script defer src="https://cdn.jest.com/sdk/latest/jestsdk.js"></script>\n</head>') },
  }] : [],
  define: { __JEST__: JSON.stringify(mode === 'jest'), __TIENDA_SIM__: JSON.stringify(mode === 'tienda'), __ALBA_URL__: JSON.stringify(mode === 'android' ? process.env.ALBA_URL || '' : ''), __BUILD__: JSON.stringify(stamp) },
  build: { target: 'es2019', outDir: mode === 'android' ? 'dist-android' : mode === 'jest' ? 'dist-jest' : mode === 'tienda' ? 'dist-tienda' : 'dist', assetsInlineLimit: pocos ? 5_000_000 : 5400, chunkSizeWarningLimit: 1500,
    ...(pocos ? { rollupOptions: { output: { manualChunks: (id: string) => /assets\/.*\.(webp|png|jpg)/.test(id) ? 'arte' + [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 6 : undefined } } } : {}) },
}; });
