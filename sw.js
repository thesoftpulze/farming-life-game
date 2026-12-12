// Offline play. tools/build-web.mjs fills in the two marked values and writes this file to dist/sw.js.
// All files of one version are stored together, so old and new files are never mixed.
const PREFIX = 'farming-life:', NAME = PREFIX + '8e17a8cc8a1f', FILES = ["icons/icon-192.png","icons/icon-512.png","icons/icon.svg","index.html","manifest.webmanifest","privacy.html","v-8e17a8cc8a1f/src/ads.js","v-8e17a8cc8a1f/src/art/animals.js","v-8e17a8cc8a1f/src/art/buildings.js","v-8e17a8cc8a1f/src/art/characters.js","v-8e17a8cc8a1f/src/art/crops.js","v-8e17a8cc8a1f/src/art/extra.js","v-8e17a8cc8a1f/src/art/index.js","v-8e17a8cc8a1f/src/art/items.js","v-8e17a8cc8a1f/src/art/nature.js","v-8e17a8cc8a1f/src/art/sample.js","v-8e17a8cc8a1f/src/art/village.js","v-8e17a8cc8a1f/src/audio/audio.js","v-8e17a8cc8a1f/src/cloud/config.js","v-8e17a8cc8a1f/src/cloud/firebase.js","v-8e17a8cc8a1f/src/cloud/sync.js","v-8e17a8cc8a1f/src/engine/input.js","v-8e17a8cc8a1f/src/engine/math.js","v-8e17a8cc8a1f/src/engine/mesh.js","v-8e17a8cc8a1f/src/engine/renderer.js","v-8e17a8cc8a1f/src/engine/rig.js","v-8e17a8cc8a1f/src/game/backup.js","v-8e17a8cc8a1f/src/game/book.js","v-8e17a8cc8a1f/src/game/dadi.js","v-8e17a8cc8a1f/src/game/data.js","v-8e17a8cc8a1f/src/game/farmcode.js","v-8e17a8cc8a1f/src/game/festivals.js","v-8e17a8cc8a1f/src/game/fishing.js","v-8e17a8cc8a1f/src/game/game.js","v-8e17a8cc8a1f/src/game/life.js","v-8e17a8cc8a1f/src/game/seasons.js","v-8e17a8cc8a1f/src/game/tasks.js","v-8e17a8cc8a1f/src/game/village.js","v-8e17a8cc8a1f/src/i18n.js","v-8e17a8cc8a1f/src/lang/bn.js","v-8e17a8cc8a1f/src/lang/es.js","v-8e17a8cc8a1f/src/lang/life.js","v-8e17a8cc8a1f/src/main.js","v-8e17a8cc8a1f/src/offline.js","v-8e17a8cc8a1f/src/ui/account.js","v-8e17a8cc8a1f/src/ui/backup.js","v-8e17a8cc8a1f/src/ui/daily.js","v-8e17a8cc8a1f/src/ui/panels.js","v-8e17a8cc8a1f/src/ui/ui.js","v-8e17a8cc8a1f/style.css"];

self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== NAME).map(k => caches.delete(k)))))); // only our own: other sites of the same owner share this origin
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const page = q.mode === 'navigate';
  if (page && !/\/(index\.html)?$/.test(u.pathname)) return; // privacy.html comes from the network
  e.respondWith(caches.open(NAME).then(c => c.match(page ? 'index.html' : q, { ignoreSearch: true })).then(r => r || fetch(q)));
});
