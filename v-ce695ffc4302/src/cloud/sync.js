// Keeps the farm on this device and the farm in the account the same. The device always works on its own; the account is a copy.
// Every stored farm has a number (rev). Knowing which number this device last saw tells whether another device played since.
import { makeBackup, readBackup } from '../game/backup.js';

export const META_KEY = 'farminglife3d_cloud'; // { uid, rev, moves, on }
export const EVERY_MS = 180e3;
const FEW = 5; // this little play may be given up for a newer farm without asking

/** How much the player has done. Helpers and waiting do not count much, so an untouched farm keeps its number. */
export function moves(S) {
  const st = S.stats || {}, L = S.life || {};
  return (st.harvest || 0) + (st.stocked || 0) + (st.unlocks || 0) * 6 + (L.done || 0) * 6 + (L.fishN || 0) * 6 + (L.ch || 0) * 6 + (L.home || 0) * 6 + ((S.decos || []).length + (L.pets || []).length) * 6 + Object.values(S.up || {}).reduce((a, b) => a + b, 0) * 6;
}
export const isFresh = S => S.level <= 1 && moves(S) <= 30;

/** What to do after a login or a start: 'upload', 'download', 'ask' (two different farms) or 'askNew' (another person's farm is here). */
export function decide({ S, meta, uid, remote }) {
  const same = !!meta && meta.uid === uid;
  if (!remote) return meta && meta.uid && !same && !isFresh(S) ? 'askNew' : 'upload';
  if (same && meta.rev === remote.rev) return 'upload';
  if (isFresh(S)) return 'download';
  return same && Math.abs(moves(S) - meta.moves) <= FEW ? 'download' : 'ask';
}

export class Cloud {
  /** ask(kind, localSave, cloudSave) resolves to 'local', 'cloud', 'new', or null for "not now". */
  constructor({ getBackend, game, ask, onChange = () => {}, store = localStorage }) {
    Object.assign(this, { getBackend, game, ask, onChange, store });
    this.state = 'off'; this.user = null; this.status = ''; this.savedAt = 0; this.ready = false; this.busy = null; this.B = null;
  }
  get meta() { try { return JSON.parse(this.store.getItem(META_KEY) || 'null'); } catch { return null; } }
  set meta(m) { try { this.store.setItem(META_KEY, JSON.stringify(m)); } catch { /* storage is full or blocked */ } }
  set(status) { this.status = status; this.onChange(); }

  /** Loads the account system. Safe to call again after a failure. */
  start() {
    if (this.B) return Promise.resolve(true);
    this.state = 'loading'; this.onChange();
    return this._start = this._start || this.getBackend().then(B => new Promise(res => {
      this.B = B;
      B.onUser(u => { this.setUser(u); res(true); });
    })).catch(e => { console.warn('account', e); this._start = null; this.state = 'off'; this.set('offline'); return false; });
  }
  setUser(u) {
    if (u && this.user && u.uid === this.user.uid) return;
    this.user = u; this.ready = false; this.state = u ? 'in' : 'out'; this.status = '';
    this.onChange();
    if (u) { const m = this.meta; if (m && m.uid === u.uid && !m.on) this.meta = { ...m, on: 1 }; this.sync(); }
  }

  /** Compares both farms and brings them together. Only one runs at a time. */
  sync() { return this.busy = this.busy || this._sync().finally(() => { this.busy = null; this.onChange(); }); }
  async _sync() {
    const u = this.user, g = this.game; if (!u || g.resetting) return;
    this.set('saving');
    try {
      for (let i = 0; i < 3; i++) {
        const remote = await this.B.load(u.uid);
        if (this.user !== u) return;
        let save = null;
        if (remote) { save = await readBackup(remote.code); if (!save) return this.set('bad'); } // never write over a farm we cannot read
        let what = decide({ S: g.S, meta: this.meta, uid: u.uid, remote });
        if (what === 'ask' || what === 'askNew') {
          this.set('choose');
          const a = await this.ask(what, g.S, save);
          if (this.user !== u) return;
          if (!a) return this.set('choose');
          what = a === 'cloud' ? 'download' : a === 'new' ? 'new' : 'upload';
          this.set('saving');
        }
        if (what === 'download') return await this.take(u.uid, remote.rev, save);
        if (what === 'new') { const prev = await makeBackup(g.S); this.meta = { uid: u.uid, rev: 0, moves: 0, on: 1 }; g.restore(null, prev); return; }
        const m = this.meta;
        if (remote && m && m.uid === u.uid && m.rev === remote.rev && m.moves === moves(g.S)) { this.ready = true; this.savedAt = this.savedAt || Date.now(); return this.set('saved'); }
        try { await this.put(u.uid, remote ? remote.rev : 0); this.ready = true; return; } catch (e) { if (e.code !== 'conflict') throw e; } // someone was faster: look again
      }
      this.set('offline');
    } catch (e) { console.warn('account', e.code || e.message); this.set('offline'); }
  }
  async take(uid, rev, save) {
    const g = this.game, old = this.meta, prev = await makeBackup(g.S);
    for (const k of ['lang', 'sound', 'music', 'lowGfx']) save[k] = g.S[k]; // these belong to the device
    this.meta = { uid, rev, moves: moves(save), on: 1 };
    if (!g.restore(save, prev)) { this.meta = old; this.set('bad'); } // otherwise the page is reloading now
  }
  async put(uid, base) {
    const g = this.game; g.save();
    const n = moves(g.S), rev = await this.B.save(uid, { code: await makeBackup(g.S), level: g.S.level }, base);
    this.meta = { uid, rev, moves: n, on: 1 }; this.savedAt = Date.now(); this.set('saved');
  }
  /** Stores the farm if the player did something since last time. True = the account has everything. */
  async push(force = false) {
    if (!this.user || this.game.resetting) return false;
    if (this.busy) await this.busy;
    if (!this.ready) { if (this.status !== 'offline' && !force) return false; await this.sync(); return this.ready; }
    const m = this.meta; if (!force && m && m.moves === moves(this.game.S)) return true;
    this.busy = (async () => {
      this.set('saving');
      try { await this.put(this.user.uid, this.meta.rev); return 'ok'; } catch (e) { if (e.code === 'conflict') { this.ready = false; return 'again'; } this.set('offline'); return ''; }
    })();
    const r = await this.busy; this.busy = null; this.onChange();
    if (r === 'again') { await this.sync(); return this.ready; }
    return r === 'ok';
  }
  /** Logging out keeps the farm on this device. False = not everything is in the account yet (call again with true to go anyway). */
  async signOut(anyway = false) {
    if (!anyway && !(await this.push(true))) return false;
    const m = this.meta; await this.B.signOut(); if (m) this.meta = { ...m, on: 0 };
    this.savedAt = 0; return true;
  }
  async remove(pw) { const was = this.ready; this.ready = false; try { await this.B.remove(pw); } catch (e) { this.ready = was; throw e; } this.meta = null; this.savedAt = 0; }
}
