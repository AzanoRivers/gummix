import { defineConfig } from 'wxt';
import tailwind from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    permissions: ['storage'],
    web_accessible_resources: [
      {
        resources: ['fonts/*.ttf'],
        matches: [
          '*://play.pixels.xyz/*',
          'https://www.azanorivers.com/*',
          'http://www.azanorivers.com/*'
        ]
      }
    ]
  },
  vite: () => ({
    plugins: [...tailwind()],
    resolve: {
      alias: {
        '@': '/src',
        '~': '/src'
      }
    }
  }),
  srcDir: 'src',
  webExt: {
    disabled: true
  }
});
