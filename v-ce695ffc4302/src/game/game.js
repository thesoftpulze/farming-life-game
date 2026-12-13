// The farm: state, simulation and drawing. Everything happens by walking near things.
import { mat4, clamp, damp, lerp, rng, easeOutBack, angleLerp } from '../engine/math.js';
import { MeshBuilder } from '../engine/mesh.js';
import { RigType, RigInstance } from '../engine/rig.js';
import { icon } from '../ui/ui.js';
import { t } from '../i18n.js';
import { tutorialStep, nextTip, TUTORIAL_MISSIONS, BASKET, FINISHED } from './dadi.js';
import { installRiver, RIVER, EAST_EDGE, SHOPPERS_FROM, sideOf } from './river.js';
import { installWeather } from './weather.js';
import { installTasks } from './tasks.js';
import { installLife, visitState } from './life.js';
import { PREV_KEY } from './backup.js';
import { HOME_HOURS } from './village.js';
import { seasonAt, favours, msLeft, SELL_BONUS, GROW_BONUS } from './seasons.js';
import { ITEMS, CROPS, PLACES, PLACE, FIELD, STALL_MAX, PALLET_MAX, UPGRADES, upgradeCost, BOOSTS, xpForLevel, PLAYER, VILLAGERS, OFFLINE_CAP_S, DECOS, DECO_SLOTS, DAILY, WHEEL, WHEEL_AD_SPINS, DAY_LENGTH_S, PATIENCE_S, ORDER_GIVERS } from './data.js';

const SAVE_KEY = 'farminglife3d_v1';
const M = mat4.create();
const NAMES = { cashier: 'Piggy bank', bridge: 'Bridge to the orchard', kheya: 'Boat across the river', amshotto_yard: 'Amshotto yard', tea_house: 'Tea house', tea_tong: 'Tea stall by the road', island_hut: 'Helper hut across the river', juice_press: 'Juice press', beehive: 'Beehives', fish_dock: 'Fishing dock', coop: 'Chicken coop', barn: 'Cow barn', shed: 'Sheep shed', mill: 'Mill', bakery: 'Bakery', dairy: 'Dairy', jam_kitchen: 'Jam kitchen', dhenki: 'Dhenki', pitha_kitchen: 'Pitha kitchen', date_palm: 'Date palms', patishapta_kitchen: 'Patishapta kitchen', chitoi_kitchen: 'Chitoi kitchen', helper_hut: 'Helper hut', truck: 'Market cart' };
export const placeName = p => NAMES[p.id] ? t(NAMES[p.id]) : p.kind === 'field' ? t('{0} field', t(ITEMS[p.crop].name)) : p.kind === 'stall' ? t('{0} stall', t(ITEMS[p.item].name)) : p.id;
const placeIcon = p => p.kind === 'field' ? p.crop : p.kind === 'stall' ? p.item : p.out || (p.kind === 'hut' ? 'worker' : p.kind === 'truck' ? 'truck' : p.kind === 'cashier' ? 'piggy' : p.kind === 'bridge' ? 'tree' : p.kind === 'ferry' ? 'boat' : 'star');

export const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export const season = () => { const m = new Date().getMonth(); return seasonAt().id === 'sheet' ? 'winter' : m >= 8 && m <= 10 ? 'autumn' : 'normal'; };
// ---------------- assets ----------------
export class Assets {
  constructor(r, MODELS, RIGS) { this.r = r; this.MODELS = MODELS; this.RIGS = RIGS; this.meshes = new Map(); this.rigs = new Map(); }
  mesh(id, opt) {
    let m = this.meshes.get(id);
    if (m) return m;
    const b = new MeshBuilder(id.length * 13 + id.charCodeAt(0));
    const fn = this.MODELS[id];
    if (fn) { try { fn(b); } catch (e) { console.warn('model failed', id, e); } }
    if (!b.vertexCount) { // placeholder so the game still runs without art
      let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      b.push().t(0, 0.25, 0).box(0.5, 0.5, 0.5, 0x808080 + (h & 0x7f7f7f), 0.05).pop();
    }
    m = this.r.createMesh(b.build({ ao: id.startsWith('item_') ? 0.12 : 0.28, aoHeight: 0.6 }), opt);
    this.meshes.set(id, m);
    return m;
  }
  custom(id, fn, opt, ao = 0.2) {
    let m = this.meshes.get(id);
    if (m) return m;
    const b = new MeshBuilder(3); fn(b);
    m = this.r.createMesh(b.build({ ao, aoHeight: 0.5 }), opt);
    this.meshes.set(id, m); return m;
  }
  rig(id) {
    let t = this.rigs.get(id);
    if (t) return t;
    const def = this.RIGS[id] || this.RIGS.sample_dude;
    t = new RigType(this.r, def); this.rigs.set(id, t); return t;
  }
}

// ---------------- game ----------------
export class Game {
  // visit: a friend's farm (see farmcode.js) to walk around in instead of your own
  constructor(r, assets, ui, audio, visit = null) {
    this.visit = visit; this.resetting = !!visit; // a visit is never saved
    this.r = r; this.A = assets; this.ui = ui; this.audio = audio;
    this.rand = rng(12345);
    this.time = 0;
    this.load();
    this.places = PLACES.map(p => this.makePlace(p));
    this.byId = Object.fromEntries(this.places.map(p => [p.def.id, p]));
    this.player = { x: this.S.px ?? -10.5, z: this.S.pz ?? 2.6, vx: 0, vz: 0, rot: Math.PI, stack: this.S.stack || [], rig: new RigInstance(assets.rig('player')), tick: 0, padT: 0 };
    this.villagers = []; this.helpers = []; this.flyers = []; this.parts = []; this.pops = [];
    this.spawnT = 1; this.saveT = 0; this.rushT = 0; this.cashT = 1; this.puffs = [];
    this.season = season();
    this.weather = this.freshWeather();
    this.reveal = null;
    this.cam = { fov: 0.62, near: 0.5, far: 220, eye: [0, 20, 20], target: [this.player.x, 0, this.player.z] };
    this.buildStatic();
    this.syncHelpers();
    // Dadi's tutorial: farms saved before she arrived skip what their player already knows
    if (!this.S.dadi) this.S.dadi = { done: this.S.missionN >= TUTORIAL_MISSIONS, moved: this.S.stats.harvest > 0, seen: this.S.missionN >= 8 ? { basket: 1, coop: 1, mill: 1, upgrade: 1 } : {} };
    if (this.visit) { for (const p of this.places) if (p.def.kind === 'stall' && this.isOpen(p.def.id)) p.stock = 8; }
    else if (this.S.mission) this.updateMissionUI(); else this.nextMission(false);
  }

  // ----- save -----
  load() {
    let s = null;
    try { s = this.visit ? visitState(this.visit) : JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { s = null; }
    const fresh = { v: 1, money: 0, gems: 3, xp: 0, level: 1, unlocked: {}, paid: {}, up: {}, st: {}, stats: { harvest: 0, sold: {}, soldAll: 0, unlocks: 0 }, mission: null, missionN: 0, sound: true, music: true, lastSeen: 0, stack: [], decos: [], daily: { n: 0, last: '' }, wheel: { day: '', free: 0, ads: 0 }, lang: '', lowGfx: false, clock: 0.3 };
    this.S = Object.assign(fresh, s && s.v === 1 ? s : {});
    for (const p of PLACES) if (p.cost === 0) this.S.unlocked[p.id] = true;
    this.initLife();
  }
  save() {
    if (this.resetting) return;
    const S = this.S;
    S.px = this.savedX(); S.pz = this.player.z; S.stack = this.player.stack.slice(); S.hstacks = this.helpers.map(h => h.stack.slice()); S.lastSeen = Date.now(); S.clock = this.dayFrac;
    for (const p of this.places) S.st[p.def.id] = p.saveState();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch {}
  }
  reset() { this.resetting = true; try { localStorage.removeItem(SAVE_KEY); } catch {} location.reload(); }
  /** Replaces this farm with one from a backup (null = a new farm); `prev` is a backup of the present farm. False = the device refused to store it. */
  restore(S, prev) {
    try { localStorage.setItem(PREV_KEY, prev); if (S) localStorage.setItem(SAVE_KEY, JSON.stringify(S)); else localStorage.removeItem(SAVE_KEY); } catch { return false; }
    this.resetting = true; location.reload(); return true;
  }
  isOpen(id) { return !!this.S.unlocked[id]; }
  up(id) { return this.S.up[id] || 0; }
  get stallMax() { return STALL_MAX + this.up('shelf') * 4; }
  get dayFrac() { return ((this.S.clock || 0) + this.time / DAY_LENGTH_S) % 1; }
  get cap() { return PLAYER.baseCap + this.up('cap') * 2; }
  get speed() { return PLAYER.baseSpeed * (1 + this.up('speed') * 0.08); }
  // the rhitu (season) we are in now: see seasons.js
  get rhitu() { return seasonAt(); }
  price(item) { return Math.round(ITEMS[item].price * (1 + this.up('price') * 0.1) * (favours(this.rhitu, item) ? 1 + SELL_BONUS : 1) * this.festBonus(item)); }
  growMul(crop) { return 1 / (1 + this.up('grow') * 0.1) * (crop && favours(this.rhitu, crop) ? 1 - GROW_BONUS : 1); }

  makePlace(def) {
    const g = this, st = this.S.st[def.id] || {};
    const p = { def, pop: this.isOpen(def.id) ? 1 : 0, t: 0, work: 0 };
    p.saveState = () => ({ stock: p.stock, coins: p.coins, inp: p.inp, inp2: p.inp2, out: p.out, plants: p.plants && p.plants.map(q => +q.t.toFixed(2)), order: p.order });
    const x = def.x, z = def.z;
    if (def.kind === 'field') {
      p.plants = [];
      const L = def.layout || FIELD; p.layout = L;
      for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
        const i = p.plants.length;
        p.plants.push({ x: x + (c - (L.cols - 1) / 2) * L.gap, z: z + (r - (L.rows - 1) / 2) * L.gap, t: st.plants ? st.plants[i] ?? 0 : 99, bump: 0, rot: g.rand() * 6 });
      }
      p.pad = [x, z + 2.6];
    } else if (def.kind === 'stall') {
      p.stock = st.stock || 0; p.coins = st.coins || 0; p.queue = [];
      p.drop = [x - 2.1, z + 0.3]; p.coinAt = [x + 2.05, z + 0.9]; p.pad = [x, z + 0.4];
      p.block = [x - 1.25, z - 0.85, x + 1.25, z + 0.85];
    } else if (def.kind === 'pen') {
      p.inp = st.inp || 0; p.out = st.out || 0;
      p.house = [x, z - 2.6]; p.inAt = [x - 1.9, z + 2.6]; p.outAt = [x + 1.9, z + 2.6]; p.pad = [x, z + 2.6];
      p.animals = [];
      for (let i = 0; i < (def.animal ? def.animals : 0); i++) {
        const a = new RigInstance(g.A.rig(def.animal));
        a.x = x + (g.rand() - 0.5) * 3.6; a.z = z + (g.rand() - 0.2) * 1.4; a.rot = g.rand() * 6; a.tx = a.x; a.tz = a.z; a.wait = g.rand() * 3;
        p.animals.push(a);
      }
      const hw = def.model === 'barn' ? 2.3 : 1.7;
      p.block = [x - hw, z - 4.2, x + hw, z - 1.2];
      p.yard = [x - 2.8, z - 1.2, x + 2.8, z + 1.6];
    } else if (def.kind === 'workshop') {
      p.inp = st.inp || 0; p.out = st.out || 0;
      p.inAt = [x - 1.7, z + 2.7]; p.outAt = [x + 1.7, z + 2.7]; p.pad = [x, z + 2.7];
      if (def.in2) { p.inp2 = st.inp2 || 0; p.inAt2 = [x, z + 2.7]; } // second ingredient: the middle pallet
      p.block = [x - 1.7, z - 1.7, x + 1.7, z + 1.6];
    } else if (def.kind === 'hut') {
      p.pad = [x, z + 2.2]; p.block = [x - 1.3, z - 1.3, x + 1.3, z + 1.2];
    } else if (def.kind === 'source') {
      p.out = st.out || 0; p.outAt = [x + 1.9, z + 2.8]; p.pad = [x, z + 2.8];
      p.block = [x - 1.5, z - 1.6, x + 1.5, z + 1.4];
    } else if (def.kind === 'cashier') {
      p.coins = st.coins || 0; p.coinAt = [x + 1.4, z + 0.9]; p.pad = [x, z + 1.4];
      p.block = [x - 0.6, z - 0.6, x + 0.6, z + 0.6];
    } else if (def.kind === 'bridge' || def.kind === 'ferry') {
      p.pad = def.pad;
    } else if (def.kind === 'truck') {
      p.order = st.order || null; p.away = 0; p.drop = [x + 0.6, z - 2.3]; p.pad = [x + 0.6, z - 2.3];
      p.block = [x - 1.9, z - 0.9, x + 1.9, z + 0.9]; p.drive = 0;
    }
    return p;
  }

