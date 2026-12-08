import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://kenyadubaipavilion.com',
  output: 'static',
  devToolbar: { enabled: false },
  trailingSlash: 'always',
  vite: {
    server: {
      proxy: {
        '/api': { target: 'http://127.0.0.1:8788', changeOrigin: false },
      },
    },
  },
});
