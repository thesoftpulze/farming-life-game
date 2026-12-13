// Village life inside the game: order board, story, festivals, fishing, book, house, pets and visiting friends.
// Adds methods to Game (see installLife); the rules are in village.js, festivals.js, fishing.js, book.js, farmcode.js.
import { mat4, clamp } from '../engine/math.js';
import { RigInstance } from '../engine/rig.js';
import { t } from '../i18n.js';
import { ITEMS } from './data.js';
import { PEOPLE, PERSON, heartLevel, HEART_GEMS, BOARD_LEVEL, BOARD_SLOTS, ORDER_WAIT_MS, SKIP_WAIT_MS, makeOrder, CHAPTERS, HOMES, HOME_AT, PETS, PET_EVERY_S, petFind } from './village.js';
import { festivalAt, FEST_BONUS, ORDER_POINTS, FISH_POINTS, TIERS } from './festivals.js';
import { FISH_LEVEL, FISH_SPOT, BAIT_MAX, pickFish, fishCoins, growBait } from './fishing.js';
import { SECTIONS, progress } from './book.js';
import { readCode, cleanName } from './farmcode.js';

const M = mat4.create();
const SCHOOL_AT = [38, -1.8], WHEEL_AT = [1.5, 16.5];
const day = () => new Date().toISOString().slice(0, 10);
export const freshLife = () => ({ orders: [null, null, null], nextAt: [0, 0, 0], done: 0, hearts: {}, ch: 0, base: {}, paid: 0, book: { goods: {}, fish: {}, fest: {} }, prizes: {}, fishN: 0,
  bait: BAIT_MAX, baitAt: Date.now(), fest: null, home: 0, pets: [], pet: '', name: '', gifts: { day: '', codes: [] } });

/** The state of a friend's farm, for walking around in it. Nothing here is ever saved. */
export function visitState(f) {
  return { v: 1, money: 0, gems: 0, level: f.level, missionN: 99, unlocked: Object.fromEntries(f.places.map(id => [id, true])), decos: f.decos, dadi: { done: true, moved: true, seen: {} },
    up: {}, life: { ...freshLife(), name: f.name, home: f.home, pet: f.pet, pets: f.pet ? [f.pet] : [], ch: f.ch } };
}

