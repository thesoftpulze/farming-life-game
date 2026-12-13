// Weather: rain, fog and storms, following the season. Nothing is ever lost to bad weather, each kind only brings something extra:
// rain grows crops faster, fog brings the rare fish, and a storm pays for crops saved before it and shakes fruit off the trees.
// Pure rules first, then the methods added to Game (installWeather).
import { t } from '../i18n.js';
import { mat4, clamp, damp } from '../engine/math.js';
import { sideOf, EAST_EDGE } from './river.js';

export const RAIN_GROW = 1.5, WARN_S = 25, STORM_LEVEL = 3, SAVE_BONUS = 0.5, FRUIT_N = 8, FRUIT_S = 90;
// How often each kind comes, per season. Storms are mostly the Kalboishakhi of spring and summer.
export const CHANCE = {
  grishmo: { rain: 3, storm: 4 }, borsha: { rain: 8, storm: 1 }, shorot: { rain: 5, fog: 1, storm: 1 },
  hemonto: { rain: 3, fog: 4, storm: 2 }, sheet: { rain: 1, fog: 6, storm: 1 }, boshonto: { rain: 2, fog: 1, storm: 3 },
};
const LASTS = { rain: [35, 55], fog: [45, 65], storm: [35, 45] };
// What the wind shakes down in each season: colour and size.
export const FRUIT = {
  grishmo: { id: 'aam', name: 'mangoes', c: 0xf5b53a, s: 1 }, boshonto: { id: 'aam_green', name: 'green mangoes', c: 0x8fc24a, s: 0.95 }, borsha: { id: 'jaam', name: 'jaam', c: 0x5b3a78, s: 0.75 },
  shorot: { id: 'tal', name: 'tal fruits', c: 0x6b3d4a, s: 1.3 }, hemonto: { id: 'jolpai', name: 'olives', c: 0x9bb04a, s: 0.75 }, sheet: { id: 'boroi', name: 'boroi', c: 0xd98a3a, s: 0.75 },
};
export const fruitFor = season => FRUIT[season] || FRUIT.grishmo;
export const isWet = kind => kind === 'rain' || kind === 'storm';

/** The next weather. Beginners only get rain; a visited farm has no storms. */
export function pickWeather(rand, season, level, calm = false) {
  const w = Object.entries(CHANCE[season] || CHANCE.grishmo).filter(([k]) => k === 'rain' || (level >= 2 && k === 'fog') || (k === 'storm' && level >= STORM_LEVEL && !calm));
  let x = rand() * w.reduce((a, [, n]) => a + n, 0);
  for (const [k, n] of w) if ((x -= n) < 0) return k;
  return w[0][0];
}
export const howLong = (kind, rand) => LASTS[kind][0] + rand() * (LASTS[kind][1] - LASTS[kind][0]);
export const clearFor = (rand, often = 1) => (110 + rand() * 110) / often;
export const fruitCoins = level => Math.round(7 * (1 + (level - 1) * 0.15));
export const saveCoins = price => Math.max(1, Math.round(price * SAVE_BONUS));

