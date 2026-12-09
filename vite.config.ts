import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Schreibt beim Build einen Service Worker, der alle erzeugten Dateien vorab lädt.
 * Danach läuft die App komplett ohne Internet. Die Versionsnummer ändert sich mit jedem Build,
 * so dass alte Caches automatisch ersetzt werden.
 */
function offlineServiceWorker(): Plugin {
  return {
    name: 'offline-service-worker',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = new Set<string>(['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']);
      for (const name of Object.keys(bundle)) files.add(name);
      const version = Date.now().toString(36);
      const source = `// automatisch erzeugt
const CACHE = 'familienspielwelt-${version}';
const FILES = ${JSON.stringify([...files])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // ignoreVary: Module-Skripte senden einen Origin-Header, den der Vorab-Abruf nicht hatte.
  const opts = { ignoreSearch: true, ignoreVary: true };
  e.respondWith(
    caches.match(req, opts).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./', opts) : Response.error()));
    }),
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offlineServiceWorker()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