const methods = {
  initLife() {
    const S = this.S, old = S.life;
    S.life = Object.assign(freshLife(), old || {});
    S.life.book = Object.assign({ goods: {}, fish: {}, fest: {} }, S.life.book);
    if (!old) for (const id of Object.keys(S.stats.sold || {})) if (ITEMS[id]) S.life.book.goods[id] = 1; // farms from before the book
    if (!S.life.base.set) this.startChapter();
    this.lifeT = 0; this.petT = PET_EVERY_S * 0.5; this.fest = this.visit ? null : festivalAt();
  },

  // ----- things the farm does, counted for the book and the festival -----
  onSold(item, n) { if (this.fest && this.fest.f.items.includes(item)) this.festPoints(n); },
  discover(sec, id, name) {
    const b = this.S.life.book[sec];
    if (b[id]) return false;
    b[id] = 1; this.S.gems += 1;
    this.ui.toast(t('New in your book: {0}! +{1} gems', t(name), 1)); this.audio.play('reward');
    return true;
  },
  festBonus(item) { return this.fest && this.fest.f.items.includes(item) ? 1 + FEST_BONUS : 1; },

  // ----- order board -----
  boardOpen() { return this.S.level >= BOARD_LEVEL && this.S.dadi.done && !this.visit; },
  fillBoard(now = Date.now()) {
    const L = this.S.life;
    if (!this.boardOpen()) return;
    const items = this.places.filter(p => p.def.kind === 'stall' && this.isOpen(p.def.id)).map(p => p.def.item);
    for (let i = 0; i < BOARD_SLOTS; i++) {
      if (L.nextAt[i] > now + SKIP_WAIT_MS) L.nextAt[i] = now; // the device clock was moved back
      if (L.orders[i] || L.nextAt[i] > now) continue;
      L.orders[i] = makeOrder({ rand: Math.random, items, taken: L.orders.filter(Boolean).map(o => o.who), level: this.S.level, hearts: L.hearts, price: it => this.price(it) });
    }
  },
  holding(item) { return this.player.stack.filter(x => x === item).length; },
  /** Hands over what the player carries. Returns how many were given. */
  giveOrder(i) {
    const o = this.S.life.orders[i]; if (!o) return 0;
    const st = this.player.stack; let n = 0;
    while (o.have < o.n) { const k = st.lastIndexOf(o.item); if (k < 0) break; st.splice(k, 1); o.have++; n++; }
    if (!n) { this.audio.play('error'); return 0; }
    this.audio.play('drop');
    if (o.have >= o.n) this.finishBoard(i);
    this.save(); return n;
  },
  finishBoard(i) {
    const S = this.S, L = S.life, o = L.orders[i], who = PERSON[o.who], before = heartLevel(L.hearts[o.who]);
    S.money += o.coins; S.gems += o.gems; S.stats.earned = (S.stats.earned || 0) + o.coins;
    L.hearts[o.who] = (L.hearts[o.who] || 0) + 1; L.done++;
    L.orders[i] = null; L.nextAt[i] = Date.now() + ORDER_WAIT_MS;
    this.audio.play('cash'); this.addXp(12); this.festPoints(ORDER_POINTS);
    if (heartLevel(L.hearts[o.who]) > before) { S.gems += HEART_GEMS; this.audio.play('happy'); this.ui.toast(t('{0} is a closer friend now! +{1} gems', t(who.name), HEART_GEMS)); }
    else this.ui.toast(t('{0} is happy! +{1} coins +{2} gems', t(who.name), o.coins, o.gems));
  },
  skipOrder(i) { const L = this.S.life; L.orders[i] = null; L.nextAt[i] = Date.now() + SKIP_WAIT_MS; this.audio.play('tap'); this.save(); },

  // ----- story -----
  startChapter() {
    const L = this.S.life;
    L.base = { set: 1, orders: L.done, fish: L.fishN, sold: { ...this.S.stats.sold } }; L.paid = 0;
  },
  chapter() {
    const L = this.S.life, c = CHAPTERS[L.ch]; if (!c) return null;
    const g = c.goal, sold = this.S.stats.sold || {};
    const v = { orders: L.done - L.base.orders, fish: L.fishN - L.base.fish, sold: (sold[g.item] || 0) - ((L.base.sold || {})[g.item] || 0), pay: L.paid, open: this.isOpen(g.id) ? 1 : 0, pet: L.pets.length, home: L.home,
      hearts: PEOPLE.reduce((s, p) => s + heartLevel(L.hearts[p.id]), 0) }[g.type];
    return { c, have: Math.min(g.n, Math.max(0, v)), n: g.n, done: v >= g.n };
  },
  payChapter() {
    const L = this.S.life, q = this.chapter(); if (!q || q.c.goal.type !== 'pay' || q.done) return;
    const v = Math.min(this.S.money, q.n - L.paid); if (v <= 0) { this.audio.play('error'); return; }
    this.S.money -= v; L.paid += v; this.audio.play('cash'); this.save();
  },
  /** Returns false, true, or 'close' when the new building should be shown. */
  claimChapter() {
    const S = this.S, L = S.life, q = this.chapter(); if (!q || !q.done) return false;
    S.money += q.c.coins; S.gems += q.c.gems; L.ch++; this.startChapter();
    this.audio.play('levelup');
    const at = { school: SCHOOL_AT, nobanno: WHEEL_AT }[q.c.id];
    if (at) { this.burst(at[0], 2, at[1], 40); this.reveal = { x: at[0], z: at[1], t: 0, dur: 3.2 }; }
    this.save(); return at ? 'close' : true;
  },
  chapterDone(id) { return this.S.life.ch > CHAPTERS.findIndex(c => c.id === id); },

  // ----- festival -----
  festState() {
    const L = this.S.life; if (!this.fest) return null;
    if (!L.fest || L.fest.key !== this.fest.key) L.fest = { key: this.fest.key, pts: 0, claimed: 0 };
    return L.fest;
  },
  festPoints(n) {
    const f = this.festState(); if (!f) return;
    const b = TIERS.filter(x => f.pts >= x.at).length; f.pts += n;
    if (TIERS.filter(x => f.pts >= x.at).length > b) { this.ui.toast(t('A festival prize is waiting for you!')); this.audio.play('reward'); }
  },
  tierPrize(x) { return x.gems ? { gems: x.gems } : { coins: Math.round(x.coins * (1 + (this.S.level - 1) * 0.2)) }; },
  claimTier() {
    const f = this.festState(), x = f && TIERS[f.claimed]; if (!x || f.pts < x.at) return false;
    const p = this.tierPrize(x); this.S.money += p.coins || 0; this.S.gems += p.gems || 0; f.claimed++;
    this.audio.play('reward'); this.save(); return true;
  },

  // ----- fishing -----
  canFish() { return this.S.level >= FISH_LEVEL && !this.visit; },
  bait() { const L = this.S.life, now = Date.now(); Object.assign(L, growBait(L.bait, Math.min(L.baitAt, now), now)); return L.bait; },
  useBait() { if (this.bait() <= 0) return false; this.S.life.bait--; this.save(); return true; },
  landFish(rand = Math.random) {
    const S = this.S, f = pickFish(rand, this.rhitu.id, this.misty()), v = fishCoins(f, S.level);
    S.money += v; S.stats.earned = (S.stats.earned || 0) + v; S.life.fishN++; this.addXp(4); this.festPoints(FISH_POINTS);
    const isNew = this.discover('fish', f.id, f.name); this.audio.play('splash'); this.save();
    return { fish: f, coins: v, isNew };
  },

  // ----- book -----
  bookPrize(sec) { const p = progress(this.S.life, sec); return p.n >= p.of && !this.S.life.prizes[sec.id]; },
  claimBook(id) { const sec = SECTIONS.find(s => s.id === id); if (!sec || !this.bookPrize(sec)) return; this.S.life.prizes[id] = 1; this.S.gems += sec.gems; this.audio.play('levelup'); this.save(); },

  // ----- house and pets -----
  buyHome() {
    const L = this.S.life, h = HOMES[L.home]; if (!h || this.S.money < h.cost) { this.audio.play('error'); return false; }
    this.S.money -= h.cost; L.home++; this.homePop = 0.001; this.audio.play('unlock');
    this.burst(HOME_AT[0], 1.5, HOME_AT[1], 40); this.reveal = { x: HOME_AT[0], z: HOME_AT[1], t: 0, dur: 2.8 };
    this.addXp(30); this.save(); return true;
  },
  buyPet(id) {
    const L = this.S.life, p = PETS.find(x => x.id === id), cur = p.currency;
    if (L.pets.includes(id)) this.audio.play('tap');
    else { if (this.S[cur] < p.cost) { this.audio.play('error'); return; } this.S[cur] -= p.cost; L.pets.push(id); this.audio.play('buy'); this.addXp(15); }
    L.pet = id; this.petT = 8; this.save();
  },
  updatePet(dt) {
    const L = this.S.life, p = this.player;
    if (!L.pet) { this.pet = null; return; }
    if (!this.pet || this.pet.id !== L.pet) { const rig = new RigInstance(this.A.rig(L.pet)); rig.x = p.x - 1; rig.z = p.z + 0.6; this.pet = { id: L.pet, rig, goal: null, dig: 0 }; }
    const q = this.pet, r = q.rig;
    r.update(dt);
    if (!this.visit && !this.reveal && this.S.dadi.done && !q.goal && (this.petT -= dt) <= 0) {
      this.petT = PET_EVERY_S * (0.8 + Math.random() * 0.4);
      const a = Math.random() * 6.28; q.goal = [clamp(p.x + Math.cos(a) * 3, -51, 72), clamp(p.z + Math.sin(a) * 2.5, -14, 11.5)]; q.dig = 1; q.giveUp = 5;
    }
    if (q.goal) { // sniff something out, then dig
      q.giveUp -= dt;
      if (this.reach({ rig: r }, q.goal, dt, 5) || q.giveUp < 0) {
        q.dig -= dt; r.pose.head = [0.5 + Math.sin(this.time * 18) * 0.25, 0, 0];
        if (q.dig <= 0) { q.goal = null; r.pose.head = null; this.petGift(petFind(q.id, this.S.level, Math.random), r); }
      }
      return;
    }
    // trot behind the player
    const bx = p.x - Math.sin(p.rot) * 1.25 + 0.35, bz = p.z - Math.cos(p.rot) * 1.25, d = Math.hypot(bx - r.x, bz - r.z);
    if (d > 14) { r.x = bx; r.z = bz; }
    if (d > 0.7 || (r.speed > 0.2 && d > 0.25)) this.reach({ rig: r }, [bx, bz], dt, Math.max(2.4, Math.min(9, d * 2.6)));
    else r.speed *= Math.exp(-8 * dt);
  },
  petGift(g, r) {
    const S = this.S, pt = this.r.project(r.x, 1.0, r.z);
    this.audio.play(g.gems ? 'reward' : 'coin');
    if (g.gems) { S.gems += g.gems; this.ui.flyIcon(pt.x, pt.y, 'gem', 'gems'); this.ui.floatText(pt.x, pt.y, '+' + g.gems, 'gem'); }
    else if (g.bait && this.bait() < BAIT_MAX) { S.life.bait++; this.ui.floatText(pt.x, pt.y, t('+1 bait'), 'xp'); }
    else { const c = g.coins || 4 + S.level * 2; S.money += c; S.stats.earned = (S.stats.earned || 0) + c; this.ui.flyIcon(pt.x, pt.y, 'coin', 'money'); this.ui.floatText(pt.x, pt.y, '+' + c, 'coin'); }
  },

  // ----- friends' farms -----
  setName(s) { this.S.life.name = cleanName(s); this.save(); return this.S.life.name; },
  readFriend(text) { return readCode(text); },
  /** One small gift per friend per day, three friends at most. Returns the coins, or 0. */
  visitGift(f) {
    const G = this.S.life.gifts; if (G.day !== day()) { G.day = day(); G.codes = []; }
    const who = f.name + '|' + f.level;
    if (G.codes.length >= 3 || G.codes.includes(who)) return 0;
    G.codes.push(who); const c = 80 + this.S.level * 25; this.S.money += c; this.audio.play('reward'); this.save(); return c;
  },

  /** What is ready to collect, per page of the Village window. */
  lifeNews() {
    const L = this.S.life, f = this.festState(), q = this.chapter();
    return { orders: this.boardOpen() && L.orders.some(o => o && this.holding(o.item) >= o.n - o.have), story: !!(q && q.done), fest: !!(f && TIERS[f.claimed] && f.pts >= TIERS[f.claimed].at), book: SECTIONS.some(s => this.bookPrize(s)) };
  },

  updateLife(dt) {
    this.updatePet(dt);
    if (this.homePop > 0 && this.homePop < 1) this.homePop = Math.min(1, this.homePop + dt * 1.6);
    if (this.visit || (this.lifeT -= dt) > 0) return;
    this.lifeT = 0.5;
    const p = this.player;
    this.fest = festivalAt();
    if (this.fest && this.S.dadi.done) this.discover('fest', this.fest.f.id, this.fest.f.name);
    this.fillBoard(); this.updateTasks();
    for (const s of [p.stack, ...this.helpers.map(h => h.stack)]) for (const it of s) if (!this.S.life.book.goods[it]) this.discover('goods', it, ITEMS[it].name);
    const at = this.canFish() && !this.reveal && Math.hypot(p.x - FISH_SPOT[0], p.z - FISH_SPOT[1]) < 1.5;
    this.ui.setAction(at ? { key: 'fish', icon: 'fishing', text: t('Go fishing'), on: () => this.ui.onFish && this.ui.onFish() } : null);
    const n = this.lifeNews(); this.ui.setBadge('village', n.orders || n.story || n.fest || n.book);
  },

  /** Solid things that are not places: the house and the school. */
  lifeBlocks() {
    const out = [], H = HOME_AT, C = SCHOOL_AT;
    if (this.S.life.home > 0) out.push([H[0] - 2.2, H[1] - 1.7, H[0] + 2.2, H[1] + 1.5]);
    if (this.chapterDone('school')) out.push([C[0] - 2.6, C[1] - 1.4, C[0] + 2.6, C[1] + 1.2]);
    return out;
  },

  drawLife() {
    const r = this.r, A = this.A, L = this.S.life, time = this.time;
    const put = (id, x, z, ry = 0, s = 1, y = 0) => r.add(A.mesh(id), mat4.compose(M, x, y, z, ry, s));
    if (L.home > 0) put(HOMES[Math.min(L.home, HOMES.length) - 1].id, HOME_AT[0], HOME_AT[1], 0, this.homePop > 0 ? this.homePop : 1);
    if (this.chapterDone('school')) put('school', ...SCHOOL_AT);
    put('ghat', -22, -7.2);
    if (this.pet) this.pet.rig.draw(r);
    const f = this.fest && this.fest.f;
    if (f || this.chapterDone('nobanno')) { // the big wheel turns, its seats always hang level
      const [x, z] = WHEEL_AT, a = time * 0.35;
      put('nagordola_frame', x, z);
      r.add(A.mesh('nagordola_wheel'), mat4.compose(M, x, 2.95, z, 0, 1, 1, 1, 0, a));
      for (let i = 0; i < 8; i++) put('nagordola_seat', x + Math.cos(a + i * Math.PI / 4) * 1.95, z, 0, 1, 2.95 + Math.sin(a + i * Math.PI / 4) * 1.95);
    }
    if (!f) return;
    const flags = A.custom('bunting_' + f.id, b => { // a string of flags between two lamps
      for (let i = 0; i < 13; i++) {
        const u = i / 12, sag = 4 * u * (1 - u) * 0.55;
        b.push().t(0.35 + u * 7.3, 2.45 - sag, 0).s(1, -1, 1).prism(0.42, 0.5, 0.03, f.colors[i % f.colors.length], { bottom: true }).pop();
      }
      b.tube([[0, 2.5, 0], [2, 2.1, 0], [4, 1.95, 0], [6, 2.1, 0], [8, 2.5, 0]], 0.02, 0xfff6e0, 4);
    });
    const cx = this.cam.target[0];
    for (const x of this.lampPos) if (Math.abs(x + 4 - cx) < 26) r.add(flags, mat4.compose(M, x, 0, 11.9, 0));
    for (const x of [-18.5, -4.8, 6.2, 17.2, 28]) put('alpona', x, 9.6, 0, 0.95, 0.04);
    if (f.id === 'ghuri') for (let i = 0; i < 7; i++) put('kite', -20 + i * 11 + Math.sin(time * 0.5 + i) * 1.5, -3 + (i % 3) * 3, Math.sin(time + i) * 0.3, 1, 5.2 + Math.sin(time * 0.9 + i * 2) * 0.7);
    if (f.id === 'eid') for (const x of [-16.5, -2.5, 11.5, 25.5]) put('lantern_eid', x, 12.4);
  },
  lifeLabels(L, P) {
    if (!this.canFish() || Math.hypot(this.player.x - FISH_SPOT[0], this.player.z - FISH_SPOT[1]) > 14) return;
    const q = this.r.project(FISH_SPOT[0], 1.6, FISH_SPOT[1] - 1, P);
    if (q.visible) L.tag('fishing', q.x, q.y, this.ui.iconHtml('fishing', 26));
  },
};
export function installLife(Game) { for (const k of Object.keys(methods)) Object.defineProperty(Game.prototype, k, { value: methods[k], writable: true, configurable: true }); }
