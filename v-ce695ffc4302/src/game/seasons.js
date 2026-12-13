// The six seasons (rhitu), following the real Bangla calendar: each lasts about two months.
// (UTC days, so every player shares the same season.) No crop is ever locked: out of season it just has no bonus.
// Every season favours carrot or wheat, the two starter crops, so new players get the bonus too.
// The Unity version still uses its older 7-day clock (Assets/Scripts/Data/Seasons.cs).

export const SELL_BONUS = 0.2; // season crops sell for 20% more
export const GROW_BONUS = 0.1; // ...and grow 10% faster

// crops may also name a made item (pitha in winter): it gets the better price.
// from: [month 1-12, day] the season starts. sky / ground: small multipliers on the scene light.
// rain: how many times as often it rains. In calendar order, starting with the Bangla new year.
export const SEASONS = [
  { id: 'grishmo', name: 'Grishmo', en: 'Summer', from: [4, 14], icon: 'tomato', crops: ['wheat', 'tomato', 'mango'], rain: 1, sky: [1.06, 1.0, 0.9], ground: [1.06, 1.0, 0.92] },
  { id: 'borsha', name: 'Borsha', en: 'Monsoon', from: [6, 15], icon: 'corn', crops: ['carrot', 'corn', 'tea'], rain: 2, sky: [0.92, 0.98, 1.0], ground: [0.9, 1.04, 0.96] },
  { id: 'shorot', name: 'Shorot', en: 'Early autumn', from: [8, 16], icon: 'pumpkin', crops: ['carrot', 'pumpkin'], rain: 1, sky: [0.96, 1.02, 1.08], ground: [1, 1, 1] },
  { id: 'hemonto', name: 'Hemonto', en: 'Harvest time', from: [10, 17], icon: 'rice', crops: ['wheat', 'corn', 'rice'], rain: 1, sky: [1.04, 1.0, 0.93], ground: [1.05, 1.0, 0.9] },
  { id: 'sheet', name: 'Sheet', en: 'Winter', from: [12, 16], icon: 'carrot', crops: ['carrot', 'strawberry', 'pitha', 'rosh'], rain: 0.7, sky: [0.98, 1.0, 1.04], ground: [1.04, 1.06, 1.1] },
  { id: 'boshonto', name: 'Boshonto', en: 'Spring', from: [2, 14], icon: 'strawberry', crops: ['wheat', 'strawberry', 'apple'], rain: 1, sky: [1.04, 0.98, 1.0], ground: [1.04, 0.98, 1.0] },
];

// For testing: set to a season id to force it, or 'off' for no bonuses at all.
export const tuning = { force: '' };
const OFF = { id: 'off', name: 'Grishmo', en: 'Summer', icon: 'wheat', crops: [], rain: 1, sky: [1, 1, 1], ground: [1, 1, 1] };

// The season around a moment: { i, start, end }. Remembered, because prices ask for it many times a frame.
let memo = { i: 0, start: 0, end: 0 };
function span(ms) {
  if (ms >= memo.start && ms < memo.end) return memo;
  const y = new Date(ms).getUTCFullYear(), starts = [];
  for (const yy of [y - 1, y, y + 1]) SEASONS.forEach((s, i) => starts.push({ i, at: Date.UTC(yy, s.from[0] - 1, s.from[1]) }));
  starts.sort((a, b) => a.at - b.at);
  const k = starts.findIndex((s, n) => ms >= s.at && ms < starts[n + 1].at);
  return (memo = { i: starts[k].i, start: starts[k].at, end: starts[k + 1].at });
}

export function seasonAt(ms = Date.now()) {
  if (tuning.force) return SEASONS.find(s => s.id === tuning.force) || OFF;
  return SEASONS[span(ms).i];
}
export const nextSeason = (ms = Date.now()) => SEASONS[(span(ms).i + 1) % SEASONS.length];
export const favours = (s, crop) => s.crops.includes(crop);
// Milliseconds until the next season starts (0 when forced).
export const msLeft = (ms = Date.now()) => (tuning.force ? 0 : span(ms).end - ms);
