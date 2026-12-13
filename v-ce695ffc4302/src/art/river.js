// Across the river: mango trees, tea bushes, their goods, the two kitchens and the tea stall, the ghat and Rafiq's boat.
import { PALETTE as P, shade, roof, door, windowZ, base } from './buildings.js';
const TAU = Math.PI * 2, MANGO = 0xf7b733, BLUSH = 0xf08a3c, TEA = 0x4c9a3a, TEA2 = 0x67b548, TIP = 0xa5d860, CLAY = 0xb8643c, BAMBOO = 0xd8b25a, BREW = 0xa8491c, MILKTEA = 0xd9a066;

function mango(b, x, y, z, r = 0.07, green = false) {
  b.push().t(x, y, z).rz(0.35).s(0.85, 1.2, 0.8).sphere(r, green ? 0x9ccc4a : MANGO, 7, 5).pop();
  if (!green) b.push().t(x + r * 0.3, y + r * 0.35, z + r * 0.25).s(0.8, 0.9, 0.8).sphere(r * 0.72, BLUSH, 5, 3).pop();
}
function mangoTree(b, stage) { // wider and rounder than the apple tree
  const k = [0.45, 0.75, 1][stage];
  b.push().t(0, 0, 0).cyl(0.19, 0.14, 0.06, 0x9a6a43, 10).pop();
  b.tube([[0, 0, 0], [0.03 * k, 0.5 * k, 0], [-0.02 * k, 0.95 * k, 0]], 0.08 * k + 0.02, 0x7d5638, 7);
  [[0, 1.3, 0, 0.56], [-0.38, 1.12, 0.1, 0.38], [0.38, 1.14, -0.02, 0.4], [0.02, 1.08, 0.34, 0.34], [0, 1.15, -0.36, 0.36]]
    .forEach(([x, y, z, r], i) => b.push().t(x * k, y * k, z * k).ico(r * k, i % 2 ? 0x4f9a3c : 0x3f8534, 1, { squash: 0.85 }).pop());
  if (stage === 1) for (let i = 0; i < 7; i++) { const a = i * 0.95; b.push().t(Math.cos(a) * 0.5, 0.85 + (i % 3) * 0.12, Math.sin(a) * 0.45).s(0.7, 1.5, 0.7).sphere(0.05, 0xf3e2a0, 5, 3).pop(); } // blossom
  if (stage === 2) for (const [x, y, z] of [[0.3, 0.88, 0.5], [-0.32, 0.86, 0.48], [0, 1.12, 0.64], [0.66, 0.95, 0.2], [-0.66, 0.95, 0.2], [-0.25, 1.45, 0.45], [0.28, 1.42, 0.45], [0.1, 0.85, -0.6]]) {
    b.push().t(x, y + 0.13, z).cyl(0.008, 0.008, 0.12, 0x6b8a3a, 4).pop(); mango(b, x, y, z, 0.085);
  }
}
function teaBush(b, stage) {
  const k = [0.5, 0.8, 1][stage];
  b.push().t(0, 0.06 * k, 0).cyl(0.05, 0.04, 0.12 * k, 0x7d5638, 6).pop();
  [[0, 0.3, 0, 0.3], [-0.2, 0.25, 0.08, 0.22], [0.2, 0.26, 0.05, 0.22], [0.03, 0.25, -0.2, 0.22]].forEach(([x, y, z, r], i) => b.push().t(x * k, y * k, z * k).ico(r * k, i % 2 ? TEA2 : TEA, 1, { squash: 0.75 }).pop());
  // ready: bright young tips, "two leaves and a bud"
  if (stage === 2) for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.07 + i * 0.026, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.52 - r * r * 2.2;
    for (const s of [-1, 1]) b.push().t(x + s * 0.03, y, z).rz(s * -0.7).s(0.5, 1.5, 0.3).sphere(0.045, TIP, 5, 3).pop();
  }
}
const cup = (b, x, y, z, fill, k = 1) => { b.push().t(x, y, z).s(k, k, k).lathe([[0, 0], [0.045, 0], [0.06, 0.1], [0.052, 0.1]], CLAY, 10).pop(); b.push().t(x, y + 0.088 * k, z).disc(0.052 * k, fill, 10).pop(); };
function post(b, x, z, h, r = 0.06) { b.push().t(x, h / 2, z).cyl(r, r, h, BAMBOO, 7).pop(); }

