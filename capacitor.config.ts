import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.imageclipboard.app',
  appName: 'Image Clipboard',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
