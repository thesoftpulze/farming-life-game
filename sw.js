// Offline play. tools/build-web.mjs fills in the two marked values and writes this file to dist/sw.js.
// All files of one version are stored together, so old and new files are never mixed.
const PREFIX = 'farming-life:', NAME = PREFIX + '9ded34ab88e9', FILES = ["icons/icon-192.png","icons/icon-512.png","icons/icon.svg","index.html","manifest.webmanifest","v-9ded34ab88e9/src/ads.js","v-9ded34ab88e9/src/art/animals.js","v-9ded34ab88e9/src/art/buildings.js","v-9ded34ab88e9/src/art/characters.js","v-9ded34ab88e9/src/art/crops.js","v-9ded34ab88e9/src/art/extra.js","v-9ded34ab88e9/src/art/index.js","v-9ded34ab88e9/src/art/items.js","v-9ded34ab88e9/src/art/nature.js","v-9ded34ab88e9/src/art/sample.js","v-9ded34ab88e9/src/art/village.js","v-9ded34ab88e9/src/audio/audio.js","v-9ded34ab88e9/src/engine/input.js","v-9ded34ab88e9/src/engine/math.js","v-9ded34ab88e9/src/engine/mesh.js","v-9ded34ab88e9/src/engine/renderer.js","v-9ded34ab88e9/src/engine/rig.js","v-9ded34ab88e9/src/game/backup.js","v-9ded34ab88e9/src/game/book.js","v-9ded34ab88e9/src/game/dadi.js","v-9ded34ab88e9/src/game/data.js","v-9ded34ab88e9/src/game/farmcode.js","v-9ded34ab88e9/src/game/festivals.js","v-9ded34ab88e9/src/game/fishing.js","v-9ded34ab88e9/src/game/game.js","v-9ded34ab88e9/src/game/life.js","v-9ded34ab88e9/src/game/seasons.js","v-9ded34ab88e9/src/game/tasks.js","v-9ded34ab88e9/src/game/village.js","v-9ded34ab88e9/src/i18n.js","v-9ded34ab88e9/src/lang/bn.js","v-9ded34ab88e9/src/lang/es.js","v-9ded34ab88e9/src/lang/life.js","v-9ded34ab88e9/src/main.js","v-9ded34ab88e9/src/offline.js","v-9ded34ab88e9/src/ui/backup.js","v-9ded34ab88e9/src/ui/daily.js","v-9ded34ab88e9/src/ui/panels.js","v-9ded34ab88e9/src/ui/ui.js","v-9ded34ab88e9/style.css"];

self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== NAME).map(k => caches.delete(k)))))); // only our own: other sites of the same owner share this origin
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const page = q.mode === 'navigate';
  if (page && !/\/(index\.html)?$/.test(u.pathname)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(page ? 'index.html' : q, { ignoreSearch: true })).then(r => r || fetch(q)));
});
