import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mootube.app',
  appName: 'MooTube',
  webDir: 'dist',
  backgroundColor: '#0b0a14',
  android: {
    backgroundColor: '#0b0a14',
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: '#0b0a14',
    contentInset: 'never',
    limitsNavigationsToAppBoundDomains: false,
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
    },
  },
};

export default config;
