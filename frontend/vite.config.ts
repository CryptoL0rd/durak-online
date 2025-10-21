import { defineConfig, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
// Import PluginOption from vite for type compatibility
import type { PluginOption } from 'vite'; 

const config: UserConfig = {
  plugins: [
    react() as PluginOption,
    svgr() as PluginOption,
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 3000,
    host: true,
  },
  build: {
    sourcemap: process.env.NODE_ENV !== 'production',
  },
};

export default defineConfig(config);