  padVisible(p) { return !this.visit && !this.isOpen(p.def.id) && (!p.def.after || this.isOpen(p.def.after)); }

  // ----- static scenery -----
  buildStatic() {
    const A = this.A, R = rng(77);
    this.static = [];
    const add = (id, x, z, ry = 0, s = 1, y = 0) => this.static.push({ mesh: A.mesh(id), small: /grass|flowers|mushroom|rock/.test(id), big: id === 'hill', m: mat4.compose(mat4.create(), x, y, z, ry, s) });
    // ground with gentle colour variation
    this.ground = A.custom('ground', b => {
      const n = 90, size = 180, nx = 135, wide = 270, rnd = rng(5); // reaches from x -90 to 180
      const cols = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= nx; i++) {
        const x = (i / nx) * wide - 90, z = (j / n - 0.5) * size;
        const k = 0.5 + 0.5 * Math.sin(x * 0.23 + Math.sin(z * 0.17) * 2) * Math.cos(z * 0.19 - x * 0.05);
        const c = [lerp(0x8f, 0x7a, k) / 255 * (0.97 + rnd() * 0.05), lerp(0xcf, 0xbf, k) / 255 * (0.97 + rnd() * 0.04), lerp(0x5a, 0x48, k) / 255];
        cols.push(b.v(x, 0, z, 0, 1, 0, c));
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) {
        const a = cols[j * (nx + 1) + i], c = cols[j * (nx + 1) + i + 1], d = cols[(j + 1) * (nx + 1) + i + 1], e = cols[(j + 1) * (nx + 1) + i];
        b.quad(a, e, d, c);
      }
      // road + paths (sand), slightly raised, soft edges via two layers
      const sand = 0xf0d59a, edge = 0xe2c27f;
      b.push().t(8, 0.01, 9.6).box(140, 0.02, 3.6, edge).pop();
      b.push().t(8, 0.025, 9.6).box(140, 0.02, 3.0, sand).pop();
      // across the river: its road and two paths, and the sandy banks
      b.push().t(124, 0.01, 9.6).box(52, 0.02, 3.6, edge).pop(); b.push().t(124, 0.025, 9.6).box(52, 0.02, 3.0, sand).pop();
      for (const z of [2.6, -5.2]) { b.push().t(112.5, 0.02, z).box(29, 0.02, 1.6, edge).pop(); b.push().t(112.5, 0.03, z).box(29, 0.02, 1.2, sand).pop(); }
      b.push().t(74, 0.02, 2.6).box(9, 0.02, 1.6, edge).pop(); b.push().t(74, 0.03, 2.6).box(9, 0.02, 1.2, sand).pop();
      b.push().t(RIVER.mid, 0.035, 0).box(RIVER.x1 - RIVER.x0 + 1.6, 0.02, 180, 0xe8d39a).pop();
      b.push().t(59, 0.02, 2.6).box(22, 0.02, 1.6, edge).pop(); b.push().t(59, 0.03, 2.6).box(22, 0.02, 1.2, sand).pop();
      b.push().t(59, 0.02, -5.2).box(22, 0.02, 1.6, edge).pop(); b.push().t(59, 0.03, -5.2).box(22, 0.02, 1.2, sand).pop();
      // stream bed east of the first farm
      b.push().t(46.8, 0.015, -11).box(3.2, 0.02, 38, 0xe8d39a).pop();
      b.push().t(-4, 0.02, 2.6).box(96, 0.02, 1.6, edge).pop();
      b.push().t(-4, 0.03, 2.6).box(96, 0.02, 1.2, sand).pop();
      b.push().t(-8, 0.02, -5.2).box(88, 0.02, 1.6, edge).pop();
      b.push().t(-8, 0.03, -5.2).box(88, 0.02, 1.2, sand).pop();
      // pond
      b.push().t(-22, 0.02, -11).s(1, 1, 0.75).cyl(5.2, 5.2, 0.02, 0xe8d39a, 28).pop();
    }, { castShadow: false }, 0);
    this.water = A.custom('water', b => { b.push().t(RIVER.mid, 0.06, 0).box(RIVER.x1 - RIVER.x0, 0.04, 180, 0x45b8d8).pop(); for (let i = 0; i < 46; i++) b.push().t(RIVER.x0 + 1.2 + (i * 7.3) % 15.6, 0.085, -44 + i * 1.5).box(0.9 + (i % 3) * 0.5, 0.01, 0.1, 0x8fdcf0).pop(); b.push().t(-22, 0.06, -11).s(1, 1, 0.75).cyl(4.5, 4.5, 0.04, 0x4cc3e0, 28).pop(); b.push().t(46.8, 0.05, -11.2).box(2.4, 0.04, 37.6, 0x4cc3e0).pop(); b.push().t(64, 0.05, -11).s(1, 1, 0.7).cyl(3.6, 3.6, 0.04, 0x4cc3e0, 24).pop(); }, { transparent: false, castShadow: false }, 0);
    this.soil = A.custom('soil', b => {
      b.push().t(0, 0.06, 0).box(3.7, 0.12, 3.7, 0x8a5c38, 0.08).pop();
      for (let r = -1; r <= 1; r++) b.push().t(0, 0.13, r * FIELD.gap).box(3.3, 0.06, 0.62, 0x9a6a43, 0.03).pop();
    }, { castShadow: false }, 0);
    this.paddy = A.custom('paddy', b => { // rice stands in shallow water inside low mud banks
      b.push().t(0, 0.05, 0).box(3.7, 0.1, 3.7, 0x7a5233, 0.04).pop();
      b.push().t(0, 0.1, 0).box(3.3, 0.06, 3.3, 0x74a89a).pop();
      for (const s of [-1, 1]) { b.push().t(s * 1.75, 0.1, 0).box(0.24, 0.2, 3.74, 0x9a6a43, 0.06).pop(); b.push().t(0, 0.1, s * 1.75).box(3.74, 0.2, 0.24, 0x9a6a43, 0.06).pop(); }
    }, { castShadow: false }, 0);
    this.arrow = A.custom('arrow', b => {
      b.push().t(0, 0.35, 0).rx(Math.PI).cone(0.38, 0.6, 0xffc93c, 4, { flat: true }).pop();
      b.push().t(0, 0.95, 0).box(0.26, 0.7, 0.26, 0xffc93c, 0.06).pop();
    }, { unlit: false });
    this.dot = A.custom('dot', b => b.disc(0.13, 0xffffff, 10), { unlit: true, transparent: true });
    this.ring = A.custom('ring', b => b.torus(0.75, 0.06, 0xffffff, 24, 6), { unlit: true, transparent: true });
    this.confetti = A.custom('confetti', b => b.box(0.12, 0.02, 0.08, 0xffffff), { unlit: true });
    this.shadowBlob = A.custom('blob', b => b.disc(0.4, 0x000000, 14), { unlit: true, transparent: true });