export const models = {
  crop_mango_0: b => mangoTree(b, 0), crop_mango_1: b => mangoTree(b, 1), crop_mango_2: b => mangoTree(b, 2),
  crop_tea_leaf_0: b => teaBush(b, 0), crop_tea_leaf_1: b => teaBush(b, 1), crop_tea_leaf_2: b => teaBush(b, 2),

  item_mango(b) { // wicker basket of mangoes
    b.push().lathe([[0, 0], [0.13, 0], [0.19, 0.09], [0.17, 0.09]], 0xc98b52, 14).pop();
    b.push().t(0, 0.09, 0).torus(0.18, 0.015, 0x9b6438, 16, 5).pop();
    for (const [x, y, z] of [[-0.08, 0.1, 0.05], [0.08, 0.1, 0.05], [0, 0.1, -0.08], [0, 0.17, 0.02]]) mango(b, x, y, z, 0.07);
  },
  item_amshotto(b) { // folded sheets of dried mango on a leaf
    b.push().t(0, 0.012, 0).s(1.25, 0.07, 0.95).sphere(0.19, P.dleaf, 12, 4).pop();
    for (let i = 0; i < 4; i++) b.push().t(0, 0.045 + i * 0.034, 0).ry(i * 0.09 - 0.12).box(0.3 - i * 0.015, 0.028, 0.2, i % 2 ? 0xe08a24 : 0xc96a1a, 0.01).pop();
    b.push().t(0.02, 0.175, 0).ry(0.2).box(0.04, 0.012, 0.22, 0xfff3d6).pop();
  },
  item_tea_leaf(b) { // basket of green leaves
    b.push().lathe([[0, 0], [0.12, 0], [0.17, 0.11], [0.15, 0.11]], BAMBOO, 12).pop();
    b.push().t(0, 0.1, 0).s(1, 0.6, 1).ico(0.15, TEA2, 1).pop();
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 0.02 + i * 0.012; b.push().t(Math.cos(a) * r, 0.2 - r * 0.45, Math.sin(a) * r).ry(a).rz(0.6).s(1.7, 0.4, 0.8).sphere(0.035, i % 2 ? TIP : TEA, 5, 3).pop(); }
  },
  item_tea(b) { // a tin of tea with a clay cup
    b.push().t(-0.07, 0.11, 0).cyl(0.085, 0.085, 0.22, P.red, 12).pop();
    b.push().t(-0.07, 0.11, 0).cyl(0.087, 0.087, 0.09, P.cream, 12).pop();
    b.push().t(-0.07, 0.235, 0).cyl(0.075, 0.075, 0.035, P.sun, 12).pop();
    b.push().t(-0.07, 0.11, 0.087).s(0.7, 1.2, 0.2).sphere(0.03, TEA, 6, 4).pop();
    cup(b, 0.11, 0, 0.05, BREW, 1.05);
  },
  item_dudh_cha(b) { // three clay cups of milk tea on a tray
    b.push().t(0, 0.015, 0).cyl(0.2, 0.21, 0.03, 0xb8c0c8, 16).pop();
    for (let i = 0; i < 3; i++) cup(b, Math.cos(i * TAU / 3 + 0.5) * 0.1, 0.03, Math.sin(i * TAU / 3 + 0.5) * 0.1, MILKTEA, 1.25);
  },

  amshotto_yard(b) { // open shed where mango pulp dries in the sun
    base(b, 3, 2.4, 0xc98a5e);
    for (const x of [-1.35, 1.35]) { post(b, x, -1.05, 2.5); post(b, x, 0.1, 2.1); }
    b.push().t(0, 0.95, -1.1).box(2.7, 1.6, 0.08, 0xe0b878, 0.02).pop();
    for (let i = 0; i < 9; i++) b.push().t(-1.2 + i * 0.3, 0.95, -1.05).box(0.04, 1.6, 0.03, 0xb98a48).pop();
    b.push().t(0, 2.35, -0.5).rx(0.3).box(3.2, 0.14, 1.75, 0xd8a64a, 0.05).pop();
    for (let i = 0; i < 4; i++) b.push().t(0, 2.6 - i * 0.135, -1.1 + i * 0.43).rx(0.3).box(3.24, 0.05, 0.12, 0xb9852f, 0.02).pop();
    // big pot over the fire, tub of mangoes
    b.push().t(-0.8, 0.16, -0.45).cyl(0.38, 0.34, 0.3, 0x8a5c45, 10).pop(); b.push().t(-0.8, 0.5, -0.45).lathe([[0, 0], [0.25, 0], [0.4, 0.2], [0.34, 0.32]], 0x4a4f58, 14).pop(); b.push().t(-0.8, 0.78, -0.45).disc(0.33, MANGO, 14).pop();
    b.push().t(0.8, 0.16, -0.5).lathe([[0, 0], [0.34, 0], [0.42, 0.3], [0.38, 0.3]], P.wood, 12).pop(); for (let i = 0; i < 7; i++) mango(b, 0.8 + Math.cos(i * 1.05) * 0.2 * (i ? 1 : 0), 0.5 + (i ? 0 : 0.08), -0.5 + Math.sin(i * 1.05) * 0.2 * (i ? 1 : 0), 0.12);
    // drying racks in front
    for (const x of [-0.75, 0.75]) {
      for (const dx of [-0.55, 0.55]) for (const z of [0.5, 1.05]) post(b, x + dx, z, 0.6, 0.04);
      b.push().t(x, 0.62, 0.78).rx(0.12).box(1.3, 0.05, 0.75, 0xe0b878, 0.01).pop();
      for (const dx of [-0.31, 0.31]) b.push().t(x + dx, 0.66, 0.78).rx(0.12).box(0.52, 0.04, 0.58, dx < 0 ? 0xf0a02e : 0xd97a1c, 0.01).pop();
    }
  },
  tea_factory(b) { // green tin house with a chimney, withering trays at the side
    const W = 3, D = 2.2, TIN = 0x6fae8a;
    base(b, W, D);
    b.push().t(0, 1.0, -0.1).box(W, 1.75, D - 0.2, TIN, 0.04).pop();
    for (let i = 0; i < 12; i++) b.push().t(-1.38 + i * 0.25, 1.0, D / 2 - 0.19).box(0.07, 1.7, 0.04, shade(TIN, i % 2 ? 1.14 : 0.88), 0.01).pop();
    b.push().t(0, 0, -0.1); roof(b, W + 0.4, D + 0.3, 1.0, 0xc7543f, 1.86, 4, 9); b.pop();
    door(b, 0, D / 2 - 0.16, 0.8, 1.25, P.dwood, P.cream);
    for (const x of [-1, 1]) windowZ(b, x, 1.15, D / 2 - 0.16, 0.5, 0.45, P.cream, P.wood);
    b.push().t(1.05, 2.7, -0.5).cyl(0.17, 0.15, 1.5, 0x9a5a48, 10).pop(); b.push().t(1.05, 3.45, -0.5).cyl(0.21, 0.21, 0.12, 0x7a4436, 10).pop();
    b.push().t(0, 2.2, D / 2 + 0.2).box(1.3, 0.5, 0.08, P.cream, 0.03).pop(); // sign: a tea sprig
    for (const [x, r] of [[-0.2, 0.7], [0.2, -0.7], [0, 0]]) b.push().t(x, 2.2, D / 2 + 0.25).rz(r).s(0.5, 1.3, 0.25).sphere(0.15, x ? TEA2 : TIP, 8, 5).pop();
    for (let i = 0; i < 3; i++) { b.push().t(-1.2 + i * 0.1, 0.22 + i * 0.16, D / 2 + 0.25).box(0.6, 0.05, 0.4, BAMBOO, 0.01).pop(); b.push().t(-1.2 + i * 0.1, 0.27 + i * 0.16, D / 2 + 0.25).box(0.5, 0.05, 0.3, i % 2 ? TEA : TEA2, 0.02).pop(); }
  },
  tea_tong(b) { // the roadside tea stall: kettle, jars of biscuits, bench
    base(b, 3, 2.2, 0xb8875e);
    for (const x of [-1.35, 1.35]) { post(b, x, -0.95, 2.5); post(b, x, 0.65, 2.2); }
    b.push().t(0, 1.1, -1.0).box(2.7, 1.9, 0.08, 0x3f8f9a, 0.02).pop();
    for (const x of [-1.38, 1.38]) b.push().t(x, 0.7, -0.4).box(0.07, 1.1, 1.2, 0x3f8f9a, 0.02).pop();
    for (let i = 0; i < 8; i++) b.push().t(-1.4 + i * 0.4, 2.42, -0.1).rx(0.17).box(0.4, 0.08, 2.4, i % 2 ? P.cream : P.red, 0.02).pop();
    b.push().t(0, 0.55, 0.35).box(2.6, 0.8, 0.6, P.wood, 0.04).pop(); b.push().t(0, 0.98, 0.37).box(2.75, 0.08, 0.75, P.dwood, 0.02).pop();
    // stove and kettle
    b.push().t(-0.75, 1.02, 0.35).cyl(0.24, 0.22, 0.14, 0x4a4f58, 10).pop();
    b.push().t(-0.75, 1.16, 0.35).lathe([[0, 0], [0.2, 0], [0.23, 0.12], [0.12, 0.27], [0, 0.29]], 0xc2cad2, 14).pop();
    b.tube([[-0.55, 1.25, 0.35], [-0.42, 1.32, 0.35], [-0.36, 1.45, 0.35]], 0.03, 0xaab4be, 6); b.tube([[-0.9, 1.4, 0.35], [-0.75, 1.62, 0.35], [-0.6, 1.4, 0.35]], 0.018, 0x4a4f58, 5);
    for (let i = 0; i < 3; i++) { b.push().t(0.45 + i * 0.32, 1.02, 0.25).cyl(0.12, 0.12, 0.28, P.glass, 10).pop(); b.push().t(0.45 + i * 0.32, 1.03, 0.25).cyl(0.1, 0.1, 0.2, [0xe0a24a, 0xf2d08a, 0xb5763a][i], 10).pop(); b.push().t(0.45 + i * 0.32, 1.3, 0.25).cyl(0.125, 0.125, 0.06, [P.red, P.sun, P.teal][i], 10).pop(); }
    for (let i = 0; i < 4; i++) cup(b, -0.15 + i * 0.14, 1.02, 0.6, MILKTEA, 0.95);
    b.push().t(0, 0.35, 1.05).box(2, 0.07, 0.3, P.wood, 0.02).pop(); for (const x of [-0.85, 0.85]) b.push().t(x, 0.17, 1.05).box(0.08, 0.3, 0.26, P.dwood).pop();
    for (const [x, c] of [[-1, 0xf0c040], [-0.82, 0xf0c040]]) b.push().t(x, 1.85, 0.75).rz(0.2).s(0.5, 1.5, 0.5).sphere(0.09, c, 7, 5).pop(); // bananas
  },

  ferry_ghat(b) { // bamboo landing: starts at the bank (origin) and reaches over the water along +X
    for (let i = 0; i < 12; i++) b.push().t(i * 0.31, 0.28, 0).box(0.27, 0.08, 1.7, i % 2 ? BAMBOO : 0xc9a24c, 0.02).pop();
    for (const z of [-0.85, 0.85]) {
      for (const x of [0, 1.7, 3.4]) { b.push().t(x, 0.35, z).cyl(0.08, 0.08, 1.5, 0xb48a3e, 7).pop(); b.push().t(x, 1.12, z).sphere(0.1, 0xb48a3e, 7, 5).pop(); }
      b.tube([[0, 0.95, z], [0.85, 0.82, z], [1.7, 0.95, z], [2.55, 0.82, z], [3.4, 0.95, z]], 0.025, 0xe8dcc0, 5);
    }
    b.push().t(-0.45, 0.06, 0).box(0.7, 0.12, 1.5, 0xb8b2a7, 0.04).pop();
    for (const z of [-1, 1]) { b.push().t(-0.4, 1.0, z * 0.95).cyl(0.04, 0.04, 2, P.dwood, 6).pop(); b.push().t(-0.15, 1.75, z * 0.95).box(0.5, 0.34, 0.03, z > 0 ? P.red : 0x2f9e5a, 0.01).pop(); }
  },
  nouka(b) { // wooden boat along X with a woven roof at one end; the water line is y = 0
    const L = 2.3, hull = [], top = [];
    for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, w = 0.78 * Math.sqrt(1 - Math.abs(u) ** 2.6), y = 0.42 + u * u * u * u * 0.55; hull.push([u * L, w, y]); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const [x0, w0, y0] = hull[i], [x1, w1, y1] = hull[i + 1], dx = x1 - x0, dz = (w1 - w0) * s, a = Math.atan2(dz, dx), len = Math.hypot(dx, dz) + 0.05;
        b.push().t((x0 + x1) / 2, (y0 + y1) / 4 + 0.02, s * (w0 + w1) / 2).ry(-a).box(len, (y0 + y1) / 2, 0.09, i % 2 ? 0x6e4630 : 0x7a4e35, 0.01).pop();
      }
      top.push(hull.map(([x, w, y]) => [x, y + 0.02, s * w])); b.tube(top[top.length - 1], 0.05, 0xc94f3d, 6);
    }
    for (let i = 0; i < 9; i++) { const x = -1.6 + i * 0.4, w = 0.74 * Math.sqrt(1 - Math.abs(x / L) ** 2.6); b.push().t(x, 0.22, 0).box(0.37, 0.06, w * 2, i % 2 ? P.wood : shade(P.wood, 0.9), 0.01).pop(); }
    // the chhoi: a bent bamboo-mat roof near the stern
    for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, c = Math.cos(a), s = Math.sin(a); b.push().t(-0.95, 0.42 + s * 0.85, c * 0.68).rx(Math.PI / 2 - a).box(1.1, 0.06, 0.37, i % 2 ? 0xe0b55c : 0xcf9f45, 0.01).pop(); }
    for (const x of [-1.5, -0.4]) { const arc = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; arc.push([x, 0.42 + Math.sin(a) * 0.9, Math.cos(a) * 0.72]); } b.tube(arc, 0.035, 0x8a5a30, 5); }
    for (const z of [-0.16, 0.16]) b.push().t(2.05, 0.72, z).s(1, 1, 0.4).sphere(0.07, 0xfafafa, 7, 5).pop(); // painted eyes at the bow
  },
};
