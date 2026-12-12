// Crops: three growth stages each (0 sprout, 1 growing, 2 ripe). Base at y=0, footprint <= 0.7 m.
const LEAF = 0x6cbf45, DLEAF = 0x4f9e3a, LLEAF = 0x8fd85a, MOUND = 0x7a5233;
const TAU = Math.PI * 2;

// flat leaf blade from (x,y,z) outward along yaw, tilted up by `up` radians
function leaf(b, x, y, z, yaw, up, len, w, col) {
  b.push().t(x, y, z).ry(yaw).rz(up).t(len / 2, 0, 0).s(len / 2, 0.022, w / 2).sphere(1, col, 6, 3).pop();
}
// ring of leaves
function rosette(b, n, y, len, w, up, col, off = 0, col2 = col) {
  for (let i = 0; i < n; i++) leaf(b, 0, y, 0, off + (i / n) * TAU, up, len, w, i % 2 ? col2 : col);
}
function mound(b, r = 0.13) { b.push().t(0, 0.012, 0).s(1, 0.35, 1).sphere(r, MOUND, 8, 3, { cut: 0.5 }).pop(); }
function sprout(b, col = LLEAF, h = 0.1) {
  mound(b);
  b.push().t(0, h / 2, 0).cyl(0.012, 0.01, h, DLEAF, 5, { caps: false }).pop();
  leaf(b, 0, h, 0, 0.3, 0.5, 0.11, 0.07, col);
  leaf(b, 0, h, 0, Math.PI + 0.3, 0.5, 0.11, 0.07, col);
}
function stem(b, pts, r, col = DLEAF) { b.tube(pts, r, col, 5); }

