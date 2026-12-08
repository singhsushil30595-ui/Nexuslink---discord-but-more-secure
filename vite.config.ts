import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import { setupWebSocketServer } from './server/wsHandler.ts';
import { handleContactMatchRequest } from './server/contactMatcher.ts';
import { handleApkDownloadRoutes } from './server/apkDownloadHandler.ts';
import { handleSqlApiRequest } from './server/sqlApiHandler.ts';

function pulsegridWsPlugin(): Plugin {
  return {
    name: 'pulsegrid-ws-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (handleApkDownloadRoutes(req, res)) {
          return;
        }
        if (handleContactMatchRequest(req, res)) {
          return;
        }
        if (handleSqlApiRequest(req, res)) {
          return;
        }
        next();
      });

      if (server.httpServer) {
        setupWebSocketServer(server.httpServer);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), pulsegridWsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

