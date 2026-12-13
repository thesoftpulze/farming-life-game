// The wide river in the east and the land behind it. Stand on the ghat and Rafiq Majhi rows you across.
// Helpers and shoppers never cross: each bank has its own.
import { mat4, clamp, lerp } from '../engine/math.js';
import { RigInstance } from '../engine/rig.js';

export const RIVER = { x0: 79, x1: 97, mid: 88 };
export const LANE = 2.6;                          // both landings lie on the middle path
export const BANK = [77.4, 98.6];                 // where the player steps on, per side
export const BERTH = [84, 92];                    // where the boat waits
export const EAST_EDGE = 127, SHOPPERS_FROM = 140;
export const RIDE = { hop: 0.55, row: 3.2 };
export const sideOf = x => (x > RIVER.mid ? 1 : 0);

const M = mat4.create(), ease = k => k * k * (3 - 2 * k);
/** Where boat and player are, `t` seconds into a crossing from bank `from`. */
export function rideAt(from, t) {
  const to = 1 - from, dir = to ? 1 : -1, { hop, row } = RIDE, end = hop * 2 + row;
  const boat = lerp(BERTH[from], BERTH[to], ease(clamp((t - hop) / row, 0, 1))), seat = x => x + dir * 0.5;
  if (t < hop) { const k = t / hop; return { boat, x: lerp(BANK[from], seat(boat), k), y: Math.sin(k * Math.PI) * 0.7 + k * 0.25, done: false }; }
  if (t < hop + row) return { boat, x: seat(boat), y: 0.25, done: false };
  const k = clamp((t - hop - row) / hop, 0, 1);
  return { boat, x: lerp(seat(boat), BANK[to] + dir * 1.8, k), y: Math.sin(k * Math.PI) * 0.7 + (1 - k) * 0.25, done: t >= end };
}

const methods = {
  /** Moves the player during a crossing. True while on the water. */
  updateRide(dt) {
    const p = this.player, open = this.byId.kheya.pop >= 1;
    if (!this.ride) {
      const on = open && !this.reveal && Math.hypot(p.x - BANK[sideOf(p.x)], p.z - LANE) < 1;
      if (!on) { this.ghatT = 0; this.ghatArmed = open; return false; }
      if (!this.ghatArmed) return false; // just bought it here: step off and on again
      if ((this.ghatT = (this.ghatT || 0) + dt) < 0.45) return false;
      this.ride = { from: sideOf(p.x), t: 0, splash: 0 }; this.audio.play('whoosh'); this.save();
    }
    const R = this.ride; R.t += dt; R.splash -= dt;
    const a = rideAt(R.from, R.t), rowing = R.t > RIDE.hop && R.t < RIDE.hop + RIDE.row;
    if (rowing && R.splash <= 0) { R.splash = 1.1; this.audio.play('splash'); }
    p.x = a.x; p.z = LANE + (rowing ? 0 : (p.z - LANE) * Math.exp(-10 * dt)); p.vx = p.vz = 0; p.rot = R.from ? -Math.PI / 2 : Math.PI / 2;
    const r = p.rig; r.x = p.x; r.y = a.y; r.z = p.z; r.rot = p.rot; r.speed = 0; r.carry = p.stack.length > 0; r.update(dt);
    if (a.done) { r.y = 0; this.ride = null; this.ghatArmed = false; this.save(); }
    return true;
  },
  /** Where to be after reloading the page in the middle of the river. */
  savedX() { return this.ride ? BANK[1 - this.ride.from] + (this.ride.from ? -1.8 : 1.8) : this.player.x; },
  /** The guide arrow leads to the ghat when the goal is on the other bank. */
  viaFerry(to) { const s = sideOf(this.player.x); return to && this.byId.kheya.pop >= 1 && sideOf(to[0]) !== s ? [BANK[s], LANE] : to; },
  drawRiver(dt) {
    const r = this.r, A = this.A, time = this.time;
    r.add(A.mesh('ferry_ghat'), mat4.compose(M, 78.9, 0, LANE, 0)); r.add(A.mesh('ferry_ghat'), mat4.compose(M, 97.1, 0, LANE, Math.PI));
    const f = this.byId.kheya; if (f.pop <= 0) return;
    const side = this.ride ? this.ride.from : sideOf(this.player.x), x = this.ride ? rideAt(side, this.ride.t).boat : BERTH[side], bob = Math.sin(time * 1.6) * 0.04;
    const east = this.ride ? !this.ride.from : side === 0, sway = Math.sin(time * 1.1) * 0.03; // the bow looks where it goes next
    r.add(A.mesh('nouka'), mat4.compose(M, x, bob, LANE, east ? 0 : Math.PI, f.pop, f.pop, f.pop, sway, 0));
    if (!this.majhi) this.majhi = new RigInstance(A.rig('villager_rafiq'));
    const m = this.majhi; m.x = x + (east ? -1.85 : 1.85); m.y = 0.45 + bob; m.z = LANE; m.rot = east ? Math.PI / 2 : -Math.PI / 2; m.scale = f.pop; m.speed = 0;
    const pull = this.ride ? Math.sin(time * 5) : 0; m.pose = { armL: [-1 + pull * 0.4, 0, 0], armR: [-1 + pull * 0.4, 0, 0] }; m.update(dt); m.draw(r);
    const oar = A.custom('oar', b => { b.push().t(0, 0.2, 0).cyl(0.03, 0.03, 2.2, 0x8a5a30, 6).pop(); b.push().t(0, -0.85, 0).box(0.05, 0.6, 0.24, 0xc98b52, 0.02).pop(); });
    r.add(oar, mat4.compose(M, m.x + (east ? 0.35 : -0.35), 0.95 + bob, LANE + 0.35, 0, 1, 1, 1, -0.3, pull * 0.35));
  },
};
export function installRiver(Game) { for (const k of Object.keys(methods)) Object.defineProperty(Game.prototype, k, { value: methods[k], writable: true, configurable: true }); }
