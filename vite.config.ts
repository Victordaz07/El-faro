import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// base './' para que funcione dentro de Capacitor.
// Web (por defecto): una sola página con las imágenes incrustadas (data URI), para publicarla como artifact.
// Modo `android` (npm run build:android): archivos separados en dist-android; la app los lee del paquete,
// sin el 33 % extra del base64 y sin parsear un HTML de 11 MB al arrancar.
export default defineConfig(({ mode }) => mode === 'android'
  ? { base: './', build: { target: 'es2019', outDir: 'dist-android', assetsInlineLimit: 4096 } }
  : { base: './', plugins: [viteSingleFile()], build: { target: 'es2019', assetsInlineLimit: 100_000_000 } });