export const models = {
  // ---------------- carrot ----------------
  crop_carrot_0(b) { sprout(b, LLEAF, 0.08); },
  crop_carrot_1(b) {
    mound(b, 0.16);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      stem(b, [[0, 0.02, 0], [Math.cos(a) * 0.05, 0.14, Math.sin(a) * 0.05], [Math.cos(a) * 0.1, 0.24, Math.sin(a) * 0.1]], 0.012);
      b.push().t(Math.cos(a) * 0.11, 0.26, Math.sin(a) * 0.11).ico(0.055, i % 2 ? LEAF : LLEAF, 0, { wobble: 0.15 }).pop();
    }
    b.push().t(0, 0.03, 0).cyl(0.05, 0.035, 0.04, 0xff8a2a, 8).pop();
  },
  crop_carrot_2(b) {
    mound(b, 0.22);
    for (const [x, z, h] of [[-0.09, -0.04, 0.13], [0.09, -0.05, 0.11], [0, 0.09, 0.12]]) {
      b.push().t(x, h / 2, z).cyl(0.065, 0.075, h, 0xff7a1a, 8).pop();          // chunky orange shoulder
      b.push().t(x, h, z).s(1, 0.45, 1).sphere(0.065, 0xff9a35, 8, 3, { cut: 0.5 }).pop();
      b.push().t(x, h * 0.45, z).torus(0.072, 0.006, 0xd9661a, 8, 3).pop();
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + x * 9, k = 0.09;
        stem(b, [[x, h, z], [x + Math.cos(a) * k * 0.4, h + 0.12, z + Math.sin(a) * k * 0.4], [x + Math.cos(a) * k, h + 0.22, z + Math.sin(a) * k]], 0.012, LEAF);
        b.push().t(x + Math.cos(a) * k, h + 0.24, z + Math.sin(a) * k).ico(0.055, i % 2 ? LEAF : LLEAF, 0, { wobble: 0.2 }).pop();
      }
    }
  },
  // ---------------- wheat ----------------
  crop_wheat_0(b) {
    mound(b);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; leaf(b, Math.cos(a) * 0.03, 0.01, Math.sin(a) * 0.03, a, 1.2, 0.16, 0.03, LLEAF); }
  },
  crop_wheat_1(b) {
    mound(b, 0.16);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, r = 0.06;
      leaf(b, Math.cos(a) * r, 0.01, Math.sin(a) * r, a + 0.3, 1.15 + (i % 3) * 0.08, 0.42 + (i % 2) * 0.1, 0.045, i % 2 ? LEAF : 0x9ad85a);
    }
  },
  crop_wheat_2(b) {
    mound(b, 0.18);
    const G = 0xf2c23a, G2 = 0xffd75a, ST = 0xd9a63a;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + 0.4, r = i === 0 ? 0 : 0.11, h = 0.75 + (i % 3) * 0.08;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, lean = r ? 1.25 : 1;
      const tx = x * lean * 1.4, tz = z * lean * 1.4;
      stem(b, [[x * 0.3, 0, z * 0.3], [x, h * 0.5, z], [tx, h, tz]], 0.012, ST);
      b.push().t(tx, h + 0.11, tz).s(1, 2.6, 1).ico(0.05, i % 2 ? G : G2, 0).pop();
      if (i % 2) leaf(b, x * 0.6, 0.2, z * 0.6, a, 0.7, 0.2, 0.04, 0xc9b24a);
    }
    b.push().t(0, 0.32, 0).torus(0.075, 0.018, 0xc98b52, 10, 4).pop(); // bundle tie
  },
  // ---------------- rice (stands in water, so no soil mounds) ----------------
  crop_rice_0(b) {
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; leaf(b, Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03, a, 1.25, 0.22, 0.03, i % 2 ? LLEAF : 0xa8e070); }
  },
  crop_rice_1(b) {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, r = 0.05 + (i % 3) * 0.03;
      leaf(b, Math.cos(a) * r, 0, Math.sin(a) * r, a + 0.2, 1.1 + (i % 3) * 0.12, 0.44 + (i % 2) * 0.1, 0.045, i % 2 ? 0x7ed04a : LLEAF);
    }
  },
  crop_rice_2(b) {
    for (let i = 0; i < 8; i++) leaf(b, 0, 0, 0, i / 8 * TAU, 1.0 + (i % 2) * 0.2, 0.46, 0.05, i % 2 ? 0xa9c94a : 0x8fbf45);
    for (let i = 0; i < 9; i++) { // heavy ears bow outward and down
      const a = i / 9 * TAU + 0.2, c = Math.cos(a), s = Math.sin(a), h = 0.6 + (i % 3) * 0.06;
      stem(b, [[c * 0.04, 0, s * 0.04], [c * 0.09, h * 0.65, s * 0.09], [c * 0.17, h, s * 0.17], [c * 0.27, h - 0.06, s * 0.27]], 0.011, 0xc2b04a);
      for (let k = 0; k < 4; k++) b.push().t(c * (0.17 + k * 0.042), h + 0.01 - k * k * 0.024, s * (0.17 + k * 0.042)).ry(-a).rz(-0.3 - k * 0.28).s(1.7, 0.75, 0.75).ico(0.038, k % 2 ? 0xf0c04a : 0xdca637, 0).pop();
    }
  },
  // ---------------- corn ----------------
  crop_corn_0(b) { sprout(b, LLEAF, 0.12); leaf(b, 0, 0.1, 0, 1.8, 1.0, 0.1, 0.04, LEAF); },
  crop_corn_1(b) {
    mound(b, 0.16);
    b.push().t(0, 0.28, 0).cyl(0.03, 0.02, 0.56, LEAF, 6).pop();
    for (let i = 0; i < 6; i++) leaf(b, 0, 0.12 + i * 0.08, 0, i * 2.4, 0.45, 0.3 - i * 0.025, 0.07, i % 2 ? LEAF : LLEAF);
  },
  crop_corn_2(b) {
    mound(b, 0.2);
    b.push().t(0, 0.5, 0).cyl(0.06, 0.04, 1.0, LEAF, 7).pop();
    for (let i = 0; i < 8; i++) leaf(b, 0, 0.12 + i * 0.11, 0, i * 2.4 + 0.5, 0.3, 0.4 - i * 0.025, 0.14, i % 2 ? DLEAF : LEAF);
    for (let i = 0; i < 5; i++) b.push().t(0, 1.0, 0).ry(i * 1.26).rz(0.35).t(0, 0.07, 0).cyl(0.012, 0.006, 0.16, 0xe8c26a, 4).pop(); // tassel
    for (const [yaw, y] of [[-0.3, 0.5], [3.4, 0.6]]) {
      b.push().t(0, y, 0).ry(yaw).t(0.13, 0, 0).rz(-0.5);
      b.push().s(0.085, 0.17, 0.085).sphere(1, 0xffd23a, 8, 5).pop();          // big cob
      leaf(b, 0, -0.12, 0, 0, 1.3, 0.24, 0.09, LLEAF); leaf(b, 0, -0.12, 0, Math.PI, 1.3, 0.24, 0.09, LEAF); // husk
      b.pop();
    }
  },
  // ---------------- tomato ----------------
  crop_tomato_0(b) { sprout(b, LEAF, 0.1); },
  crop_tomato_1(b) {
    mound(b, 0.16);
    b.push().t(0.06, 0.3, 0).cyl(0.012, 0.012, 0.6, 0xc98b52, 5).pop();
    stem(b, [[0, 0, 0], [0.02, 0.2, 0], [0.05, 0.42, 0]], 0.016);
    for (let i = 0; i < 5; i++) b.push().t(Math.cos(i * 2.4) * 0.08, 0.15 + i * 0.07, Math.sin(i * 2.4) * 0.08).ico(0.075, i % 2 ? LEAF : DLEAF, 0, { wobble: 0.15 }).pop();
    for (const [x, y, z] of [[0.1, 0.2, 0.06], [-0.06, 0.3, 0.07]]) b.push().t(x, y, z).sphere(0.03, 0x9ed24a, 6, 4).pop();
  },
  crop_tomato_2(b) {
    mound(b, 0.18);
    b.push().t(0.0, 0.42, -0.08).cyl(0.016, 0.014, 0.84, 0xc98b52, 5).pop();
    b.push().t(0.0, 0.85, -0.08).sphere(0.022, 0xc98b52, 5, 3).pop();
    stem(b, [[0, 0, 0], [0.02, 0.35, -0.04], [0, 0.7, -0.06]], 0.02);
    for (let i = 0; i < 6; i++) b.push().t(Math.cos(i * 2.4) * 0.12, 0.18 + i * 0.08, Math.sin(i * 2.4) * 0.1 - 0.03).ico(0.1, i % 2 ? LEAF : DLEAF, 0, { wobble: 0.15 }).pop();
    b.push().t(0, 0.4, -0.08).torus(0.03, 0.008, 0xfafafa, 8, 3).pop();
    for (const [x, y, z, r] of [[0.13, 0.28, 0.1, 0.075], [-0.12, 0.38, 0.1, 0.07], [0.04, 0.52, 0.14, 0.07], [0.16, 0.58, 0.0, 0.06], [-0.15, 0.2, -0.02, 0.065]]) {
      b.push().t(x, y, z).s(1, 0.88, 1).sphere(r, 0xf0402e, 7, 4).pop();
      b.push().t(x - r * 0.35, y + r * 0.45, z + r * 0.5).sphere(r * 0.18, 0xff9a8a, 3, 2).pop();
      b.push().t(x, y + r * 0.85, z).s(1, 0.3, 1).ico(r * 0.4, DLEAF, 0).pop();
    }
  },
  // ---------------- strawberry ----------------
  crop_strawberry_0(b) { sprout(b, LEAF, 0.06); },
  crop_strawberry_1(b) {
    mound(b, 0.18);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU;
      stem(b, [[0, 0.01, 0], [Math.cos(a) * 0.06, 0.12, Math.sin(a) * 0.06], [Math.cos(a) * 0.12, 0.15, Math.sin(a) * 0.12]], 0.008);
      b.push().t(Math.cos(a) * 0.15, 0.16, Math.sin(a) * 0.15).ry(-a).s(1, 0.35, 1).sphere(0.07, i % 2 ? LEAF : DLEAF, 6, 3, { flat: true }).pop();
    }
    b.push().t(0.03, 0.2, 0.02).sphere(0.03, 0xfafafa, 6, 3).pop();
  },
  crop_strawberry_2(b) {
    mound(b, 0.22);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      stem(b, [[0, 0.01, 0], [Math.cos(a) * 0.07, 0.15, Math.sin(a) * 0.07], [Math.cos(a) * 0.15, 0.19, Math.sin(a) * 0.15]], 0.008);
      b.push().t(Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15 - 0.04).ry(-a).s(1, 0.35, 1).sphere(0.085, i % 2 ? LEAF : DLEAF, 5, 3, { flat: true }).pop();
    }
    for (const [x, z] of [[-0.05, -0.12]]) {
      const y = 0.27;
      for (let k = 0; k < 5; k++) b.push().t(x + Math.cos(k * 1.257) * 0.028, y, z + Math.sin(k * 1.257) * 0.028).s(1, 0.4, 1).sphere(0.02, 0xfafafa, 3, 2).pop();
      b.push().t(x, y + 0.01, z).sphere(0.015, 0xffc93c, 5, 3).pop();
    }
    for (const [x, z, a] of [[0.13, 0.17, 0.4], [-0.13, 0.17, -0.4], [0.0, 0.25, 0], [0.24, 0.02, 0.9], [-0.24, 0.02, -0.9]]) {
      b.push().t(x, 0.17, z).rz(a * 0.3).push().s(1, -1, 1).cone(0.065, 0.12, 0xff3048, 6).pop();
      b.push().t(0, 0.04, 0).s(1, 0.35, 1).sphere(0.065, 0xff3048, 6, 2, { cut: 0.5 }).pop();
      b.push().t(0, 0.06, 0).s(1, 0.3, 1).ico(0.04, DLEAF, 0).pop();
      b.push().t(-0.02, 0.01, 0.04).sphere(0.01, 0xffe6a0, 3, 2).pop().pop();
    }
  },
  // ---------------- pumpkin ----------------
  crop_pumpkin_0(b) { sprout(b, LLEAF, 0.08); },
  crop_pumpkin_1(b) {
    mound(b, 0.18);
    stem(b, [[0, 0.02, 0], [0.12, 0.05, 0.05], [0.24, 0.03, -0.05]], 0.014);
    for (const [x, z, a] of [[0, 0, 0.5], [0.13, 0.06, 2], [0.24, -0.04, -1], [-0.1, 0.05, 3.5]]) b.push().t(x, 0.1, z).ry(a).s(1, 0.4, 1).sphere(0.1, (x > 0.1) ? LEAF : DLEAF, 6, 3, { flat: true }).pop();
    b.push().t(0.2, 0.06, 0.1).sphere(0.04, 0xffc93c, 6, 3).pop();
    b.push().t(-0.06, 0.05, 0.12).sphere(0.05, 0x9ed24a, 6, 4).pop();
  },
  crop_pumpkin_2(b) {
    mound(b, 0.24);
    stem(b, [[-0.18, 0.04, -0.2], [0, 0.03, -0.2], [0.2, 0.05, -0.12], [0.28, 0.03, 0.08]], 0.015);
    for (const [x, z, a, r] of [[-0.24, -0.18, 0.2, 0.11], [0.2, -0.2, 1.5, 0.12], [0.27, 0.12, 2.5, 0.1], [-0.25, 0.12, 4, 0.09]]) b.push().t(x, 0.08, z).ry(a).s(1, 0.35, 1).sphere(r, x > 0 ? LEAF : DLEAF, 6, 3, { flat: true }).pop();
    const O = 0xff8c1a;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      b.push().t(Math.cos(a) * 0.1, 0.17, Math.sin(a) * 0.1).ry(-a).s(0.75, 0.68, 0.55).sphere(0.24, i % 2 ? O : 0xff9a2e, 8, 5).pop();
    }
    b.push().t(0, 0.36, 0).rz(0.25).cyl(0.035, 0.025, 0.12, 0x6b8a2a, 6).pop();
    b.push().t(0.03, 0.39, 0.03).s(1, 0.35, 1).ico(0.07, LEAF, 0).pop();
  },
};
