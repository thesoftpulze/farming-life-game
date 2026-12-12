// Daily tasks: three small jobs a day, and a chest for doing all three. The chest grows with the days in a row.
// Pure rules first, then the methods added to Game (installTasks).
import { t } from '../i18n.js';
import { ITEMS } from './data.js';

export const TASK_LEVEL = 2, TASK_N = 3, STREAK_MAX = 7;
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); // the player's own midnight
export const dayBefore = (d = new Date()) => dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
export const msToMidnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** How many to sell: plenty of carrots, only a few of the things that take long to make. */
export const sellGoal = (price, level) => Math.max(5, Math.round(clamp(300 / price, 8, 24) * (level < 4 ? 0.7 : 1)));

/** Three different jobs the player can really do today: one to sell, one around the village, one on the farm. */
export function makeTasks({ rand, level, items, orders, fish, last = '' }) {
  const pick = a => a[Math.min(a.length - 1, Math.floor(rand() * a.length))];
  const other = items.filter(i => i !== last), item = pick(other.length ? other : items);
  const farm = [{ type: 'harvest', n: level < 4 ? 15 : 30 }, { type: 'stock', n: level < 4 ? 12 : 25 }];
  const village = [...(orders ? [{ type: 'orders', n: 2 }] : []), ...(fish ? [{ type: 'fish', n: 3 }] : [])];
  const out = [{ type: 'sell', item, n: sellGoal(ITEMS[item].price, level) }];
  if (village.length) out.push(pick(village), pick(farm)); else out.push(...farm);
  return out;
}
export const taskCoins = level => Math.round(60 * (1 + (level - 1) * 0.25));
/** The chest on the `streak`-th day in a row (1, 2, 3...). */
export const chestPrize = (level, streak) => ({ coins: Math.round(200 * (1 + (level - 1) * 0.25)), gems: 3 + Math.min(streak, STREAK_MAX) });

const methods = {
  tasksOpen() { return this.S.level >= TASK_LEVEL && this.S.dadi.done && !this.visit; },
  taskCounter(q) {
    const st = this.S.stats, L = this.S.life;
    return { sell: (st.sold || {})[q.item] || 0, harvest: st.harvest || 0, stock: st.stocked || 0, orders: L.done, fish: L.fishN }[q.type] || 0;
  },
  /** Today's tasks, made when the day changes. Null until they open. */
  tasks() {
    if (!this.tasksOpen()) return null;
    const S = this.S, old = S.tasks, day = dayKey();
    if (old && old.day === day) return old;
    if (old) { // finished yesterday but not collected: still yours
      let coins = 0, gems = 0;
      old.list.forEach((q, i) => { if (!q.got && this.taskHave(q) >= q.n) { coins += old.coins; q.got = 1; } });
      if (!old.chest && old.list.every(q => q.got)) { const p = this.taskChest(old); coins += p.coins; gems += p.gems; old.streak++; old.full = old.day; }
      S.money += coins; S.gems += gems;
      if (coins) this.ui.toast(t("Yesterday's prizes: +{0} coins +{1} gems", coins, gems));
    }
    const items = this.places.filter(p => p.def.kind === 'stall' && this.isOpen(p.def.id)).map(p => p.def.item);
    const list = makeTasks({ rand: Math.random, level: S.level, items, orders: this.boardOpen(), fish: this.canFish(), last: old && old.list[0].item });
    for (const q of list) { q.base = this.taskCounter(q); q.got = 0; q.told = 0; }
    S.tasks = { day, list, coins: taskCoins(S.level), chest: 0, full: old ? old.full : '', streak: old && old.full === dayBefore() ? old.streak : 0 };
    this.save(); return S.tasks;
  },
  taskHave(q) { return clamp(this.taskCounter(q) - q.base, 0, q.n); },
  /** What the chest holds when all of `T` gets done (one day more in a row than so far). */
  taskChest(T) { return chestPrize(this.S.level, T.streak + (T.chest ? 0 : 1)); },
  taskText(q) {
    const n = q.n;
    return q.type === 'sell' ? t('Sell {0} {1}', n, t(ITEMS[q.item].name).toLowerCase()) : q.type === 'harvest' ? t('Pick {0} crops', n) : q.type === 'stock' ? t('Put {0} things on the stalls', n)
      : q.type === 'orders' ? t('Finish {0} orders on the board', n) : t('Catch {0} fish at the ghat', n);
  },
  claimTask(i) {
    const T = this.tasks(), q = T && T.list[i]; if (!q || q.got || this.taskHave(q) < q.n) return false;
    q.got = 1; this.S.money += T.coins; this.audio.play('cash'); this.addXp(8); this.save(); return true;
  },
  claimChest() {
    const T = this.tasks(); if (!T || T.chest || !T.list.every(q => q.got)) return null;
    const p = this.taskChest(T);
    T.chest = 1; T.streak++; T.full = T.day; this.S.money += p.coins; this.S.gems += p.gems;
    this.audio.play('levelup'); this.addXp(20); this.save(); return p;
  },
  taskNews() { const T = this.tasks(); return !!T && (T.list.some(q => !q.got && this.taskHave(q) >= q.n) || (!T.chest && T.list.every(q => q.got))); },
  /** Twice a second: new day, "task done" message, red dot. */
  updateTasks() {
    const T = this.tasks();
    if (T) for (const q of T.list) if (!q.told && !q.got && this.taskHave(q) >= q.n) { q.told = 1; this.ui.toast(t('Daily task done: {0}', this.taskText(q))); this.audio.play('reward'); }
    this.ui.setBadge('daily', this.dailyCanClaim() || this.taskNews());
  },
};
export function installTasks(Game) { for (const k of Object.keys(methods)) Object.defineProperty(Game.prototype, k, { value: methods[k], writable: true, configurable: true }); }
