// MeshBuilder: builds low-poly, vertex-coloured meshes from simple shapes.
// Every shape is centred on the local origin and placed with the transform stack:
//   const b = new MeshBuilder();
//   b.push().t(0, 0.5, 0).box(1, 1, 1, 0xff8844, 0.08).pop();
//   const data = b.build({ ao: 0.3 });           // -> plain arrays for Renderer.createMesh
// Winding is fixed automatically (outward normals), so shapes can be written in any order.
import { mat4, hex, rng } from './math.js';

const TMP = [0, 0, 0];

export class MeshBuilder {
  constructor(seed = 7) {
    this.P = []; this.N = []; this.C = []; this.I = [];
    this.m = mat4.create();
    this.stack = [];
    this.nm = new Float32Array(9);
    this.flip = false;
    this.dirty = true;
    this.rand = rng(seed);
  }

  // ---- transform stack (all post-multiply, like a scene graph) ----
  push() { this.stack.push(new Float32Array(this.m)); return this; }
  pop() { this.m = this.stack.pop() || mat4.create(); this.dirty = true; return this; }
  t(x, y, z) { mat4.translate(this.m, x, y, z); this.dirty = true; return this; }
  rx(a) { mat4.rotateX(this.m, a); this.dirty = true; return this; }
  ry(a) { mat4.rotateY(this.m, a); this.dirty = true; return this; }
  rz(a) { mat4.rotateZ(this.m, a); this.dirty = true; return this; }
  s(x, y = x, z = x) { mat4.scale(this.m, x, y, z); this.dirty = true; return this; }

  _updateNormalMatrix() {
    const m = this.m;
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    // cofactors of the 3x3 (inverse-transpose up to 1/det)
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
    const D = -(b * i - c * h), E = a * i - c * g, F = -(a * h - b * g);
    const G = b * f - c * e, H = -(a * f - c * d), I = a * e - b * d;
    const det = a * A + b * B + c * C;
    const s = det < 0 ? -1 : 1;
    const n = this.nm;
    // column-major 3x3: column j = normal basis for input axis j
    n[0] = A * s; n[1] = B * s; n[2] = C * s;
    n[3] = D * s; n[4] = E * s; n[5] = F * s;
    n[6] = G * s; n[7] = H * s; n[8] = I * s;
    this.flip = det < 0;
    this.dirty = false;
  }

  // Add one vertex (local coords + local normal); returns its index.
  v(x, y, z, nx, ny, nz, col) {
    if (this.dirty) this._updateNormalMatrix();
    const m = this.m, n = this.nm;
    this.P.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
    let wx = n[0] * nx + n[3] * ny + n[6] * nz, wy = n[1] * nx + n[4] * ny + n[7] * nz, wz = n[2] * nx + n[5] * ny + n[8] * nz;
    const l = Math.hypot(wx, wy, wz) || 1;
    this.N.push(wx / l, wy / l, wz / l);
    this.C.push(col[0], col[1], col[2]);
    return this.P.length / 3 - 1;
  }
  tri(a, b, c) { if (this.flip) this.I.push(a, c, b); else this.I.push(a, b, c); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }

