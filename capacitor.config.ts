import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.victordiaz.farotormenta',
  appName: 'Faro en la Tormenta',
  webDir: 'dist-android',
  backgroundColor: '#07101c',
  plugins: {
    // Cuenta de Google: el plugin solo devuelve la credencial; el juego enlaza la cuenta por REST (src/cloud.ts)
    FirebaseAuthentication: { skipNativeAuth: true, providers: ['google.com'] },
  },
};

export default config;
