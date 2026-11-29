import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'fr.melvin.metrorunidf',
  appName: 'MetroRun IDF',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
};

export default config;