  // Flat polygon from local points; orientation fixed so the normal points away from `out` hint
  // (a local-space point that lies "inside" the shape) -- convex shapes pass their centre.
  poly(pts, col, inside = null, normal = null) {
    let nx, ny, nz;
    if (normal) { [nx, ny, nz] = normal; }
    else {
      // Newell's method
      nx = 0; ny = 0; nz = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        nx += (p[1] - q[1]) * (p[2] + q[2]);
        ny += (p[2] - q[2]) * (p[0] + q[0]);
        nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      if (inside) {
        let cx = 0, cy = 0, cz = 0;
        for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
        cx /= pts.length; cy /= pts.length; cz /= pts.length;
        if (nx * (cx - inside[0]) + ny * (cy - inside[1]) + nz * (cz - inside[2]) < 0) {
          pts = pts.slice().reverse(); nx = -nx; ny = -ny; nz = -nz;
        }
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    const idx = pts.map(p => this.v(p[0], p[1], p[2], nx, ny, nz, col));
    for (let i = 1; i < idx.length - 1; i++) this.tri(idx[0], idx[i], idx[i + 1]);
    return this;
  }

  _col(c, jitter = 0) {
    const k = hex(c);
    if (!jitter) return k;
    const j = 1 + (this.rand() * 2 - 1) * jitter;
    return [Math.min(1, k[0] * j), Math.min(1, k[1] * j), Math.min(1, k[2] * j)];
  }

  // ---- shapes ----

  // Box w x h x d centred on origin. bevel > 0 cuts every edge (toy-block look).
  box(w, h, d, color, bevel = 0, jitter = 0) {
    const col = this._col(color, jitter);
    const hx = w / 2, hy = h / 2, hz = d / 2;
    const b = Math.min(bevel, hx * 0.95, hy * 0.95, hz * 0.95);
    const O = [0, 0, 0];
    if (b <= 0) {
      for (const s of [-1, 1]) {
        this.poly([[s * hx, -hy, -hz], [s * hx, hy, -hz], [s * hx, hy, hz], [s * hx, -hy, hz]], col, O);
        this.poly([[-hx, s * hy, -hz], [hx, s * hy, -hz], [hx, s * hy, hz], [-hx, s * hy, hz]], col, O);
        this.poly([[-hx, -hy, s * hz], [hx, -hy, s * hz], [hx, hy, s * hz], [-hx, hy, s * hz]], col, O);
      }
      return this;
    }
    const X = (sx, sy, sz) => [sx * hx, sy * (hy - b), sz * (hz - b)];
    const Y = (sx, sy, sz) => [sx * (hx - b), sy * hy, sz * (hz - b)];
    const Z = (sx, sy, sz) => [sx * (hx - b), sy * (hy - b), sz * hz];
    const S = [-1, 1];
    for (const s of S) {
      this.poly([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)], col, O);
      this.poly([Y(-1, s, -1), Y(1, s, -1), Y(1, s, 1), Y(-1, s, 1)], col, O);
      this.poly([Z(-1, -1, s), Z(1, -1, s), Z(1, 1, s), Z(-1, 1, s)], col, O);
    }
    for (const a of S) for (const c of S) {
      this.poly([X(a, c, -1), X(a, c, 1), Y(a, c, 1), Y(a, c, -1)], col, O);   // x-y edges
      this.poly([X(a, -1, c), X(a, 1, c), Z(a, 1, c), Z(a, -1, c)], col, O);   // x-z edges
      this.poly([Y(-1, a, c), Y(1, a, c), Z(1, a, c), Z(-1, a, c)], col, O);   // y-z edges
    }
    for (const sx of S) for (const sy of S) for (const sz of S) this.poly([X(sx, sy, sz), Y(sx, sy, sz), Z(sx, sy, sz)], col, O);
    return this;
  }

  // Cylinder / cone / frustum along Y, centred (y from -h/2 to h/2).
  cyl(rb, rt, h, color, seg = 12, opt = {}) {
    const { flat = false, caps = true, jitter = 0, top = true, bottom = true } = opt;
    const col = this._col(color, jitter);
    const hy = h / 2;
    const slope = (rb - rt) / h; // normal y component per unit radial
    if (flat) {
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const pts = [[rb * c0, -hy, rb * s0], [rb * c1, -hy, rb * s1], [rt * c1, hy, rt * s1], [rt * c0, hy, rt * s0]];
        if (rt === 0) pts.splice(3, 1); else if (rb === 0) pts.splice(0, 1);
        this.poly(pts, col, [0, 0, 0]);
      }
    } else {
      const ring0 = [], ring1 = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const l = Math.hypot(1, slope);
        ring0.push(this.v(rb * c, -hy, rb * s, c / l, slope / l, s / l, col));
        ring1.push(this.v(rt * c, hy, rt * s, c / l, slope / l, s / l, col));
      }
      for (let i = 0; i < seg; i++) {
        // outward winding: looking from outside, (bottom i, top i, top i+1, bottom i+1) must be CCW
        this.quad(ring0[i], ring1[i], ring1[i + 1], ring0[i + 1]);
      }
    }
    if (caps) {
      if (top && rt > 0) this._disc(rt, hy, 1, seg, col);
      if (bottom && rb > 0) this._disc(rb, -hy, -1, seg, col);
    }
    return this;
  }
  cone(r, h, color, seg = 10, opt = {}) { return this.cyl(r, 0, h, color, seg, opt); }

  _disc(r, y, dir, seg, col) {
    const c = this.v(0, y, 0, 0, dir, 0, col);
    const ring = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      ring.push(this.v(r * Math.cos(a), y, r * Math.sin(a), 0, dir, 0, col));
    }
    for (let i = 0; i < seg; i++) {
      if (dir > 0) this.tri(c, ring[i + 1], ring[i]); else this.tri(c, ring[i], ring[i + 1]);
    }
  }
  // Flat disc in XZ facing +Y (markers, coins faces, puddles).
  disc(r, color, seg = 16) { this._disc(r, 0, 1, seg, this._col(color)); return this; }

  // UV sphere (use s() for ellipsoids). flat=true gives faceted low-poly look.
  sphere(r, color, seg = 12, rings = 8, opt = {}) {
    const { flat = false, jitter = 0, cut = 1 } = opt; // cut<1 -> only the top part (0..1 of height from top)
    const col = this._col(color, jitter);
    const pt = (i, j) => {
      const th = (j / rings) * Math.PI * cut, ph = (i / seg) * Math.PI * 2;
      return [r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)];
    };
    if (flat) {
      for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
        const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
        if (j === 0) this.poly([a, c, d], col, [0, 0, 0]);
        else if (j === rings - 1 && cut >= 1) this.poly([a, b, c], col, [0, 0, 0]);
        else this.poly([a, b, c, d], col, [0, 0, 0]);
      }
      return this;
    }
    const idx = [];
    for (let j = 0; j <= rings; j++) {
      const row = [];
      for (let i = 0; i <= seg; i++) {
        const p = pt(i, j);
        row.push(this.v(p[0], p[1], p[2], p[0] / r, p[1] / r, p[2] / r, col));
      }
      idx.push(row);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = idx[j][i], b = idx[j][i + 1], c = idx[j + 1][i + 1], d = idx[j + 1][i];
      this.quad(a, b, c, d); // counter-clockwise seen from outside
    }
    if (cut < 1) { // close the cut with a flat cap
      const th = Math.PI * cut, y = r * Math.cos(th), rr = r * Math.sin(th);
      this._disc(rr, y, -1, seg, col);
    }
    return this;
  }

  // Icosphere: faceted blobs for bushes, trees, rocks. jitter moves vertices radially.
  ico(r, color, detail = 1, opt = {}) {
    const { flat = true, wobble = 0, jitter = 0, squash = 1 } = opt;
    const t = (1 + Math.sqrt(5)) / 2;
    let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
      .map(p => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < detail; d++) {
      const cache = new Map(), NF = [];
      const mid = (a, b) => {
        const k = a < b ? a + '_' + b : b + '_' + a;
        if (cache.has(k)) return cache.get(k);
        const p = V[a], q = V[b];
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
        const l = Math.hypot(...m);
        V.push([m[0] / l, m[1] / l, m[2] / l]);
        cache.set(k, V.length - 1);
        return V.length - 1;
      };
      for (const [a, b, c] of F) {
        const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        NF.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      F = NF;
    }
    const R = V.map(p => {
      const k = 1 + (wobble ? (this.rand() * 2 - 1) * wobble : 0);
      return [p[0] * r * k, p[1] * r * k * squash, p[2] * r * k];
    });
    if (flat) {
      for (const f of F) this.poly([R[f[0]], R[f[1]], R[f[2]]], this._col(color, jitter), [0, 0, 0]);
    } else {
      const col = this._col(color, jitter);
      const ids = R.map((p, i) => this.v(p[0], p[1], p[2], V[i][0], V[i][1] / (squash || 1), V[i][2], col));
      for (const f of F) {
        // icosahedron faces above are CCW from outside
        this.tri(ids[f[0]], ids[f[1]], ids[f[2]]);
      }
    }
    return this;
  }

  // Surface of revolution around Y. profile = [[radius, y], ...] from bottom to top.
  lathe(profile, color, seg = 16, opt = {}) {
    const { flat = false, jitter = 0, capBottom = true, capTop = true } = opt;
    const col = this._col(color, jitter);
    const n = profile.length;
    if (flat) {
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        const [r0, y0] = profile[j], [r1, y1] = profile[j + 1];
        const pts = [[r0 * Math.cos(a0), y0, r0 * Math.sin(a0)], [r0 * Math.cos(a1), y0, r0 * Math.sin(a1)], [r1 * Math.cos(a1), y1, r1 * Math.sin(a1)], [r1 * Math.cos(a0), y1, r1 * Math.sin(a0)]];
        if (r1 === 0) pts.splice(3, 1); else if (r0 === 0) pts.splice(0, 1);
        const mid = [0, (y0 + y1) / 2, 0];
        this.poly(pts, col, mid);
      }
    } else {
      // smooth normals from profile tangents
      const nrm = profile.map((p, j) => {
        const a = profile[Math.max(0, j - 1)], b = profile[Math.min(n - 1, j + 1)];
        const dr = b[0] - a[0], dy = b[1] - a[1];
        const l = Math.hypot(dr, dy) || 1;
        return [dy / l, -dr / l]; // (radial, y)
      });
      const rows = [];
      for (let j = 0; j < n; j++) {
        const row = [];
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          const [r, y] = profile[j], [nr, ny] = nrm[j];
          row.push(this.v(r * c, y, r * s, nr * c, ny, nr * s, col));
        }
        rows.push(row);
      }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
        this.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
      }
    }
    if (capBottom && profile[0][0] > 0) this._disc(profile[0][0], profile[0][1], -1, seg, col);
    if (capTop && profile[n - 1][0] > 0) this._disc(profile[n - 1][0], profile[n - 1][1], 1, seg, col);
    return this;
  }

  capsule(r, h, color, seg = 12, opt = {}) {
    const prof = [];
    const k = 4;
    for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 + (i / k) * Math.PI / 2; prof.push([r * Math.cos(a), -h / 2 + r * Math.sin(a)]); }
    for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI / 2; prof.push([r * Math.cos(a), h / 2 + r * Math.sin(a)]); }
    prof[0][0] = 0; prof[prof.length - 1][0] = 0;
    return this.lathe(prof, color, seg, { capBottom: false, capTop: false, ...opt });
  }

  // Torus lying flat (hole along Y).
  torus(R, r, color, seg = 16, tube = 8, opt = {}) {
    const col = this._col(color, opt.jitter || 0);
    const rows = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const row = [];
      for (let j = 0; j <= tube; j++) {
        const b = (j / tube) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
        row.push(this.v((R + r * cb) * ca, r * sb, (R + r * cb) * sa, cb * ca, sb, cb * sa, col));
      }
      rows.push(row);
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) {
      this.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
    }
    return this;
  }

  // Triangular prism (roofs). Ridge runs along X, width w, depth d (Z), height h, base at y=0.
  prism(w, h, d, color, opt = {}) {
    const col = this._col(color, opt.jitter || 0);
    const hx = w / 2, hz = d / 2;
    const c = [0, h / 3, 0];
    this.poly([[-hx, 0, -hz], [hx, 0, -hz], [hx, h, 0], [-hx, h, 0]], col, c);
    this.poly([[-hx, 0, hz], [hx, 0, hz], [hx, h, 0], [-hx, h, 0]], col, c);
    this.poly([[-hx, 0, -hz], [-hx, 0, hz], [-hx, h, 0]], col, c);
    this.poly([[hx, 0, -hz], [hx, 0, hz], [hx, h, 0]], col, c);
    if (opt.bottom) this.poly([[-hx, 0, -hz], [hx, 0, -hz], [hx, 0, hz], [-hx, 0, hz]], col, c);
    return this;
  }

  // Thin flat quad in XZ facing +Y, centred.
  plane(w, d, color) {
    const col = this._col(color);
    const hx = w / 2, hz = d / 2;
    const a = this.v(-hx, 0, -hz, 0, 1, 0, col), b = this.v(hx, 0, -hz, 0, 1, 0, col);
    const c = this.v(hx, 0, hz, 0, 1, 0, col), e = this.v(-hx, 0, hz, 0, 1, 0, col);
    this.quad(a, e, c, b);
    return this;
  }

  // Tube along a polyline (stems, vines, handles). radius may be a number or array per point.
  tube(points, radius, color, seg = 6, opt = {}) {
    const col = this._col(color, opt.jitter || 0);
    const n = points.length;
    const rad = i => (Array.isArray(radius) ? radius[i] : radius);
    let ref = [0, 0, 1];
    const rows = [];
    for (let i = 0; i < n; i++) {
      const p = points[i], a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      if (Math.abs(tx * ref[0] + ty * ref[1] + tz * ref[2]) > 0.95) ref = Math.abs(ty) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      // u = normalize(ref x t), w = t x u
      let ux = ref[1] * tz - ref[2] * ty, uy = ref[2] * tx - ref[0] * tz, uz = ref[0] * ty - ref[1] * tx;
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
      ref = [wx, wy, wz];
      const row = [];
      for (let k = 0; k <= seg; k++) {
        const ang = (k / seg) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
        const nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s;
        const r = rad(i);
        row.push(this.v(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, col));
      }
      rows.push(row);
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
      this.quad(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]);
    }
    // fix winding per tube by checking first quad orientation against its outward normal
    return this;
  }

  // Extruded flat shape (stars, hearts, signs). shape = [[x,y],...] CCW in XY, extruded along Z by depth (centred).
  extrude(shape, depth, color, opt = {}) {
    const col = this._col(color, opt.jitter || 0);
    const hz = depth / 2;
    const n = shape.length;
    let cx = 0, cy = 0;
    for (const p of shape) { cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    // front/back as fans from centroid (fine for star-convex shapes)
    for (const z of [hz, -hz]) {
      const c = this.v(cx, cy, z, 0, 0, Math.sign(z), col);
      const ring = shape.map(p => this.v(p[0], p[1], z, 0, 0, Math.sign(z), col));
      for (let i = 0; i < n; i++) {
        const a = ring[i], b = ring[(i + 1) % n];
        if (z > 0) this.tri(c, a, b); else this.tri(c, b, a);
      }
    }
    for (let i = 0; i < n; i++) {
      const p = shape[i], q = shape[(i + 1) % n];
      this.poly([[p[0], p[1], -hz], [q[0], q[1], -hz], [q[0], q[1], hz], [p[0], p[1], hz]], col, [cx, cy, 0]);
    }
    return this;
  }

  // Append an already-built mesh (from build()) through the current transform.
  add(data) {
    const base = this.P.length / 3;
    const p = data.positions, nn = data.normals, c = data.colors;
    for (let i = 0; i < p.length; i += 3) this.v(p[i], p[i + 1], p[i + 2], nn[i], nn[i + 1], nn[i + 2], [c[i], c[i + 1], c[i + 2]]);
    const idx = data.indices;
    for (let i = 0; i < idx.length; i += 3) this.tri(base + idx[i], base + idx[i + 1], base + idx[i + 2]);
    return this;
  }

  get vertexCount() { return this.P.length / 3; }

  // Finish. ao: darken low vertices (fake contact shadow), 0..1 strength over aoHeight metres.
  build(opt = {}) {
    const { ao = 0, aoHeight = 0.6, aoFloor = null } = opt;
    const pos = new Float32Array(this.P), nrm = new Float32Array(this.N), col = new Float32Array(this.C);
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    if (ao > 0) {
      const floor = aoFloor == null ? minY : aoFloor;
      for (let i = 0; i < pos.length; i += 3) {
        let t = (pos[i + 1] - floor) / aoHeight; t = t < 0 ? 0 : t > 1 ? 1 : t;
        t = t * t * (3 - 2 * t);
        const k = 1 - ao * (1 - t);
        col[i] *= k; col[i + 1] *= k; col[i + 2] *= k;
      }
    }
    const vcount = pos.length / 3;
    const indices = vcount > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
    let r2 = 0;
    for (let i = 0; i < pos.length; i += 3) {
      const dx = pos[i] - cx, dy = pos[i + 1] - cy, dz = pos[i + 2] - cz;
      const d = dx * dx + dy * dy + dz * dz; if (d > r2) r2 = d;
    }
    return {
      positions: pos, normals: nrm, colors: col, indices,
      bounds: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ], center: [cx, cy, cz], radius: Math.sqrt(r2) },
    };
  }
}

// Convenience: build a mesh from a function (b) => void
export function makeMesh(fn, opt = {}, seed = 7) {
  const b = new MeshBuilder(seed);
  fn(b);
  return b.build(opt);
}