    // border trees & hills
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * Math.PI * 2;
      const rx = 62 + R() * 8, rz = 30 + R() * 6;
      const x = 22 + Math.cos(a) * rx * (Math.cos(a) < 0 ? 1.27 : 1.85), z = -2 + Math.sin(a) * rz;
      const id = R() < 0.25 ? 'tree_pine' : R() < 0.5 ? 'tree_round2' : 'tree_round', ry = R() * 6, s = 0.9 + R() * 0.6;
      if ((x < 0 || x > 100) && z > 6 && z < 18) continue; // keep the roads into the village free
      if (x > RIVER.x0 - 2 && x < RIVER.x1 + 2) continue;
      add(id, x, z, ry, s);
    }
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, hx = 22 + Math.cos(a) * (Math.cos(a) < 0 ? 100 : 142); if (hx > RIVER.x0 - 9 && hx < RIVER.x1 + 9) continue; add('hill', hx, -2 + Math.sin(a) * 44, R() * 6, 1.2 + R() * 0.6); }
    // pond decor
    for (let i = 0; i < 6; i++) { const a = R() * 6.28; add('lily', -22 + Math.cos(a) * R() * 3.5, -11 + Math.sin(a) * R() * 2.4, R() * 6, 0.9, 0.08); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + R(); add('cattail', -22 + Math.cos(a) * 5.1, -11 + Math.sin(a) * 3.8, R() * 6); }
    // scattered nature that avoids the play area rows
    const busy = (x, z) => (z > 7 && z < 12) || (x > RIVER.x0 - 1.5 && x < RIVER.x1 + 1.5) || (x > -53 && x < 128 && z > -15 && z < 7.5) || Math.abs(x - 46.8) < 2.5 || Math.hypot((x + 22) / 1.0, (z + 11) / 0.75) < 6 || (Math.abs(x - 1.5) < 4 && z > 11 && z < 20); // last one: the big wheel
    let placed = 0;
    for (let i = 0; i < 1700 && placed < 400; i++) {
      const x = -56 + R() * 198, z = -26 + R() * 46;
      if (busy(x, z)) continue;
      const k = R();
      add(k < 0.45 ? 'grass_tuft' : k < 0.6 ? 'flowers_a' : k < 0.72 ? 'flowers_b' : k < 0.8 ? 'flowers_c' : k < 0.88 ? 'bush' : k < 0.93 ? 'rock' : k < 0.96 ? 'bush_flower' : 'tree_round', x, z, R() * 6, 0.8 + R() * 0.5);
      placed++;
    }
    // grass tufts inside the farm between things
    for (let i = 0; i < 270; i++) {
      const x = -52 + R() * 178, z = -14 + R() * 21; if ((x > RIVER.x0 - 2.5 && x < RIVER.x1 + 2.5) || Math.abs(x - 46.8) < 2.4 || Math.hypot(x + 22, (z + 11) / 0.75) < 5.6) continue;
      if (Math.abs(z - 2.6) < 1.2 || Math.abs(z + 5.2) < 1.2) continue;
      let ok = true;
      for (const p of PLACES) if (Math.abs(x - p.x) < 3.3 && Math.abs(z - p.z) < 4.5) { ok = false; break; }
      if (ok) add(R() < 0.8 ? 'grass_tuft' : 'flowers_a', x, z, R() * 6, 0.7 + R() * 0.5);
    }
    // gate, lamps along the road, mailbox
    add('gate', -54, 9.6, Math.PI / 2);
    for (let x = -46; x <= 70; x += 8) add('lamp', x, 11.9);
    this.lampPos = []; for (let x = -46; x < 70; x += 8) this.lampPos.push(x); // each begins a string of flags to the next lamp
    for (let x = 101; x <= 133; x += 8) { add('lamp', x, 11.9); if (x < 133) this.lampPos.push(x); }
    // reeds and lilies along the river, the old tea garden and mango trees behind the farm
    for (let i = 0; i < 34; i++) { const west = i % 2, z = -27 + i * 1.6 + R(); if (Math.abs(z - 2.6) > 2 && Math.abs(z - 9.6) > 2.4) add('cattail', west ? RIVER.x0 + R() * 0.5 : RIVER.x1 - R() * 0.5, z, R() * 6, 0.9 + R() * 0.3); if (i % 4 === 0) add('lily', west ? 81 + R() : 95 - R(), z + 1, R() * 6, 1, 0.1); }
    for (let row = 0; row < 7; row++) for (let i = 0; i < 8; i++) add('crop_tea_leaf_2', 129.2 + row * 1.5, -14.5 + i * 2 + (row % 2) * 0.6, R() * 6, 1.25 + R() * 0.2);
    for (const [x, z] of [[100.5, -13], [125, -14.5], [114.5, 13.5], [106, 14.5], [124, 14.2]]) add('crop_mango_2', x, z, R() * 6, 1.9 + R() * 0.3);
    // seasonal decoration
    if (this.season === 'winter') { add('xmas_tree', -16.5, 12.6); }
    if (this.season === 'autumn') for (let x = -18; x <= 66; x += 12) add('pumpkin_lantern', x + 2, 12.2, R() - 0.5);
    // fence that closes the east until the bridge is bought
    this.eastFence = []; for (let z = -14; z <= 11.5; z += 2) this.eastFence.push(mat4.compose(mat4.create(), 45, 0, z, Math.PI / 2));
    add('mailbox', -14.8, 2.0, 0.3); add('signpost', -16, 7.6, 0.4); add('scarecrow', -9.6, 1.6, -0.3, 0.8);
    add('hay_bale', -15.6, -5, 0.4); add('hay_bale', -14.6, -5.4, 1.2); add('barrel', -18.8, 3.4); add('crate', -18, 3.8, 0.5);
    add('well', 25, -14, 0.2); add('bench', -3, 12.3, 0); add('bench', 13, 12.3, 0); add('bench', 110, 12.4, 0);
    add('log', 27, 1.6, 0.8); add('stump', 30, -4); add('mushroom', 29, -3.4); add('tree_apple', -54.5, 1, 0.4); add('tree_apple', -54, -6.5, 1.9);
    // pen fences (static per pen, drawn only when open)
    for (const p of this.places) if (p.def.kind === 'pen') {
      p.fences = [];
      const [x0, z0, x1, z1] = p.yard;
      for (let x = x0 + 1; x < x1; x += 2) {
        p.fences.push(mat4.compose(mat4.create(), x, 0, z1, 0));
        if (Math.abs(x - p.def.x) > 1.4) p.fences.push(mat4.compose(mat4.create(), x, 0, z0, 0));
      }
      for (let z = z0 + 1; z < z1; z += 2) { p.fences.push(mat4.compose(mat4.create(), x0, 0, z, Math.PI / 2)); p.fences.push(mat4.compose(mat4.create(), x1, 0, z, Math.PI / 2)); }
    }
  }

  // ----- helpers (farm boys) -----
  syncHelpers() {
    // home helpers first, then those across the river (S.hstacks keeps that order)
    const n = this.up('helpers'), want = [this.isOpen('helper_hut') ? 1 + n : 0, this.isOpen('island_hut') ? 1 + Math.floor(n / 2) : 0];
    for (const side of [0, 1]) for (let have = this.helpers.filter(h => h.side === side).length; have < want[side]; have++) {
      const hut = side ? PLACE.island_hut : PLACE.helper_hut, r = new RigInstance(this.A.rig('helper')), at = side ? this.helpers.length : have;
      r.x = hut.x + 1; r.z = hut.z + 2; const hs = (this._hsUsed ? null : (this.S.hstacks || [])[at]) || [];
      this.helpers.splice(at, 0, { rig: r, side, stack: hs.slice(), state: 'idle', wait: have * 0.7 });
    }
    this._hsUsed = true;
  }
  get helperCap() { return 4 + this.up('hcap') * 2; }

  // ----- missions -----
  nextMission(advance) {
    const S = this.S;
    if (advance) S.missionN++;
    const n = S.missionN;
    const T = [
      { type: 'harvest', n: 6, text: 'Pick 6 carrots', icon: 'carrot', target: 'field_carrot' },
      { type: 'stock', item: 'carrot', n: 6, text: 'Put carrots on the stall', icon: 'carrot', target: 'stall_carrot' },
      { type: 'money', n: 12, text: 'Collect 12 coins', icon: 'coin', target: 'stall_carrot' },
    ];
    let m;
    if (n < T.length) m = { ...T[n] };
    else {
      const pads = this.places.filter(p => this.padVisible(p)).sort((a, b) => a.def.cost - b.def.cost);
      if ((n % 2 === 1 || !pads.length) && n > 3) {
        const items = this.places.filter(p => p.def.kind === 'stall' && this.isOpen(p.def.id)).map(p => p.def.item);
        const item = items[n % items.length];
        const k = 10 + Math.min(40, n * 2);
        m = { type: 'sell', item, n: k, icon: item, target: 'stall_' + item };
      } else if (pads.length) {
        const p = pads[0];
        m = { type: 'unlock', id: p.def.id, n: 1, icon: placeIcon(p.def), target: p.def.id };
      } else m = { type: 'sell', item: 'carrot', n: 50, icon: 'carrot', target: 'stall_carrot' };
    }
    m.base = this.missionCounter(m);
    m.reward = Math.max(5, Math.round(10 + n * n * 3));
    m.gems = n >= 3 && n % 3 === 0 ? 2 : 0;
    S.mission = m;
    this.updateMissionUI();
  }
  missionText(m) {
    if (m.type === 'harvest') return t('Pick {0} carrots', m.n);
    if (m.type === 'stock') return t('Put carrots on the stall');
    if (m.type === 'money') return t('Collect {0} coins', m.n);
    if (m.type === 'sell') return t('Sell {0} {1}', m.n, t(ITEMS[m.item].name).toLowerCase());
    if (m.type === 'unlock') return t('Unlock: {0}', placeName(PLACE[m.id]));
    return m.text || '';
  }
  missionCounter(m) {
    const st = this.S.stats;
    if (m.type === 'harvest') return st.harvest;
    if (m.type === 'stock') return st.stocked || 0;
    if (m.type === 'money') return st.earned || 0;
    if (m.type === 'sell') return st.sold[m.item] || 0;
    return 0;
  }
  missionProgress() {
    const m = this.S.mission; if (!m) return 0;
    if (m.type === 'unlock') return this.isOpen(m.id) ? 1 : 0;
    return Math.min(m.n, this.missionCounter(m) - m.base);
  }
  updateMissionUI() {
    const m = this.S.mission;
    if (this.ui) this.ui.setMission(m ? { icon: m.icon, text: this.missionText(m), done: this.missionProgress(), goal: m.n } : null);
  }
  checkMission() {
    const m = this.S.mission; if (!m) return;
    const d = this.missionProgress();
    if (d !== this._lastMp) { this._lastMp = d; this.updateMissionUI(); }
    if (d >= m.n) {
      this.S.money += m.reward; this.S.gems += m.gems;
      this.ui.toast(m.gems ? t('Mission done! +{0} coins +{1} gems', m.reward, m.gems) : t('Mission done! +{0} coins', m.reward));
      this.audio.play('levelup');
      this.addXp(5 + this.S.missionN * 2);
      this.nextMission(true);
    }
  }

  addXp(n) {
    const S = this.S;
    S.xp += n;
    while (S.xp >= xpForLevel(S.level)) {
      S.xp -= xpForLevel(S.level); S.level++;
      const g = 2 + Math.floor(S.level / 3);
      S.gems += g;
      this.audio.play('levelup');
      this.ui.showLevelUp(S.level, t('+{0} gems', g), () => {});
    }
  }

  // ----- player -----
  updatePlayer(dt, move) {
    if (this.updateRide(dt)) return;
    const p = this.player;
    const sp = this.speed * (this.bootT > 0 ? 1.5 : 1);
    if (this.reveal) move = { x: 0, y: 0 };
    const tx = move.x * sp, tz = move.y * sp;
    p.vx = damp(p.vx, tx, 14, dt); p.vz = damp(p.vz, tz, 14, dt);
    let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
    [nx, nz] = this.collide(nx, nz, 0.35);
    const east = this.isOpen('bridge');
    nx = sideOf(p.x) ? clamp(nx, RIVER.x1 + 1, EAST_EDGE) : clamp(nx, -52, east ? RIVER.x0 - 1 : 44.4); nz = clamp(nz, -15, 11.5);
    if (east && nz < 8 && Math.abs(nz - 2.6) > 1.1 && Math.abs(nx - 46.8) < 1.6) nx = p.x < 46.8 ? 45.2 : 48.4; // stream, cross on the bridge
    p.x = nx; p.z = nz;
    const v = Math.hypot(p.vx, p.vz);
    if (v > 0.3) p.rot = angleLerp(p.rot, Math.atan2(p.vx, p.vz), 1 - Math.exp(-14 * dt));
    const r = p.rig;
    r.x = p.x; r.z = p.z; r.rot = p.rot; r.speed = clamp(v / 4.5, 0, 1); r.carry = p.stack.length > 0;
    r.update(dt);
    if (v > 1 && (this._stepT = (this._stepT || 0) - dt) < 0) { this._stepT = 0.32; this.audio.play('step'); if (!this.S.lowGfx) this.puffs.push({ x: p.x - Math.sin(p.rot) * 0.3, z: p.z - Math.cos(p.rot) * 0.3, t: 0, s: 0.6 + Math.random() * 0.4 }); }
  }
  collide(x, z, rad) {
    const solid = this.places.filter(p => p.block && p.pop >= 0.5).map(p => p.block).concat(this.lifeBlocks());
    for (const [x0, z0, x1, z1] of solid) {
      const cx = clamp(x, x0, x1), cz = clamp(z, z0, z1);
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
      if (d < rad) {
        if (d > 1e-4) { x = cx + dx / d * rad; z = cz + dz / d * rad; }
        else { const l = x - x0, r_ = x1 - x, t = z - z0, b = z1 - z, mn = Math.min(l, r_, t, b);
          if (mn === l) x = x0 - rad; else if (mn === r_) x = x1 + rad; else if (mn === t) z = z0 - rad; else z = z1 + rad; }
      }
    }
    return [x, z];
  }

  // stack anchor in world space (in front of the chest)
  stackPos(rig, i, out = [0, 0, 0]) {
    const s = Math.sin(rig.rot), c = Math.cos(rig.rot);
    out[0] = rig.x + s * 0.42; out[2] = rig.z + c * 0.42; out[1] = 0.55 + i * 0.17 + Math.abs(Math.sin(rig.phase)) * 0.04 * rig.speed;
    return out;
  }

  fly(item, from, to, dur = 0.35, onDone = null, arc = 1.2) {
    this.flyers.push({ mesh: this.A.mesh('item_' + item), item, from: from.slice(), to, t: 0, dur, onDone, arc });
  }

  interact(dt) {
    if (this.visit || this.ride) return; // look, do not take
    const p = this.player, S = this.S;
    p.tick -= dt;
    const near = (pt, r) => pt && Math.hypot(p.x - pt[0], p.z - pt[1]) < r;
    // pads
    let onPad = null;
    for (const pl of this.places) if (pl.pad && this.padVisible(pl) && near(pl.pad, 1.15)) onPad = pl;
    if (onPad) {
      p.padT += dt;
      const id = onPad.def.id, cost = onPad.def.cost, paid = S.paid[id] || 0;
      if (p.padT > 0.35 && S.money > 0) {
        const step = Math.max(1, Math.ceil(cost * dt / 1.4));
        const pay = Math.min(step, S.money, cost - paid);
        S.money -= pay; S.paid[id] = paid + pay;
        if ((this._coinSfx = (this._coinSfx || 0) - dt) < 0) { this._coinSfx = 0.07; this.audio.play('coin', { n: (paid / cost) * 10 }); this.fly('coin', this.stackPos(p.rig, 0), [onPad.pad[0], 0.1, onPad.pad[1]], 0.3); }
        if (S.paid[id] >= cost) this.unlock(onPad);
      }
    } else p.padT = 0;
    if (p.tick > 0) return;
    // harvest ripe plants (several per tick)
    let did = false;
    for (const f of this.places) {
      if (f.def.kind !== 'field' || f.pop < 1) continue;
      if (Math.abs(p.x - f.def.x) > 2.6 || Math.abs(p.z - f.def.z) > 2.6) continue;
      for (const pl of f.plants) {
        if (p.stack.length >= this.cap) break;
        const grow = CROPS[f.def.crop].grow * this.growMul(f.def.crop);
        if (pl.t >= grow && Math.hypot(p.x - pl.x, p.z - pl.z) < 1.05) {
          pl.t = 0; pl.bump = 1;
          const item = f.def.crop;
          this.fly(item, [pl.x, 0.3, pl.z], () => this.stackPos(p.rig, p.stack.length - 1), 0.3);
          p.stack.push(item); S.stats.harvest++; this.stormPick(item);
          this.audio.play('pop', { n: p.stack.length });
          did = true;
        }
      }
    }
    // stalls: drop matching items behind the counter
    for (const s of this.places) {
      if (s.def.kind !== 'stall' || s.pop < 1) continue;
      if (near(s.drop, 1.25) && s.stock < this.stallMax) {
        const i = p.stack.lastIndexOf(s.def.item);
        if (i >= 0) {
          const from = this.stackPos(p.rig, i);
          p.stack.splice(i, 1); s.stock++; S.stats.stocked = (S.stats.stocked || 0) + 1;
          const k = s.stock - 1;
          this.fly(s.def.item, from, this.stallSlot(s, k), 0.3);
          this.audio.play('drop', { n: s.stock }); did = true;
        }
      }
      if (s.coins > 0 && near(s.coinAt, 1.35)) this.collectCoins(s);
    }
    // pens/workshops: feed in, take out
    for (const w of this.places) {
      if ((w.def.kind !== 'pen' && w.def.kind !== 'workshop') || w.pop < 1) continue;
      const input = w.def.kind === 'pen' ? w.def.feed : w.def.in;
      if (near(w.inAt, 1.3) && w.inp < PALLET_MAX) {
        const i = p.stack.lastIndexOf(input);
        if (i >= 0) { const from = this.stackPos(p.rig, i); p.stack.splice(i, 1); w.inp++; this.fly(input, from, this.palletSlot(w.inAt, w.inp - 1), 0.3); this.audio.play('drop'); did = true; }
      }
      if (w.def.in2 && near(w.inAt2, 1.3) && w.inp2 < PALLET_MAX) {
        const i = p.stack.lastIndexOf(w.def.in2);
        if (i >= 0) { const from = this.stackPos(p.rig, i); p.stack.splice(i, 1); w.inp2++; this.fly(w.def.in2, from, this.palletSlot(w.inAt2, w.inp2 - 1), 0.3); this.audio.play('drop'); did = true; }
      }
      if (near(w.outAt, 1.3) && w.out > 0 && p.stack.length < this.cap) {
        w.out--; p.stack.push(w.def.out);
        this.fly(w.def.out, this.palletSlot(w.outAt, w.out), () => this.stackPos(p.rig, p.stack.length - 1), 0.3);
        this.audio.play('pop', { n: p.stack.length }); did = true;
      }
    }
    for (const w of this.places) {
      if (w.def.kind !== 'source' || w.pop < 1) continue;
      if (near(w.outAt, 1.3) && w.out > 0 && p.stack.length < this.cap) {
        w.out--; p.stack.push(w.def.out);
        this.fly(w.def.out, this.palletSlot(w.outAt, w.out), () => this.stackPos(p.rig, p.stack.length - 1), 0.3);
        this.audio.play('pop', { n: p.stack.length }); did = true;
      }
    }
    const cb = this.byId.cashier;
    if (cb && cb.pop >= 1 && cb.coins > 0 && near(cb.coinAt, 1.5)) this.collectCoins(cb);
    // truck order
    const tr = this.byId.truck;
    if (tr && tr.pop >= 1 && tr.order && tr.away <= 0 && near(tr.drop, 1.5)) {
      for (const o of tr.order.items) {
        if (o.have >= o.n) continue;
        const i = p.stack.lastIndexOf(o.item);
        if (i >= 0) { const from = this.stackPos(p.rig, i); p.stack.splice(i, 1); o.have++; this.fly(o.item, from, [tr.def.x - 0.6, 1.1, tr.def.z], 0.35); this.audio.play('drop'); did = true; break; }
      }
      if (tr.order.items.every(o => o.have >= o.n)) this.finishOrder(tr);
    }
    p.tick = did ? 0.085 : 0.05;
  }

  collectCoins(s) {
    const v = s.coins; s.coins = 0;
    this.S.money += v; this.S.stats.earned = (this.S.stats.earned || 0) + v;
    this.audio.play('cash');
    const n = Math.min(8, Math.ceil(v / 4));
    for (let i = 0; i < n; i++) {
      const pt = this.r.project(s.coinAt[0], 0.3, s.coinAt[1]);
      setTimeout(() => this.ui.flyIcon(pt.x + (Math.random() - 0.5) * 30, pt.y + (Math.random() - 0.5) * 20, 'coin', 'money'), i * 40);
    }
    const pt = this.r.project(this.player.x, 2.0, this.player.z);
    this.ui.floatText(pt.x, pt.y, '+' + v, 'coin');
  }

  stallSlot(s, k) {
    const col = k % 4, row = Math.floor(k / 4) % 3, lay = Math.floor(k / 12);
    return [s.def.x - 0.75 + col * 0.5, 0.97 + lay * 0.16, s.def.z + 0.66 - row * 0.26];
  }
  palletSlot(at, k) {
    const col = k % 2, row = Math.floor(k / 2) % 2, lay = Math.floor(k / 4);
    return [at[0] - 0.22 + col * 0.44, 0.16 + lay * 0.18, at[1] - 0.22 + row * 0.44];
  }

  unlock(pl) {
    const S = this.S, id = pl.def.id;
    S.unlocked[id] = true; S.stats.unlocks++;
    pl.pop = 0.001;
    this.audio.play('unlock');
    this.burst(pl.def.x, 1.2, pl.def.z, 40);
    const far = pl.def.kind === 'bridge' || pl.def.kind === 'ferry', fx = far ? (pl.def.kind === 'ferry' ? 104 : 54) : pl.def.x, fz = far ? 0 : pl.def.z;
    if (Math.hypot(fx - this.player.x, fz - this.player.z) > 4 || far) { this.reveal = { x: fx, z: fz, t: 0, dur: far ? 3.4 : 2.2 }; this.audio.play('whoosh_cam'); }
    this.ui.flash && this.ui.flash('unlock');
    this.addXp(10 + Math.round(Math.sqrt(pl.def.cost) * 2));
    this.ui.toast(t('{0} unlocked!', placeName(pl.def)));
    if (pl.def.kind === 'hut') this.syncHelpers();
    if (pl.def.kind === 'truck') this.newOrder(pl);
    if (pl.def.kind === 'field') for (const q of pl.plants) q.t = 99;
    this.save();
  }

  burst(x, y, z, n) {
    const C = [[1, 0.79, 0.24], [0.25, 0.72, 0.69], [1, 0.56, 0.64], [0.7, 0.6, 0.95], [1, 1, 1]];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, sp = 2 + Math.random() * 4;
      this.parts.push({ x, y, z, vx: Math.cos(a) * sp, vy: 4 + Math.random() * 5, vz: Math.sin(a) * sp, life: 1.4 + Math.random(), rx: Math.random() * 6, rz: Math.random() * 6, c: C[i % C.length] });
    }
  }

  // ----- truck orders -----
  newOrder(tr) {
    const items = this.places.filter(p => p.def.kind === 'stall' && this.isOpen(p.def.id)).map(p => p.def.item);
    const pick = items.sort(() => Math.random() - 0.5).slice(0, Math.min(3, 1 + Math.floor(this.S.level / 6)));
    const order = { items: pick.map(it => ({ item: it, n: 4 + Math.floor(Math.random() * 6) + Math.floor(this.S.level / 3), have: 0 })) };
    order.coins = order.items.reduce((s, o) => s + o.n * this.price(o.item), 0) * 2;
    order.gems = 2 + Math.floor(this.S.level / 8);
    order.giver = ORDER_GIVERS[Math.floor(Math.random() * ORDER_GIVERS.length)];
    tr.order = order;
  }
  finishOrder(tr) {
    const o = tr.order;
    this.S.money += o.coins; this.S.gems += o.gems; this.S.stats.earned = (this.S.stats.earned || 0) + o.coins;
    this.ui.toast(t('{0} is happy! +{1} coins +{2} gems', t(o.giver || 'Mitu'), o.coins, o.gems));
    this.audio.play('moo');
    this.addXp(20);
    tr.order = null; tr.away = 25; tr.drive = 0.0001;
  }

  // ----- villagers -----
  spawnVillager() {
    const stalls = this.places.filter(p => p.def.kind === 'stall' && p.pop >= 1 && p.queue.length < 3);
    if (!stalls.length) return;
    stalls.sort((a, b) => a.queue.length - b.queue.length + (Math.random() - 0.5) * 1.5);
    const s = stalls[0], learning = !this.S.dadi.done;
    if (learning && !s.stock) return; // tutorial: nobody queues (and leaves sad) before there is something to buy
    const rig = new RigInstance(this.A.rig(VILLAGERS[Math.floor(Math.random() * VILLAGERS.length)]));
    const isle = sideOf(s.def.x) === 1, fromLeft = !isle && (learning || Math.random() < 0.6), east = isle ? SHOPPERS_FROM : 77;
    rig.x = learning ? -24 : fromLeft ? this.westEdge : east; // farther out only when the player could see them appear; tutorial: start just off screen, so the first sale comes quickly
    rig.z = 9.2 + Math.random() * 0.8; rig.rot = fromLeft ? Math.PI / 2 : -Math.PI / 2;
    const lvl = this.S.level;
    const v = { waited: 0, rig, stall: s, want: 1 + Math.floor(Math.random() * Math.min(4, 1 + lvl / 3)), got: 0, state: 'walk', wait: 0, t: 0, exitX: isle ? east : fromLeft ? 77 : -60, speed: 2.3 + Math.random() * 0.6 };
    v.path = [[s.def.x + (fromLeft ? -0.4 : 0.4), rig.z]];
    s.queue.push(v);
    this.villagers.push(v);
  }
  // shoppers come and go just outside the player's view on the west side, so the walk is never longer than needed
  get westEdge() { return clamp(this.player.x - 24, -58, -32); }
  queueSpot(s, i) { return [s.def.x, s.def.z + 1.75 + i * 0.95]; }

  updateVillagers(dt) {
    for (const v of this.villagers) {
      const r = v.rig;
      let target = null;
      if (v.state === 'walk') {
        target = v.path[0];
        if (!target) { const i = v.stall.queue.indexOf(v); target = this.queueSpot(v.stall, i); if (this.reach(v, target, dt)) { v.state = 'queue'; } }
        else if (this.reach(v, target, dt)) v.path.shift();
      } else if (v.state === 'queue') {
        const s = v.stall, i = s.queue.indexOf(v);
        if (s.stock === 0 || i > 0) v.waited += dt;
        if (v.waited > PATIENCE_S && v.got === 0) { // gave up: walks away sad
          s.queue.splice(i, 1); v.state = 'leave'; v.sad = 2.5; this.audio.play('sad');
          v.path = [[r.x, 9.6 + Math.random() * 0.6], [v.exitX, 9.6 + Math.random() * 0.6]]; continue;
        }
        const spot = this.queueSpot(s, i);
        if (!this.reach(v, spot, dt)) continue;
        r.rot = angleLerp(r.rot, Math.PI, 1 - Math.exp(-10 * dt));
        if (i === 0) {
          v.t -= dt;
          if (v.t <= 0 && s.stock > 0 && v.got < v.want) {
            s.stock--; v.got++; v.t = 0.32 / (1 + this.up('service') * 0.3);
            this.fly(s.def.item, this.stallSlot(s, s.stock), [r.x, 0.9, r.z], 0.3);
            this.audio.play('pop', { n: v.got + 3 });
          }
          if (v.got >= v.want || (v.got > 0 && v.waited > PATIENCE_S)) {
            v.want = v.got;
            let pay = v.want * this.price(s.def.item);
            if (v.waited < 8) { pay = Math.ceil(pay * 1.2); v.tip = true; this.audio.play('tip'); }
            s.coins += pay;
            const st = this.S.stats; st.sold[s.def.item] = (st.sold[s.def.item] || 0) + v.want; st.soldAll += v.want; this.onSold(s.def.item, v.want);
            this.addXp(v.want);
            for (let k = 0; k < Math.min(5, v.want + 1); k++) this.fly('coin', [r.x, 1, r.z], [s.coinAt[0] + (Math.random() - 0.5) * 0.4, 0.1, s.coinAt[1] + (Math.random() - 0.5) * 0.4], 0.35 + k * 0.05);
            this.audio.play('happy');
            s.queue.shift();
            v.state = 'leave'; v.happy = 1.5; v.path = [[r.x, 9.6 + Math.random() * 0.6], [v.exitX, 9.6 + Math.random() * 0.6]];
          }
        }
      } else if (v.state === 'leave') {
        target = v.path[0];
        if (!target || r.x < this.westEdge) v.dead = true;
        else if (this.reach(v, target, dt)) v.path.shift();
      }
      if (v.happy) v.happy = Math.max(0, v.happy - dt);
      if (v.sad) v.sad = Math.max(0, v.sad - dt);
    }
    this.villagers = this.villagers.filter(v => !v.dead);
  }
  // move an agent toward a point; true when arrived
  reach(a, pt, dt, speed) {
    const r = a.rig, sp = speed || a.speed || 2.5;
    const dx = pt[0] - r.x, dz = pt[1] - r.z, d = Math.hypot(dx, dz);
    if (d < 0.08) { r.speed = damp(r.speed, 0, 10, dt); return true; }
    const st = Math.min(d, sp * dt);
    r.x += dx / d * st; r.z += dz / d * st;
    r.rot = angleLerp(r.rot, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt));
    r.speed = damp(r.speed, clamp(sp / 4, 0.4, 1), 10, dt);
    return false;
  }

  // ----- helpers AI: take from where items are, bring where they are needed -----
  findJob(h) {
    const jobs = [];
    const open = this.places.filter(p => p.pop >= 1 && sideOf(p.def.x) === h.side);
    const sinks = [];
    for (const p of open) {
      if (p.def.kind === 'stall' && p.stock < 6) sinks.push({ p, item: p.def.item, at: p.drop, need: this.stallMax - p.stock, prio: 6 - p.stock + p.queue.length * 2 });
      if ((p.def.kind === 'pen' || p.def.kind === 'workshop') && p.inp < 4) sinks.push({ p, item: p.def.kind === 'pen' ? p.def.feed : p.def.in, at: p.inAt, need: PALLET_MAX - p.inp, prio: 3 - p.inp });
      if (p.def.in2 && p.inp2 < 4) sinks.push({ p, item: p.def.in2, at: p.inAt2, second: true, need: PALLET_MAX - p.inp2, prio: 3 - p.inp2 });
    }
    for (const s of sinks) {
      for (const src of open) {
        if (src.def.kind === 'field' && src.def.crop === s.item) {
          const grow = CROPS[src.def.crop].grow * this.growMul(src.def.crop);
          const ripe = src.plants.filter(q => q.t >= grow && !q.claimed).length;
          if (ripe >= 2) jobs.push({ src, sink: s, prio: s.prio + ripe });
        } else if ((src.def.kind === 'pen' || src.def.kind === 'workshop' || src.def.kind === 'source') && src.def.out === s.item && src.out >= 2) jobs.push({ src, sink: s, prio: s.prio + src.out });
      }
    }
    jobs.sort((a, b) => b.prio - a.prio);
    // avoid two helpers on the same sink
    return jobs.find(j => !this.helpers.some(o => o !== h && o.job && o.job.sink.p === j.sink.p && o.job.sink.item === j.sink.item)) || null;
  }
  updateHelpers(dt) {
    for (const h of this.helpers) {
      const r = h.rig, hut = h.side ? PLACE.island_hut : PLACE.helper_hut;
      h.wait -= dt;
      if (h.state === 'idle') {
        if (h.wait <= 0) { h.job = this.findJob(h); h.wait = 0.8; if (h.job) h.state = 'toSrc'; }
        if (!h.job) this.reach(h, [hut.x + (this.helpers.filter(o => o.side === h.side).indexOf(h) - 1) * 0.8, hut.z + 2.2], dt, 2.2);
      } else if (h.state === 'toSrc') {
        const src = h.job.src;
        let pt;
        if (src.def.kind === 'field') {
          const grow = CROPS[src.def.crop].grow * this.growMul(src.def.crop);
          const q = src.plants.find(q => q.t >= grow);
          if (!q || h.stack.length >= this.helperCap) { h.state = h.stack.length ? 'toSink' : 'idle'; continue; }
          pt = [q.x, q.z + 0.1];
          if (this.reach(h, pt, dt, 2.6 + this.up('hcap') * 0.1)) {
            q.t = 0; q.bump = 1; h.stack.push(src.def.crop);
            this.fly(src.def.crop, [q.x, 0.3, q.z], () => this.stackPos(r, h.stack.length - 1), 0.25);
          }
        } else {
          pt = [src.outAt[0], src.outAt[1] + 0.6];
          if (this.reach(h, pt, dt, 2.6)) {
            if (h.wait <= 0) {
              if (src.out > 0 && h.stack.length < this.helperCap) { src.out--; h.stack.push(src.def.out); h.wait = 0.15; }
              else h.state = h.stack.length ? 'toSink' : 'idle';
            }
          }
        }
      } else if (h.state === 'toSink') {
        const s = h.job.sink;
        if (this.reach(h, [s.at[0], s.at[1] + (s.p.def.kind === 'stall' ? -0.2 : 0.6)], dt, 2.6) && h.wait <= 0) {
          const i = h.stack.lastIndexOf(s.item);
          const room = s.p.def.kind === 'stall' ? s.p.stock < this.stallMax : (s.second ? s.p.inp2 : s.p.inp) < PALLET_MAX;
          if (i >= 0 && room) {
            h.stack.splice(i, 1);
            if (s.p.def.kind === 'stall') { s.p.stock++; this.fly(s.item, this.stackPos(r, i), this.stallSlot(s.p, s.p.stock - 1), 0.25); }
            else if (s.second) { s.p.inp2++; this.fly(s.item, this.stackPos(r, i), this.palletSlot(s.p.inAt2, s.p.inp2 - 1), 0.25); }
            else { s.p.inp++; this.fly(s.item, this.stackPos(r, i), this.palletSlot(s.p.inAt, s.p.inp - 1), 0.25); }
            h.wait = 0.12;
          } else if (i >= 0) { h.wait = 0.6; } // sink full: wait, keep the items
          else { h.state = 'idle'; h.job = null; }
        }
      }
      r.carry = h.stack.length > 0;
      r.update(dt);
    }
  }

  // ----- production -----
  updateProduction(dt) {
    for (const p of this.places) {
      if (p.pop < 1) continue;
      const d = p.def;
      if (d.kind === 'field') {
        const grow = CROPS[d.crop].grow * this.growMul(d.crop), step = dt * this.growSpeed();
        for (const q of p.plants) {
          const was = q.t < grow; q.t += step; q.bump = Math.max(0, q.bump - dt * 3);
          if (was && q.t >= grow && !this.S.lowGfx && Math.abs(q.x - this.player.x) < 25) this.parts.push({ sparkle: true, x: q.x, y: 0.9, z: q.z, life: 0.7, rx: Math.random() * 6 });
        }
      } else if (d.kind === 'pen' || d.kind === 'workshop') {
        const time = d.kind === 'pen' ? d.time / d.animals : d.time;
        if (p.inp > 0 && (!d.in2 || p.inp2 > 0) && p.out < PALLET_MAX) {
          p.work += dt;
          if (p.work >= time) {
            p.work = 0; p.inp--; if (d.in2) p.inp2--; p.out++;
            if (d.kind === 'pen') { const a = p.animals[Math.floor(Math.random() * p.animals.length)]; if (a) a.squash = 1; this.audio.play(d.animal === 'cow' ? 'moo' : d.animal === 'sheep' ? 'baa' : d.animal ? 'cluck' : 'buzz'); }
          }
        } else p.work = Math.max(0, p.work - dt * 0.5);
        if (d.kind === 'pen') for (const a of p.animals) {
          a.wait -= dt;
          if (a.wait <= 0) { const [x0, z0, x1, z1] = p.yard; a.tx = lerp(x0 + 0.8, x1 - 0.8, Math.random()); a.tz = lerp(z0 + 0.6, z1 - 0.6, Math.random()); a.wait = 2 + Math.random() * 4; }
          const pseudo = { rig: a };
          this.reach(pseudo, [a.tx, a.tz], dt, d.animal === 'cow' ? 0.8 : 1.1);
          a.update(dt);
        }
      } else if (d.kind === 'source') {
        if (p.out < PALLET_MAX) { p.work += dt; if (p.work >= d.time) { p.work = 0; p.out++; this.audio.play('splash'); } }
      } else if (d.kind === 'truck') {
        if (!p.order && p.away <= 0 && p.drive === 0) this.newOrder(p);
        if (p.away > 0) { p.away -= dt; if (p.away <= 0) { this.newOrder(p); p.drive = -1; } }
        if (p.drive > 0) p.drive = Math.min(1, p.drive + dt * 0.3);
        else if (p.drive < 0) p.drive = Math.min(0, p.drive + dt * 0.3);
      }
    }
  }

  // ----- main update -----
  update(dt, move) {
    this.time += dt;
    if (this.bootT > 0) this.bootT -= dt;
    if (this.rushT > 0) this.rushT -= dt;
    this.updatePlayer(dt, move);
    this.interact(dt);
    this.updateProduction(dt);
    this.spawnT -= dt * (this.rushT > 0 ? 2 : 1);
    const stalls = this.places.filter(p => p.def.kind === 'stall' && p.pop >= 1).length;
    if (this.spawnT <= 0) { if (this.villagers.length < 3 + Math.min(26, stalls * 2)) this.spawnVillager(); this.spawnT = Math.max(0.8, 4.2 - stalls * 0.3) * (0.7 + Math.random() * 0.6); }
    this.updateVillagers(dt);
    this.updateHelpers(dt);
    this.updateCashier(dt);
    this.updateWorld(dt);
    for (const p of this.places) if (p.pop > 0 && p.pop < 1) p.pop = Math.min(1, p.pop + dt * 1.6);
    // flyers
    for (const f of this.flyers) { f.t += dt / f.dur; if (f.t >= 1 && f.onDone) f.onDone(); }
    this.flyers = this.flyers.filter(f => f.t < 1);
    for (const q of this.parts) { if (q.sparkle) { q.y += dt * 0.8; q.rx += dt * 3; q.life -= dt; continue; } q.vy -= 14 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.02) { q.y = 0.02; q.vx *= 0.8; q.vz *= 0.8; q.vy = 0; } q.life -= dt; q.rx += dt * 6; }
    this.parts = this.parts.filter(q => q.life > 0);
    this.checkMission();
    this.updateDadi(dt);
    this.updateLife(dt);
    this.saveT += dt;
    if (this.saveT > 5) { this.saveT = 0; this.save(); }
    this.ui.setMoney(this.S.money); this.ui.setGems(this.S.gems); this.ui.setLevel(this.S.level, this.S.xp / xpForLevel(this.S.level));
    // camera
    const p = this.player, asp = this.r.canvas.clientWidth / Math.max(1, this.r.canvas.clientHeight);
    const dist = asp < 0.8 ? 1.7 : asp < 1.2 ? 1.3 : 0.95;
    let tx = p.x + p.vx * 0.25, tz = p.z + p.vz * 0.25, zoom = 1;
    const rv = this.reveal;
    if (rv) {
      rv.t += dt;
      const w = Math.min(1, rv.t / 0.6, (rv.dur - rv.t) / 0.6);
      const e = w * w * (3 - 2 * w);
      tx = lerp(tx, rv.x, e); tz = lerp(tz, rv.z, e); zoom = 1 + e * 0.12;
      if (rv.t >= rv.dur) this.reveal = null;
    }
    const c = this.cam, cs = rv ? 3.5 : 5;
    c.target[0] = damp(c.target[0], tx, cs, dt); c.target[2] = damp(c.target[2], tz, cs, dt); c.target[1] = 0.5;
    c.eye[0] = c.target[0]; c.eye[1] = 15.5 * dist * zoom; c.eye[2] = c.target[2] + 10.2 * dist * zoom;
  }

  // ----- drawing -----
  draw(dt) {
    const r = this.r, A = this.A, t = this.time;
    r.add(this.ground, mat4.identity(M));
    r.add(this.water, mat4.identity(M), [1, 1, 1, 1], [0.05 + Math.sin(t * 2) * 0.03, 0, 0, 0]);
    const low = this.S.lowGfx;
    const cx = this.cam.target[0], seen = x => Math.abs(x - cx) < 62; // the map is long: skip what the fog hides anyway
    for (const s of this.static) if ((!low || !s.small) && (s.big || seen(s.m[12]))) r.add(s.mesh, s.m);
    if (seen(RIVER.mid)) this.drawRiver(dt);
    if (!this.isOpen('bridge')) { const fm = A.mesh('fence_x'); for (const m of this.eastFence) r.add(fm, m); }
    for (let i = 0; i < this.S.decos.length && i < DECO_SLOTS.length; i++) { const [x, z] = DECO_SLOTS[i]; r.add(A.mesh(this.S.decos[i]), mat4.compose(M, x, 0, z, 0)); }
    this.drawLife();
    // walking dust
    const puff = A.mesh('puff');
    for (const q of this.puffs) r.add(puff, mat4.compose(M, q.x, 0.1 + q.t * 0.4, q.z, 0, q.s * (0.5 + q.t)), [1, 1, 1, Math.max(0, 1 - q.t * 1.6)]);
    this.drawWeather();
    // places
    for (const p of this.places) {
      const d = p.def; if (!seen(d.x)) continue;
      if (p.pop > 0) {
        const k = p.pop < 1 ? easeOutBack(p.pop) : 1;
        if (d.kind === 'field') {
          r.add(d.crop === 'rice' ? this.paddy : this.soil, mat4.compose(M, d.x, 0, d.z, 0, k));
          const grow = CROPS[d.crop].grow * this.growMul(d.crop);
          for (const q of p.plants) {
            const st = q.t >= grow ? 2 : q.t >= grow * 0.45 ? 1 : 0;
            const sk = k * (1 + q.bump * 0.3) * (st < 2 ? 0.75 + 0.25 * Math.min(1, q.t / grow) : 1 + Math.sin(t * 3 + q.rot) * 0.03);
            r.add(A.mesh(`crop_${d.crop}_${st}`), mat4.compose(M, q.x, 0.14, q.z, q.rot, sk), null, [0, 0.6, 0, 0]);
          }
        } else if (d.kind === 'stall') {
          r.add(A.mesh('stall'), mat4.compose(M, d.x, 0, d.z, 0, k));
          r.add(A.mesh('pallet'), mat4.compose(M, p.drop[0], 0, p.drop[1], 0, k * 0.8));
          const im = A.mesh('item_' + d.item);
          for (let i = 0; i < p.stock; i++) { const s = this.stallSlot(p, i); r.add(im, mat4.compose(M, s[0], s[1], s[2], 0.2 * ((i * 7) % 3 - 1), 0.9)); }
          this.drawCoins(p.coins, p.coinAt);
        } else if (d.kind === 'pen') {
          r.add(A.mesh(d.model), mat4.compose(M, p.house[0], 0, p.house[1], 0, k));
          if (p.pop >= 1) {
            const fm = A.mesh('fence_x');
            for (const m of p.fences) r.add(fm, m);
            for (const a of p.animals) a.draw(r);
            if (!d.animal) for (let i = 0; i < 5; i++) { const a = t * (1.3 + i * 0.2) + i * 1.3; r.add(A.mesh('bee'), mat4.compose(M, p.house[0] + Math.cos(a) * (1.6 + i * 0.25), 1.2 + Math.sin(a * 2.3) * 0.35, p.house[1] + 1.4 + Math.sin(a) * 1.3, -a)); }
          }
          this.drawPallet(p.inAt, p.inp, d.feed, 'trough');
          this.drawPallet(p.outAt, p.out, d.out);
        } else if (d.kind === 'workshop') {
          r.add(A.mesh(d.model), mat4.compose(M, d.x, 0, d.z, 0, k));
          if (d.model === 'mill') {
            p.t += dt * (p.inp > 0 ? 2.2 : 0.4);
            mat4.compose(M, d.x, 3.2 * k, d.z + 0.9 * k, 0, k, k, k, 0, p.t);
            r.add(A.mesh('mill_sails'), M);
          } else if (d.model === 'dhenki') { // the beam lifts and drops while there is rice to pound
            if (p.inp > 0 && p.out < PALLET_MAX) p.t += dt;
            const lift = Math.max(0, Math.sin(p.t * 5)) * 0.2;
            mat4.compose(M, d.x + 0.25 * k, 0.62 * k, d.z + 0.75 * k, 0, k, k, k, 0, -lift);
            r.add(A.mesh('dhenki_beam'), M);
          } else if (p.inp > 0) {
            p.t += dt;
            if (Math.random() < dt * 3) this.parts.push({ x: d.x + 1, y: 3.2, z: d.z - 0.8, vx: 0.2, vy: 1.2, vz: 0, life: 1.2, rx: 0, rz: 0, c: [0.95, 0.95, 0.95], smoke: true });
          }
          this.drawPallet(p.inAt, p.inp, d.in);
          if (d.in2) this.drawPallet(p.inAt2, p.inp2, d.in2);
          this.drawPallet(p.outAt, p.out, d.out);
        } else if (d.kind === 'source') {
          r.add(A.mesh(d.model), mat4.compose(M, d.x, 0, d.z, 0, k));
          this.drawPallet(p.outAt, p.out, d.out);
        } else if (d.kind === 'cashier') {
          r.add(A.mesh(d.model), mat4.compose(M, d.x, 0, d.z, 0, k * (1 + (this.cashBump || 0) * 0.15)));
          this.drawCoins(p.coins, p.coinAt);
        } else if (d.kind === 'bridge') {
          r.add(A.mesh('bridge'), mat4.compose(M, d.x, 0, 2.6, Math.PI / 2, k));
        } else if (d.kind === 'hut') {
          r.add(A.mesh('helper_hut'), mat4.compose(M, d.x, 0, d.z, 0, k));
        } else if (d.kind === 'truck') {
          const off = Math.sign(p.drive) * p.drive * p.drive * 40; // leaves to the east, comes back from the west
          const trot = p.drive ? Math.abs(Math.sin(t * 9)) * 0.06 : 0;
          const pull = Math.min(1, Math.abs(off) / 4), side = pull * pull * (3 - 2 * pull) * 3.2; // pulls out onto the road, clear of the stalls
          r.add(A.mesh('truck'), mat4.compose(M, d.x + off, trot, d.z + side, 0, k));
          this.drawPallet(p.drop, 0, null);
        }
      }
      if (p.pad && this.padVisible(p)) {
        const pulse = 1 + Math.sin(t * 4) * 0.03;
        r.add(A.mesh('pad'), mat4.compose(M, p.pad[0], 0.01, p.pad[1], 0, pulse));
        const frac = (this.S.paid[d.id] || 0) / d.cost;
        if (frac > 0) r.add(this.ring, mat4.compose(M, p.pad[0], 0.12, p.pad[1], 0, 0.6 + frac * 0.6), [1, 0.79, 0.24, 0.9]);
      }
    }
    // player + stack
    const pl = this.player;
    pl.rig.draw(r);
    this.drawStack(pl.rig, pl.stack);
    for (const h of this.helpers) { h.rig.draw(r); this.drawStack(h.rig, h.stack); }
    for (const v of this.villagers) { v.rig.draw(r); if (v.got) this.drawStack(v.rig, Array(Math.min(v.got, 6)).fill(v.stall.def.item)); }
    // flyers
    const tmp = [0, 0, 0];
    for (const f of this.flyers) {
      const to = typeof f.to === 'function' ? f.to() : f.to;
      const k = Math.min(1, f.t), e = k * k * (3 - 2 * k);
      tmp[0] = lerp(f.from[0], to[0], e); tmp[2] = lerp(f.from[2], to[2], e);
      tmp[1] = lerp(f.from[1], to[1], e) + Math.sin(Math.PI * k) * f.arc;
      r.add(f.mesh, mat4.compose(M, tmp[0], tmp[1], tmp[2], k * 6, 0.85 + Math.sin(Math.PI * k) * 0.25));
    }
    // particles
    for (const q of this.parts) {
      const a = Math.min(1, q.life);
      if (q.sparkle) { r.add(A.mesh('sparkle'), mat4.compose(M, q.x, q.y, q.z, q.rx, Math.min(1, q.life * 2)), [1, 1, 1, 1]); continue; }
      if (low && !q.smoke) continue;
      if (q.smoke) r.add(A.custom('smoke', b => b.ico(0.25, 0xffffff, 1), { transparent: true, unlit: true }), mat4.compose(M, q.x, q.y + (1.2 - q.life), q.z, 0, 0.6 + (1.2 - q.life)), [1, 1, 1, a * 0.6]);
      else r.add(this.confetti, mat4.compose(M, q.x, q.y, q.z, q.rx, 1, 1, 1, q.rz, q.rx * 0.7), [q.c[0], q.c[1], q.c[2], 1]);
    }
    // guide arrow to mission target
    const tgt = this.ride ? null : this.viaFerry(this.missionTarget());
    if (tgt && Math.hypot(tgt[0] - this.player.x, tgt[1] - this.player.z) > 2.8) {
      const bob = Math.sin(t * 5) * 0.25;
      r.add(this.arrow, mat4.compose(M, tgt[0], 2.4 + bob, tgt[1], t * 2));
      const dx = tgt[0] - pl.x, dz = tgt[1] - pl.z, d = Math.hypot(dx, dz);
      if (d > 3) for (let i = 1; i < Math.min(7, d / 1.2); i++) {
        const s = (i * 1.1 + ((t * 2) % 1.1)), x = pl.x + dx / d * s, z = pl.z + dz / d * s;
        r.add(this.dot, mat4.compose(M, x, 0.06, z, 0), [1, 1, 1, 0.75 * (1 - i / 7)]);
      }
    }
  }
  // ----- Dadi: tutorial and one-time tips (rules in dadi.js) -----
  canAfford(id) { return this.S.money >= upgradeCost(UPGRADES.find(u => u.id === id), this.up(id)); }
  updateDadi(dt) {
    const S = this.S, D = S.dadi, p = this.player;
    if (!D.done) {
      if (Math.hypot(p.vx, p.vz) > 0.5) D.moved = true;
      if (S.missionN >= TUTORIAL_MISSIONS) { this.dadiTip = { key: 'done', text: FINISHED, t: 8 }; this.endTutorial(); return; }
      const carrots = p.stack.filter(i => i === 'carrot').length;
      this._delivering = carrots >= BASKET || (carrots > 0 && !!this._delivering);
      const stall = this.byId.stall_carrot, m = S.mission, goal = m.type === 'unlock' ? PLACE[m.id] : null;
      const step = tutorialStep({ mission: S.missionN, moved: D.moved, touch: matchMedia('(pointer: coarse)').matches, carrots, delivering: this._delivering,
        stock: stall.stock, stallMax: this.stallMax, coins: stall.coins, money: S.money, cost: goal ? goal.cost : 0, paid: goal ? S.paid[m.id] || 0 : 0, place: goal ? placeName(goal) : '' });
      if (!this.dadiStep || this.dadiStep.key !== step.key) this.audio.play('tap');
      this.dadiStep = step;
      this.ui.say({ key: step.key, text: t(step.text, ...step.args), button: t('Skip'), onButton: () => this.endTutorial() });
      return;
    }
    // after the tutorial: one tip at a time, with a quiet gap between them
    if (this.dadiTip) {
      const tip = this.dadiTip; tip.t -= dt;
      if (tip.t > 0) this.ui.say({ key: tip.key, text: t(tip.text), button: t('OK'), onButton: () => { tip.t = 0; } });
      else { this.dadiTip = null; this.dadiGap = 12; this.ui.say(null); }
      return;
    }
    if ((this.dadiGap = (this.dadiGap ?? 6) - dt) > 0 || this.reveal || this.ui.modalOpen) return;
    const tip = nextTip(this, D.seen);
    if (tip) { D.seen[tip.id] = 1; this.dadiTip = { key: tip.id, text: tip.text, t: 8 }; this.audio.play('pop'); }
  }
  endTutorial() { this.S.dadi.done = true; this.dadiStep = null; this.ui.say(null); this.save(); }
  missionTarget() {
    const m = this.S.mission; if (!m || !m.target) return null;
    const p = this.byId[m.target]; if (!p) return null;
    if (this.dadiStep) { // during the tutorial the arrow points where Dadi says
      const f = this.byId.field_carrot.def, s = this.byId.stall_carrot;
      return { field: [f.x, f.z], drop: s.drop, coin: s.coinAt, pad: p.pad }[this.dadiStep.target] || null;
    }
    if (m.type === 'unlock') return p.pad;
    if (m.type === 'money') { const s = this.places.find(q => (q.def.kind === 'stall' || q.def.kind === 'cashier') && q.coins > 0); return s ? s.coinAt : null; }
    if (m.type === 'stock' || m.type === 'sell') {
      if (!this.player.stack.includes(p.def.item)) {
        const f = this.places.find(q => q.pop >= 1 && (q.def.crop === p.def.item || q.def.out === p.def.item));
        if (f) return f.def.kind === 'field' ? [f.def.x, f.def.z] : f.outAt;
      }
      return p.drop;
    }
    return p.pad || [p.def.x, p.def.z];
  }
  drawStack(rig, stack) {
    const tmp = [0, 0, 0];
    for (let i = 0; i < stack.length; i++) {
      this.stackPos(rig, i, tmp);
      const sway = Math.sin(rig.phase * 0.5 + i * 0.3) * 0.02 * i * rig.speed;
      this.r.add(this.A.mesh('item_' + stack[i]), mat4.compose(M, tmp[0] + sway * Math.cos(rig.rot), tmp[1], tmp[2] - sway * Math.sin(rig.rot), rig.rot, 0.85));
    }
  }
  drawPallet(at, n, item, model = 'pallet') {
    this.r.add(this.A.mesh(model), mat4.compose(M, at[0], 0, at[1], 0));
    if (!item) return;
    const im = this.A.mesh('item_' + item);
    for (let i = 0; i < n; i++) { const s = this.palletSlot(at, i); this.r.add(im, mat4.compose(M, s[0], s[1], s[2], (i % 3) * 0.3, 0.9)); }
  }
  drawCoins(v, at) {
    if (v <= 0) return;
    const n = Math.min(36, Math.ceil(v / 3)), cm = this.A.mesh('item_coin');
    for (let i = 0; i < n; i++) {
      const col = i % 3, row = Math.floor(i / 3) % 3, lay = Math.floor(i / 9);
      this.r.add(cm, mat4.compose(M, at[0] - 0.32 + col * 0.32, 0.03 + lay * 0.065, at[1] - 0.32 + row * 0.32, (i * 1.3) % 0.4));
    }
  }

  // world-anchored HTML labels
  labels() {
    const L = this.ui.labels, r = this.r, P = {};
    L.begin();
    for (const p of this.places) {
      const d = p.def;
      if (p.pad && this.padVisible(p)) {
        const q = r.project(p.pad[0], 0.3, p.pad[1], P);
        if (q.visible) L.price('pad_' + d.id, q.x, q.y, placeIcon(d), placeName(d), d.cost - (this.S.paid[d.id] || 0), (this.S.paid[d.id] || 0) / d.cost);
      }
      if (p.pop < 1) continue;
      if (d.kind === 'stall') {
        const q = r.project(p.drop[0], 0.9, p.drop[1], P);
        if (q.visible) L.tag('st_' + d.id, q.x, q.y, `${icon(d.item, 20)} ${p.stock}/${this.stallMax}`);
      }
      if (d.kind === 'pen' || d.kind === 'workshop') {
        const time = d.kind === 'pen' ? d.time / d.animals : d.time;
        const q = r.project(d.kind === 'pen' ? p.house[0] : d.x, d.kind === 'pen' ? 3.2 : 4.2, d.kind === 'pen' ? p.house[1] : d.z, P);
        if (q.visible && p.inp > 0) L.timer('tm_' + d.id, q.x, q.y, p.work / time, d.out);
        const a = r.project(p.inAt[0], 0.9, p.inAt[1], P);
        if (a.visible) L.tag('in_' + d.id, a.x, a.y, (d.in2 ? icon(d.in, 18) : '') + `${p.inp}/${PALLET_MAX}`);
        if (d.in2) { const c = r.project(p.inAt2[0], 0.9, p.inAt2[1], P); if (c.visible) L.tag('in2_' + d.id, c.x, c.y + 16, icon(d.in2, 18) + `${p.inp2}/${PALLET_MAX}`); }
      }
      if (d.kind === 'truck' && p.order && p.away <= 0 && p.drive === 0) {
        const q = r.project(d.x, 3.2, d.z, P);
        if (q.visible) L.tag('order', q.x, this.ui.clearOfMission(q.x, q.y), `<div class="ord"><span>${t(p.order.giver || 'Mitu')}:</span>` + p.order.items.map(o => `<span>${icon(o.item, 22)}${o.have}/${o.n}</span>`).join('') + '</div>');
      }
    }
    for (const v of this.villagers) {
      if (v.state === 'queue' || v.state === 'walk') {
        const q = r.project(v.rig.x, 2.0, v.rig.z, P);
        if (q.visible && v.state === 'queue') L.bubble('v' + this.villagers.indexOf(v) + v.exitX, q.x, q.y, v.stall.def.item, v.want - v.got, false, v.waited > PATIENCE_S * 0.6 ? 'sad' : undefined);
      } else if (v.happy > 0 || v.sad > 0) {
        const q = r.project(v.rig.x, 2.0, v.rig.z, P);
        if (q.visible) L.bubble('v' + this.villagers.indexOf(v) + v.exitX, q.x, q.y, 'heart', 0, true, v.sad > 0 ? 'sad' : v.tip ? 'tip' : undefined);
      }
    }
    this.lifeLabels(L, P);
    const p = this.player;
    if (p.stack.length >= this.cap) { const q = r.project(p.x, 1.0 + p.stack.length * 0.17 + 0.6, p.z, P); L.tag('max', q.x, q.y, t('MAX')); }
    L.end();
  }

  // ----- upgrades / boosts / offline -----
  upgradeList(refresh) {
    const list = UPGRADES.filter(u => !u.needs || this.isOpen(u.needs)).map(u => {
      const lv = this.up(u.id), cost = upgradeCost(u, lv), max = lv >= u.max;
      return { id: u.id, icon: u.icon, name: t(u.name), level: lv, maxLevel: u.max, desc: t(u.desc), cost: max ? 0 : cost, currency: 'money', canAfford: !max && this.S.money >= cost,
        onBuy: () => { if (max || this.S.money < cost) { this.audio.play('error'); return; } this.S.money -= cost; this.S.up[u.id] = lv + 1; this.audio.play('buy'); if (u.id === 'helpers') this.syncHelpers(); this.save(); refresh(); } };
    });
    for (const b of BOOSTS) list.push({ id: b.id, icon: b.icon, name: t(b.name), level: 0, maxLevel: 0, desc: t(b.desc), cost: b.gems, currency: 'gems', canAfford: this.S.gems >= b.gems,
      onBuy: () => { if (this.S.gems < b.gems) { this.audio.play('error'); return; } this.S.gems -= b.gems; this.boost(b.id); this.audio.play('buy'); refresh(); } });
    return list;
  }
  boost(id) {
    if (id === 'ripen') for (const p of this.places) if (p.plants) for (const q of p.plants) q.t = 999;
    if (id === 'rush') this.rushT = 120;
    if (id === 'boots') this.bootT = 120;
    this.ui.toast(t(id === 'ripen' ? 'Magic rain! Everything is ripe.' : id === 'rush' ? 'Rush hour! More shoppers are coming.' : 'Speedy boots! Run fast for 2 minutes.'));
  }
  offlineEarnings() {
    const S = this.S;
    if (!S.lastSeen) return 0;
    const sec = Math.min(OFFLINE_CAP_S + this.S.life.home * HOME_HOURS * 3600, (Date.now() - S.lastSeen) / 1000);
    if (sec < 60) return 0;
    const stalls = this.places.filter(p => p.def.kind === 'stall' && this.isOpen(p.def.id));
    const avg = stalls.reduce((s, p) => s + this.price(p.def.item), 0) / Math.max(1, stalls.length);
    const rate = 0.05 * stalls.length * avg * (1 + this.helpers.length * 0.5);
    return Math.floor(rate * sec);
  }

  // ----- piggy-bank cashier: pulls coins from all stalls -----
  updateCashier(dt) {
    this.cashBump = Math.max(0, (this.cashBump || 0) - dt * 3);
    const cb = this.byId.cashier;
    if (!cb || cb.pop < 1 || (this.cashT -= dt) > 0) return;
    this.cashT = 2;
    const auto = this.up('auto') > 0;
    for (const s of this.places) {
      if (s.def.kind !== 'stall' || s.coins <= 0) continue;
      if (Math.hypot(s.coinAt[0] - this.player.x, s.coinAt[1] - this.player.z) < 1.6) continue; // player is collecting it
      const v = s.coins; s.coins = 0;
      if (auto) { this.S.money += v; this.S.stats.earned = (this.S.stats.earned || 0) + v; }
      else this.fly('coin', [s.coinAt[0], 0.3, s.coinAt[1]], cb.coinAt.length === 2 ? [cb.coinAt[0], 0.2, cb.coinAt[1]] : cb.coinAt, 0.9, () => { cb.coins += v; this.cashBump = 1; }, 4);
    }
  }

  // ----- day/night, weather, dust -----
  updateWorld(dt) {
    for (const q of this.puffs) q.t += dt;
    this.puffs = this.puffs.filter(q => q.t < 0.65);
    this.updateWeather(dt);
    const W = this.weather;
    // light
    const L = this.r.light;
    if (!this.baseLight) this.baseLight = JSON.parse(JSON.stringify(L));
    const B = this.baseLight, f = this.dayFrac, R = this.rhitu;
    const s = Math.cos((f - 0.5) * Math.PI * 2);           // 1 noon, -1 midnight
    const night = clamp((0.15 - s) / 0.6, 0, 1) * 0.8, dusk = clamp(1 - Math.abs(s - 0.05) / 0.35, 0, 1) * (1 - night);
    const { rain, fog: mist, storm } = W.amt, glow = W.bolt * 0.5, dim = 1 - night * 0.55 - rain * 0.18 - storm * 0.42 * (1 - night) - mist * 0.15 + glow;
    const NIGHT = [0.16, 0.22, 0.38];
    const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    L.sunColor = mixc(B.sunColor, [1.0, 0.62, 0.42], dusk * 0.7).map((v, i) => v * dim * (i === 2 ? 1 + night * 0.4 : 1));
    L.sky = mixc(B.sky, [0.25, 0.32, 0.55], night).map((v, i) => v * (1 - rain * 0.1 - storm * 0.3 * (1 - night) + glow) * lerp(R.sky[i], 1, night));
    L.ground = B.ground.map((v, i) => v * (1 - night * 0.4) * (1 - storm * 0.3 * (1 - night) + glow) * R.ground[i]);
    const fog = mixc(mixc(mixc(B.fog, [0.6, 0.64, 0.66], rain * 0.6), [0.4, 0.45, 0.5], storm * 0.5), [0.86, 0.89, 0.9], mist * 0.9).map((v, i) => lerp(v, NIGHT[i], night * (1 - mist * 0.3)));
    L.fogNear = lerp(B.fogNear, 17, mist); L.fogFar = lerp(B.fogFar, 46, mist);
    L.fog = fog; L.clear = fog;
    this.ui.setVignette && this.ui.setVignette(night * 0.9);
    if ((this._clockT = (this._clockT || 0) - dt) <= 0) { this._clockT = 1; this.ui.setClock && this.ui.setClock(f, this.weatherSign()); this.ui.setSeason && this.ui.setSeason(R, msLeft()); if (this._rhitu && this._rhitu !== R.id) { this.ui.toast(t('A new season: {0}! {1} grow faster and sell for more.', t(R.name + ' (' + R.en + ')'), R.crops.map(c => t(ITEMS[c].name)).join(', '))); this.audio.play('unlock'); } this._rhitu = R.id; this.audio.setAmbience && this.audio.setAmbience({ rain, wind: storm, night: night / 0.8 }); }
  }

  // ----- daily reward -----
  dailyCanClaim() { return this.S.daily.last !== today(); }
  dailyList() {
    const n = this.S.daily.n, can = this.dailyCanClaim(), cur = n % 7;
    return DAILY.map((d, i) => ({ day: i + 1, icon: d.gems ? 'gem' : 'coin', amountText: String(d.gems || this.dailyCoins(d)), claimed: i < cur || (!can && i === (cur + 6) % 7 && false), today: can && i === cur }));
  }
  dailyCoins(d) { return Math.round(d.coins * (1 + (this.S.level - 1) * 0.25)); }
  claimDaily() {
    if (!this.dailyCanClaim()) return false;
    const d = DAILY[this.S.daily.n % 7];
    if (d.gems) this.S.gems += d.gems; else this.S.money += this.dailyCoins(d);
    this.S.daily.n++; this.S.daily.last = today();
    this.audio.play('reward');
    this.ui.toast(d.gems ? t('+{0} gems', d.gems) : t('+{0} coins', this.dailyCoins(d)));
    this.save(); return true;
  }

  // ----- lucky wheel: 1 free spin a day, more by watching a video -----
  wheelSpins() { const w = this.S.wheel; if (w.day !== today()) { w.day = today(); w.free = 1; w.ads = WHEEL_AD_SPINS; } return w.free; }
  wheelSegments() { return WHEEL.map(s => ({ icon: s.icon, label: s.kind === 'coins' ? t('{0} coins', this.wheelCoins(s)) : t(s.label), color: s.color })); }
  wheelCoins(s) { return Math.round(s.k * (60 + this.S.level * 40)); }
  spinWheel() {
    if (this.wheelSpins() <= 0) return -1;
    this.S.wheel.free--;
    const weights = WHEEL.map(s => s.kind === 'gems' ? (s.n > 3 ? 0.5 : 1) : 1.6);
    let x = Math.random() * weights.reduce((a, b) => a + b, 0), i = 0;
    while (x > weights[i]) { x -= weights[i]; i++; }
    const s = WHEEL[i];
    setTimeout(() => {
      if (s.kind === 'coins') this.S.money += this.wheelCoins(s);
      else if (s.kind === 'gems') this.S.gems += s.n;
      else this.boost(s.id);
      this.audio.play('reward'); this.save();
    }, 3700);
    this.save();
    return i;
  }
  wheelAdSpin() { const w = this.S.wheel; this.wheelSpins(); if (w.ads <= 0) return false; w.ads--; w.free++; return true; }

  // ----- decorations shop -----
  decoList(refresh) {
    return DECOS.map(d => {
      const owned = this.S.decos.includes(d.id), have = d.currency === 'gems' ? this.S.gems : this.S.money;
      return { id: d.id, icon: 'paint', name: t(d.name), desc: owned ? t('On your farm') : t('Makes your farm prettier'), cost: d.cost, currency: d.currency, owned, canAfford: !owned && have >= d.cost,
        onBuy: () => {
          if (owned || have < d.cost || this.S.decos.length >= DECO_SLOTS.length) { this.audio.play('error'); return; }
          if (d.currency === 'gems') this.S.gems -= d.cost; else this.S.money -= d.cost;
          this.S.decos.push(d.id); this.audio.play('buy');
          const [x, z] = DECO_SLOTS[this.S.decos.length - 1]; this.burst(x, 1, z, 24);
          this.reveal = { x, z, t: 0, dur: 2 };
          this.save(); refresh();
        } };
    });
  }
}

installLife(Game); installTasks(Game); installWeather(Game); installRiver(Game);
