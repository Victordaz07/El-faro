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
  void App.addListener('backButton', () => { if (!onBack() && askExit()) void App.exitApp(); });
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
