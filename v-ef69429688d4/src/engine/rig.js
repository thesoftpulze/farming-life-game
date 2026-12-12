// Part-based characters. A rig definition (from src/art):
//   { scale?: 1, parts: { body: { build: b => ..., pivot: [x,y,z], parent: null },
//                         head: { build, pivot, parent: 'body' }, armL, armR, legL, legR, ... } }
// Each part's mesh is built in its OWN local space with the joint at the origin (e.g. a leg hangs down from 0,0,0).
// `pivot` is where that joint sits in the parent's space (root parts: relative to the feet at 0,0,0).
// Known part names get automatic animation: legL/legR/leg1..leg4 swing, armL/armR swing or carry,
// head bobs, body bobs, earL/earR/tail wiggle. Anything else just follows its parent.
import { mat4 } from './math.js';
import { MeshBuilder } from './mesh.js';

export class RigType {
  constructor(renderer, def, ao = 0.15) {
    this.def = def;
    this.parts = [];
    const names = Object.keys(def.parts);
    const order = [];
    const visit = n => { if (order.includes(n)) return; const p = def.parts[n].parent; if (p) visit(p); order.push(n); };
    names.forEach(visit);
    for (const name of order) {
      const p = def.parts[name];
      const b = new MeshBuilder(name.length * 31);
      p.build(b);
      const mesh = renderer.createMesh(b.build({ ao }));
      this.parts.push({ name, mesh, pivot: p.pivot || [0, 0, 0], parent: p.parent ? order.indexOf(p.parent) : -1 });
    }
  }
}

const M = mat4.create();
export class RigInstance {
  constructor(type) {
    this.type = type;
    this.mats = type.parts.map(() => mat4.create());
    this.phase = Math.random() * 6;
    this.x = 0; this.y = 0; this.z = 0; this.rot = 0; this.scale = 1;
    this.speed = 0;      // 0..1 walk amount
    this.carry = false;  // arms forward
    this.squash = 0;     // >0 = landing squash
    this.tint = null; this.flash = 0;
    this.pose = {};      // extra rotations per part name: [rx, ry, rz]
  }
  update(dt) {
    this.phase += dt * (4 + this.speed * 7);
    this.squash *= Math.exp(-10 * dt);
  }
  draw(r) {
    const t = this.type, s = Math.sin(this.phase), sp = this.speed;
    const k = (t.def.scale || 1) * this.scale;
    const bob = Math.abs(s) * 0.06 * sp + Math.sin(this.phase * 0.5) * 0.01 * (1 - sp);
    const sq = 1 - this.squash * 0.25;
    const extra = this.flash ? [this.flash, 0, 0, 0] : null;
    for (let i = 0; i < t.parts.length; i++) {
      const p = t.parts[i], m = this.mats[i];
      if (p.parent < 0) {
        mat4.compose(m, this.x, this.y + bob * k, this.z, this.rot, k * (2 - sq), k * sq, k * (2 - sq));
      } else mat4.copy(m, this.mats[p.parent]);
      mat4.translate(m, p.pivot[0], p.pivot[1], p.pivot[2]);
      let rx = 0, ry = 0, rz = 0;
      const n = p.name;
      if (n === 'legL' || n === 'leg1' || n === 'leg4') rx = s * 0.7 * sp;
      else if (n === 'legR' || n === 'leg2' || n === 'leg3') rx = -s * 0.7 * sp;
      else if (n === 'armL') { if (this.carry) { rx = -1.25; rz = 0.15; } else { rx = -s * 0.6 * sp; rz = -0.12; } }
      else if (n === 'armR') { if (this.carry) { rx = -1.25; rz = -0.15; } else { rx = s * 0.6 * sp; rz = 0.12; } }
      else if (n === 'head') { rx = Math.sin(this.phase * 2) * 0.04 * sp; rz = Math.sin(this.phase * 0.4) * 0.05; }
      else if (n === 'earL' || n === 'earR' || n === 'tail') rz = Math.sin(this.phase * 1.3 + (n === 'earR' ? 1 : 0)) * 0.12;
      else if (n === 'body') rz = s * 0.04 * sp;
      const ps = this.pose[n];
      if (ps) { rx += ps[0] || 0; ry += ps[1] || 0; rz += ps[2] || 0; }
      if (ry) mat4.rotateY(m, ry);
      if (rx) mat4.rotateX(m, rx);
      if (rz) mat4.rotateZ(m, rz);
      r.add(p.mesh, m, this.tint, extra);
    }
  }
  // world position of a point in a part's space (e.g. carry anchor on the body)
  partPoint(name, x, y, z, out = [0, 0, 0]) {
    const i = this.type.parts.findIndex(p => p.name === name);
    return mat4.transformPoint(out, this.mats[Math.max(0, i)], x, y, z);
  }
}