const M = new Float32Array(16);
const calmEyes = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const methods = {
  freshWeather() { return { kind: 'clear', t: 60 + Math.random() * 60, next: '', warn: false, amt: { rain: 0, fog: 0, storm: 0 }, saved: 0, coins: 0, bolt: 0, boltT: 5 }; },
  growSpeed() { return isWet(this.weather.kind) ? RAIN_GROW : 1; },
  misty() { return this.weather.kind === 'fog'; },
  /** Starts a kind of weather now (also handy for testing: game.setWeather('storm')). */
  setWeather(kind) {
    const W = this.weather, was = W.kind;
    if (kind === 'storm' && W.saved) {
      this.S.money += W.coins; this.audio.play('cash'); this.ui.toast(t('You saved {0} crops from the storm: +{1} coins!', W.saved, W.coins));
    } else if (kind !== 'clear') this.ui.toast(t({ rain: 'Rain! Crops grow faster.', fog: 'Fog! The rare fish come up now.', storm: 'The storm is here! Crops drink the rain.' }[kind]));
    W.kind = kind; W.warn = false; W.saved = W.coins = 0; W.next = '';
    W.t = kind === 'clear' ? clearFor(Math.random, this.rhitu.rain) : howLong(kind, Math.random);
    if (kind === 'clear' && was === 'storm') this.dropFruit();
    if (kind === 'rain') { this.ui.flash && this.ui.flash('rain'); if (Math.random() < 0.5) this.audio.play('thunder'); }
  },
  updateWeather(dt) {
    const W = this.weather; W.t -= dt;
    if (W.kind === 'clear') {
      if (!W.next) W.next = pickWeather(Math.random, this.rhitu.id, this.S.level, !!this.visit || !this.S.dadi.done);
      if (W.next === 'storm' && !W.warn && W.t <= WARN_S) {
        W.warn = true; W.t = WARN_S; this.audio.play('thunder');
        this.ui.toast(t(['boshonto', 'grishmo'].includes(this.rhitu.id) ? 'Kalboishakhi is coming! Pick ripe crops now for extra coins.' : 'A storm is coming! Pick ripe crops now for extra coins.'));
      }
    }
    if (W.t <= 0) this.setWeather(W.kind === 'clear' ? W.next : 'clear');
    const want = { rain: isWet(W.kind) ? 1 : 0, fog: W.kind === 'fog' ? 1 : 0, storm: W.kind === 'storm' ? 1 : W.warn ? 0.45 : 0 };
    for (const k of Object.keys(want)) W.amt[k] = damp(W.amt[k], want[k], k === 'fog' ? 0.6 : 1.2, dt);
    // lightning: a soft glow, the thunder a moment later
    W.bolt = Math.max(0, W.bolt - dt * 2.5);
    if (W.kind === 'storm' && (W.boltT -= dt) <= 0) { W.boltT = 7 + Math.random() * 6; if (!calmEyes()) W.bolt = 1; W.thunder = 0.5; }
    if (W.thunder > 0 && (W.thunder -= dt) <= 0) this.audio.play('thunder');
    this.moveDrops(dt); this.updateFruit(dt);
  },
  moveDrops(dt) { // rain and flying leaves around the camera
    const W = this.weather, c = this.cam.target, low = this.S.lowGfx, wind = 9 * W.amt.storm * W.amt.rain;
    const fill = (list, want, make) => { while (list.length < want) list.push(make()); if (list.length > want) list.length = want; };
    const rx = () => c[0] + (Math.random() - 0.5) * 34 + wind * 0.4, rz = () => c[2] + (Math.random() - 0.5) * 26;
    this.drops = this.drops || []; this.leaves = this.leaves || [];
    fill(this.drops, W.amt.rain > 0.02 ? Math.round((low ? 60 : 160) * W.amt.rain * (1 + W.amt.storm * 0.8)) : 0, () => ({ x: rx(), y: Math.random() * 14, z: rz() }));
    for (const q of this.drops) { q.y -= dt * 16; q.x -= dt * wind; if (q.y < 0) { q.y = 12 + Math.random() * 3; q.x = rx(); q.z = rz(); } }
    fill(this.leaves, W.amt.storm > 0.1 ? Math.round((low ? 8 : 26) * W.amt.storm) : 0, () => ({ x: rx(), y: 0.5 + Math.random() * 5, z: rz(), r: Math.random() * 6 }));
    for (const q of this.leaves) { q.x -= dt * (4 + 9 * W.amt.storm); q.r += dt * 5; q.y += Math.sin(q.r) * dt; if (q.x < c[0] - 20) { q.x = c[0] + 20; q.z = rz(); q.y = 0.5 + Math.random() * 5; } }
  },
  /** A ripe crop picked by hand while the storm is coming. */
  stormPick(item) { const W = this.weather; if (W.warn) { W.saved++; W.coins += saveCoins(this.price(item)); } },

  // ----- fruit on the ground after a storm -----
  dropFruit() {
    const p = this.player, east = this.isOpen('bridge'), list = [];
    for (let i = 0; i < 400 && list.length < FRUIT_N; i++) {
      const x = sideOf(p.x) ? clamp(p.x + (Math.random() - 0.5) * 24, 100, EAST_EDGE - 1) : clamp(p.x + (Math.random() - 0.5) * 24, -50, east ? 74 : 43), z = clamp(p.z + (Math.random() - 0.5) * 18, -14, 11), [cx, cz] = this.collide(x, z, 0.7);
      if (Math.hypot(cx - x, cz - z) > 0.01 || Math.abs(x - 46.8) < 2.5 || Math.hypot((x + 22) / 5.2, (z + 11) / 4.2) < 1 || Math.hypot((x - 64) / 4.2, (z + 11) / 3.2) < 1) continue; // walls, stream, pond
      if (this.places.some(q => q.def.kind === 'field' && Math.abs(x - q.def.x) < 3 && Math.abs(z - q.def.z) < 3)) continue;
      if (list.some(q => Math.hypot(q.x - x, q.z - z) < 2)) continue;
      list.push({ x, z, r: Math.random() * 6, y: 5 + Math.random() * 4 });
    }
    this.fruit = { list, t: FRUIT_S, kind: fruitFor(this.rhitu.id), coins: 0, all: list.length };
    if (list.length) this.ui.toast(t('The wind shook down {0}! Pick them up.', t(this.fruit.kind.name)));
  },
  updateFruit(dt) {
    const F = this.fruit, p = this.player; if (!F) return;
    F.t -= dt;
    for (const q of F.list) q.y = Math.max(0, q.y - dt * 9);
    for (const q of F.list) if (!q.y && Math.hypot(q.x - p.x, q.z - p.z) < 1) {
      q.got = 1; const v = fruitCoins(this.S.level); F.coins += v; this.S.money += v;
      this.fruitMesh(F.kind); this.fly(F.kind.id, [q.x, 0.2, q.z], () => [p.x, 1.2, p.z], 0.3);
      this.audio.play('pop', { n: (F.all - F.list.length + 1) * 2 });
    }
    F.list = F.list.filter(q => !q.got);
    if (!F.list.length) { this.fruit = null; if (F.all) { this.S.gems++; this.audio.play('reward'); this.ui.toast(t('You found them all: +{0} coins +{1} gems', F.coins, 1)); this.save(); } } else if (F.t <= 0) this.fruit = null;
  },
  fruitMesh(k) {
    return this.A.custom('item_' + k.id, b => { b.push().t(0, 0.2 * k.s, 0).s(1.15 * k.s, k.s, k.s).sphere(0.2, k.c, 10, 7).pop(); b.push().t(0, 0.38 * k.s, 0).cyl(0.02, 0.02, 0.1, 0x6b4a2f, 5).pop(); b.push().t(0.09, 0.45 * k.s, 0).s(1.6, 0.3, 0.8).ico(0.07, 0x5fae3f, 0).pop(); });
  },
  drawWeather() {
    const r = this.r, A = this.A, W = this.weather, F = this.fruit;
    if (this.drops && this.drops.length) { const m = A.mesh('raindrop'), tilt = -0.5 * W.amt.storm, len = 1 + W.amt.storm * 1.6; for (const q of this.drops) r.add(m, mat4.compose(M, q.x, q.y, q.z, 0, 1, len, 1, 0, tilt)); }
    if (this.leaves && this.leaves.length) { const m = A.custom('wind_leaf', b => b.push().s(1.8, 0.25, 1).ico(0.1, 0x7fb046, 0).pop()); for (const q of this.leaves) r.add(m, mat4.compose(M, q.x, q.y, q.z, q.r, 1, 1, 1, q.r * 0.7)); }
    if (F) { const m = this.fruitMesh(F.kind), end = F.t < 8 ? 0.75 + 0.25 * Math.sin(F.t * 8) : 1; for (const q of F.list) r.add(m, mat4.compose(M, q.x, q.y + (q.y ? 0 : Math.abs(Math.sin(this.time * 3 + q.r)) * 0.1), q.z, q.r, 1.35 * end)); }
  },
  /** For the sign under the coins: what it is now, what comes soon, and one sentence about it. */
  weatherSign() {
    const W = this.weather, F = this.fruit, soon = W.kind === 'clear' && W.next && W.t <= 40 ? W.next : '';
    const text = F ? t('{0} lie on the ground: {1} left', t(F.kind.name), F.list.length) : W.warn ? t('A storm is coming! Pick ripe crops now for extra coins.')
      : soon ? t({ rain: 'Rain is coming soon.', fog: 'Fog is coming soon.', storm: 'A storm is on its way.' }[soon])
        : t({ clear: 'Clear sky. Nice weather for the farm!', rain: 'Rain: crops grow 50% faster.', fog: 'Fog: rare fish bite more often.', storm: 'Storm: crops grow 50% faster. Fruit falls when it ends!' }[W.kind]);
    return { kind: W.kind === 'clear' ? '' : W.kind, soon, text, fruit: F ? F.list.length : 0 };
  },
};
export function installWeather(Game) { for (const k of Object.keys(methods)) Object.defineProperty(Game.prototype, k, { value: methods[k], writable: true, configurable: true }); }
