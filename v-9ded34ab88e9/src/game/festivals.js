// Village festivals on their real dates. During one, its goods sell for more and good deeds earn festival points.
export const FEST_BONUS = 0.15;
export const ORDER_POINTS = 5, FISH_POINTS = 2; // ...and 1 point for each festival item sold
export const TIERS = [{ at: 20, coins: 200 }, { at: 60, gems: 3 }, { at: 120, coins: 800 }, { at: 200, gems: 8 }, { at: 300, gems: 15 }];

// from/to: [month, day], both included (UTC, like the seasons). dates: for festivals that follow the moon.
export const FESTIVALS = [
  { id: 'eid', name: 'Eid', icon: 'moon', items: ['milk', 'bread', 'wheat'], colors: [0x3fb8af, 0xffc93c, 0xfafafa], dates: [['2027-03-06', '2027-03-15'], ['2028-02-23', '2028-03-03'], ['2029-02-11', '2029-02-20'], ['2030-02-01', '2030-02-10']],
    text: 'Eid Mubarak! Share milk and bread with the whole village.' },
  { id: 'boishakh', name: 'Pohela Boishakh', icon: 'flag', from: [4, 10], to: [4, 24], items: ['rice', 'fish', 'wheat'], colors: [0xe8574a, 0xfafafa, 0xe8574a], text: 'Happy new year! Red and white flags, rice and fish for everyone.' },
  { id: 'ghuri', name: 'Kite festival', icon: 'kite', from: [9, 1], to: [9, 15], items: ['carrot', 'corn', 'pumpkin'], colors: [0x7cc7f0, 0xff8fa3, 0xffc93c], text: 'White clouds and a good wind. Look up, the sky is full of kites!' },
  { id: 'nobanno', name: 'Nobanno', icon: 'rice', from: [11, 16], to: [12, 15], items: ['rice', 'pitha', 'wheat'], colors: [0xf0b83a, 0xe8574a, 0x6cc551], text: 'The new rice is home! Share the harvest and dance.' },
  { id: 'pithautsob', name: 'Pitha festival', icon: 'pitha', from: [1, 1], to: [1, 31], items: ['pitha', 'patishapta', 'chitoi', 'rosh', 'milk'], colors: [0xfff6e0, 0xb5673a, 0xe8574a], text: 'Cold mornings, hot pitha. Come and taste them all!' },
  { id: 'boshonto', name: 'Spring festival', icon: 'strawberry', from: [2, 10], to: [2, 24], items: ['strawberry', 'honey', 'carrot'], colors: [0xffa62b, 0xffd84a, 0xff6b4a], text: 'Yellow clothes and flowers in our hair. Spring is here!' },
];
export const festTuning = { force: '' }; // for testing: a festival id, or 'off'

/** The festival at a moment, or null: { f, key, end } - key is unique for each year's festival. */
export function festivalAt(ms = Date.now()) {
  if (festTuning.force) { const f = FESTIVALS.find(x => x.id === festTuning.force); return f ? { f, key: f.id + '-test', end: ms + 5 * 864e5 } : null; }
  const y = new Date(ms).getUTCFullYear();
  for (const f of FESTIVALS) {
    const spans = f.dates ? f.dates.map(([a, b]) => [Date.parse(a), Date.parse(b) + 864e5]) : [[Date.UTC(y, f.from[0] - 1, f.from[1]), Date.UTC(y, f.to[0] - 1, f.to[1] + 1)]];
    for (const [a, b] of spans) if (ms >= a && ms < b) return { f, key: f.id + '-' + new Date(a).getUTCFullYear(), end: b };
  }
  return null;
}
/** The next festival to start: { f, start } */
export function nextFestival(ms = Date.now()) {
  const y = new Date(ms).getUTCFullYear(), all = [];
  for (const f of FESTIVALS) for (const a of f.dates ? f.dates.map(d => Date.parse(d[0])) : [y, y + 1].map(yy => Date.UTC(yy, f.from[0] - 1, f.from[1]))) if (a > ms) all.push({ f, start: a });
  return all.sort((a, b) => a.start - b.start)[0];
}
