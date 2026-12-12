// The whole save as one text code, to keep somewhere safe or to carry to another device.
// FB1 = deflated, FB0 = plain (old browsers without CompressionStream). The last 6 letters catch a code that was cut short.
const MAX = 400e3; // a real save is about 5 KB
export const PREV_KEY = 'farminglife3d_prev'; // the farm that a restore replaced

const b64 = u8 => { let s = ''; for (const c of u8) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const check = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36).padStart(7, '0').slice(-6); };

async function through(u8, stream) {
  const rd = new Blob([u8]).stream().pipeThrough(stream).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > MAX) { rd.cancel(); throw new Error('too big'); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}

const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const num = x => typeof x === 'number' && Number.isFinite(x) && x >= 0;
// no text in a real save has < or >, so a code that brings its own html is refused
const clean = x => typeof x === 'string' ? !/[<>]/.test(x) : !x || typeof x !== 'object' || Object.entries(x).every(([k, v]) => clean(k) && clean(v));
export function validSave(S) {
  return obj(S) && S.v === 1 && num(S.money) && num(S.gems) && num(S.level) && S.level >= 1 && obj(S.unlocked)
    && ['stats', 'up', 'st', 'paid', 'life', 'dadi'].every(k => S[k] === undefined || obj(S[k])) && ['stack', 'decos', 'hstacks'].every(k => S[k] === undefined || Array.isArray(S[k])) && clean(S);
}

export async function makeBackup(S) {
  const u8 = new TextEncoder().encode(JSON.stringify(S));
  const body = typeof CompressionStream === 'function' ? 'FB1' + b64(await through(u8, new CompressionStream('deflate'))) : 'FB0' + b64(u8);
  return body + '.' + check(body);
}
/** Returns the save inside a code, or null for anything else. */
export async function readBackup(text) {
  try {
    const m = String(text || '').slice(0, MAX).replace(/\s+/g, '').match(/^(FB([01])([\w-]+))\.(\w{6})$/);
    if (!m || check(m[1]) !== m[4]) return null;
    let u8 = un64(m[3]); if (m[2] === '1') u8 = await through(u8, new DecompressionStream('deflate'));
    const S = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(u8));
    return validSave(S) ? S : null;
  } catch { return null; }
}
