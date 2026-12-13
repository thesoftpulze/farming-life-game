// A farm as a short text code, so friends can look around each other's farms without any server.
// Only what is visible goes in: farm name, level, what is built. Never coins, gems or anything personal.
import { PLACES, DECOS } from './data.js';
import { HOMES, PETS, CHAPTERS } from './village.js';

// two letters per place, made from its id, so old codes keep working when places are added
export const tag = id => { let h = 7; for (const c of id) h = (h * 3 + c.charCodeAt(0)) % 1296; return h.toString(36).padStart(2, '0'); };
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>&"'`]/g, '').trim().slice(0, 20);

export function farmCode(S) {
  const L = S.life;
  return 'F1' + enc([cleanName(L.name), S.level, PLACES.filter(p => S.unlocked[p.id]).map(p => tag(p.id)).join(''), S.decos.map(d => DECOS.findIndex(x => x.id === d)).join('.'), L.home, PETS.findIndex(p => p.id === L.pet), L.ch].join('|'));
}
/** Reads a code, or a whole link that holds one. Returns null for anything that is not a farm. */
export function readCode(text) {
  text = String(text || '').trim();
  try {
    const m = text.slice(0, 2000).match(/(?:^|visit=)F1([A-Za-z0-9_-]+)\s*$/) || text.slice(0, 2000).match(/visit=F1([A-Za-z0-9_-]+)/);
    if (!m) return null;
    const a = dec(m[1]).split('|'); if (a.length !== 7) return null;
    const int = (v, lo, hi) => { const n = Math.floor(+v); if (!Number.isFinite(n)) throw 0; return Math.min(hi, Math.max(lo, n)); };
    const tags = new Set(a[2].match(/../g) || []);
    return { name: cleanName(a[0]), level: int(a[1], 1, 999), places: PLACES.filter(p => !p.cost || tags.has(tag(p.id))).map(p => p.id),
      decos: a[3] ? a[3].split('.').map(i => DECOS[+i]).filter(Boolean).map(d => d.id).slice(0, DECOS.length) : [], home: int(a[4], 0, HOMES.length), pet: (PETS[int(a[5], -1, PETS.length - 1)] || {}).id || '', ch: int(a[6], 0, CHAPTERS.length), code: 'F1' + m[1] };
  } catch { return null; }
}
