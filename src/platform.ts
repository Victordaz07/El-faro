// La app de Android hecha con Capacitor (mismo código que la web). Aquí va lo que solo existe dentro del APK:
// el botón «atrás» del sistema, compartir el archivo del progreso y salir de la app. En la web nada de esto corre.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

/** true dentro del APK de Capacitor. */
export const isApp = Capacitor.isNativePlatform();
/** Versión del APK (la pone Android: versionName), o '' en la web. */
export let appVersion = '';
if (isApp) App.getInfo().then(i => { appVersion = `${i.version} (${i.build})`; }).catch(() => { /* sin datos */ });

/** El botón «atrás» del sistema llama a `onBack`; si devuelve false (nada que cerrar) se pregunta antes de salir. */
export function onAndroidBack(onBack: () => boolean, askExit: () => boolean) {
  if (!isApp) return;
  // Un solo manejador para todos los caminos (plugin, evento del documento y el puente nativo de MainActivity);
  // si llegan dos avisos seguidos por el mismo toque, el segundo se ignora.
  let last = 0;
  const handle = () => {
    const n = Date.now(); if (n - last < 250) return; last = n;
    try { if (!onBack() && askExit()) void App.exitApp(); } catch { /* sin crash: atrás no debe romper la app */ }
  };
  (window as unknown as { __faroBack?: () => void }).__faroBack = handle;
  try { void App.addListener('backButton', handle).catch(() => { /* el puente nativo lo cubre */ }); } catch { /* idem */ }
  document.addEventListener('backbutton', handle);
}

/** Comparte el archivo del progreso con el menú de Android (WhatsApp, Drive, correo…). */
export async function shareSave(name: string, txt: string): Promise<boolean> {
  try {
    const f = await Filesystem.writeFile({ path: name, data: txt, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'Faro en la Tormenta', text: name, files: [f.uri], dialogTitle: name });
    return true;
  } catch {
    try { await Share.share({ title: name, text: txt }); return true; } catch { return false; }
  }
}

/** El APK avisa cuando la app pasa a segundo plano (a = false) o vuelve (a = true). */
export function onAppActive(cb: (active: boolean) => void) {
  if (!isApp) return;
  try { App.addListener('appStateChange', st => cb(st.isActive)); } catch { /* sin aviso */ }
}
