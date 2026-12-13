// Offline play and updates. Only the built game has <meta name="offline"> (see tools/build-web.mjs).
const url = () => { const m = document.querySelector('meta[name=offline]'); return m && 'serviceWorker' in navigator && !window.Capacitor ? m.content : ''; };

/** A newer version that finished downloading last time is switched on now, before the game starts. True = the page is reloading. */
export async function switchToNew() {
  if (!url()) return false;
  const sw = navigator.serviceWorker;
  try {
    // The switch deletes the old files, so a page that still runs them must always reload, also when the
    // switch comes late (slow phone) or from another tab. The farm is saved on the way out (pagehide).
    let changed = false, tell;
    if (sw.controller) sw.addEventListener('controllerchange', () => { if (changed) return; changed = true; tell && tell(); location.reload(); });
    const reg = await sw.getRegistration();
    if (!reg || !reg.waiting) return changed;
    if (!changed) { const wait = new Promise(res => { tell = res; setTimeout(res, 4000); }); reg.waiting.postMessage('update'); await wait; }
    return changed;
  } catch { return false; }
}
/** Stores the game for offline play and looks for a newer version, after the game has started. */
export function keepOffline(tries = 3) {
  if (url()) navigator.serviceWorker.register(url(), { updateViaCache: 'none' })
    .catch(() => { if (tries > 1) setTimeout(() => keepOffline(tries - 1), 20e3); }); // no connection just now
}

// Links for friends must open on their device, so a game on this PC or the home Wi-Fi gives the public address.
export const SITE = 'https://thesoftpulze.github.io/farming-life-game/';
export function friendLink(code, loc = location) {
  const here = loc.protocol === 'https:' && loc.hostname !== 'localhost' ? loc.origin + loc.pathname.replace(/index\.html$/, '') : SITE;
  return here + '?visit=' + code;
}
