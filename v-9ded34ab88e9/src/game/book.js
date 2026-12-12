// The collection book: everything the farm has met so far, in four chapters with a prize each.
import { ITEMS } from './data.js';
import { FISH } from './fishing.js';
import { PEOPLE, heartLevel } from './village.js';
import { FESTIVALS } from './festivals.js';

export const SECTIONS = [
  { id: 'goods', name: 'Farm goods', gems: 20, list: () => Object.entries(ITEMS).map(([id, x]) => ({ id, name: x.name, icon: id })) },
  { id: 'fish', name: 'Fish', gems: 15, list: () => FISH.map(f => ({ id: f.id, name: f.name, icon: 'fish_' + f.id })) },
  { id: 'people', name: 'Friends', gems: 10, list: () => PEOPLE.map(p => ({ id: p.id, name: p.name, icon: p.id })) },
  { id: 'fest', name: 'Festivals', gems: 15, list: () => FESTIVALS.map(f => ({ id: f.id, name: f.name, icon: f.icon })) },
];
/** A friend counts from the first heart, the rest from the first time you meet it. */
export const has = (L, sec, id) => sec === 'people' ? heartLevel(L.hearts[id]) > 0 : !!(L.book[sec] || {})[id];
export const progress = (L, sec) => { const l = sec.list(); return { n: l.filter(x => has(L, sec.id, x.id)).length, of: l.length }; };
