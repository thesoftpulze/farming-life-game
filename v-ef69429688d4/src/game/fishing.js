// Fishing at Babu's ghat: wait for the float to dip, then tap. Pure rules; the picture is in ui/panels.js.
export const FISH_LEVEL = 3, BAIT_MAX = 6, BAIT_MS = 60e3;
export const FISH_SPOT = [-22, -6.4];

// w: how common. coins: worth at level 1. c: body, belly, fin colours. season: bites twice as often then.
export const FISH = [
  { id: 'puti', name: 'Puti', w: 30, coins: 8, size: 0.55, c: ['#cfd8dc', '#ffffff', '#ff8c5a'] },
  { id: 'tengra', name: 'Tengra', w: 24, coins: 12, size: 0.65, c: ['#d9b65a', '#fff3c4', '#a5793a'] },
  { id: 'koi', name: 'Koi', w: 20, coins: 16, size: 0.7, c: ['#7f8f4a', '#d9d79a', '#55632f'] },
  { id: 'chingri', name: 'Chingri', w: 16, coins: 22, size: 0.6, c: ['#ff9a76', '#ffd0bd', '#e0603f'], season: 'borsha' },
  { id: 'shol', name: 'Shol', w: 12, coins: 28, size: 0.85, c: ['#5d6148', '#b9b98c', '#3c4030'] },
  { id: 'rui', name: 'Rui', w: 10, coins: 38, size: 0.95, c: ['#c98a6a', '#ffe3d0', '#d94f3a'] },
  { id: 'katla', name: 'Katla', w: 7, coins: 50, size: 1, c: ['#7d8a94', '#e6edf0', '#4d5a64'], season: 'grishmo' },
  { id: 'boal', name: 'Boal', w: 5, coins: 65, size: 1.1, c: ['#8f9aa0', '#f0f0ea', '#5f6a70'], season: 'sheet' },
  { id: 'chitol', name: 'Chitol', w: 3, coins: 90, size: 1.1, c: ['#b8c4cc', '#f5f8fa', '#2b2b3a'], season: 'hemonto' },
  { id: 'ilish', name: 'Ilish', w: 2, coins: 140, size: 1, c: ['#a9c4d6', '#ffffff', '#5f86a0'], season: 'borsha' },
];
export function pickFish(rand, season, misty = false) { // in fog the rare ones come up twice as often
  const w = FISH.map(f => f.w * (f.season === season ? 2 : 1) * (misty && f.w <= 10 ? 2 : 1));
  let x = rand() * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < FISH.length - 1 && x >= w[i]) { x -= w[i]; i++; }
  return FISH[i];
}
export const fishCoins = (f, level) => Math.round(f.coins * (1 + (level - 1) * 0.15));
/** One cast: small nibbles (do not tap!), then the real bite at `bite` s for `open` s. */
export function cast(rand) {
  const nibbles = [], n = Math.floor(rand() * 3);
  let t = 0.9 + rand() * 0.8;
  for (let i = 0; i < n; i++) { nibbles.push(t); t += 0.8 + rand() * 0.7; }
  return { nibbles, bite: t + 0.4, open: 0.95 };
}
/** Bait grows back with time: returns the new { bait, baitAt }. */
export function growBait(bait, baitAt, now) {
  if (bait >= BAIT_MAX) return { bait, baitAt: now };
  const n = Math.max(0, Math.floor((now - baitAt) / BAIT_MS));
  const b = Math.min(BAIT_MAX, bait + n);
  return { bait: b, baitAt: b >= BAIT_MAX ? now : baitAt + n * BAIT_MS };
}
