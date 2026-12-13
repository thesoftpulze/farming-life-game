// Extra content: orchard, bees, fishing, cash box, big stall, decorations, seasonal, fx, bridge.
// 1 unit = 1 m, base at y=0, centred, front faces +Z.
const P = {
  grass: 0x8fcf5a, leaf: 0x6cbf45, dleaf: 0x4f9e3a, wood: 0xc98b52, dwood: 0x9b6438, cream: 0xfff3d6,
  red: 0xe8604c, teal: 0x3fb8af, sky: 0x7cc7f0, sun: 0xffc93c, orange: 0xff9f43, pink: 0xff8fa3,
  lilac: 0xb49cf0, white: 0xfafafa, stone: 0xb8b2a7, water: 0x4cc3e0, dark: 0x2b2b3a, glass: 0x9fe0f5,
  apple: 0xe8443c, honey: 0xf2b134, soil: 0x9a6a43,
};
const TAU = Math.PI * 2;
function shade(c, k) {
  const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, bl = Math.min(255, (c & 255) * k) | 0;
  return (r << 16) | (g << 8) | bl;
}
function eyes(b, x, y, z, sep = 0.06, r = 0.025) {
  for (const s of [-1, 1]) {
    b.push().t(x + s * sep, y, z).sphere(r, P.dark, 6, 4).pop();
    b.push().t(x + s * sep + r * 0.3, y + r * 0.35, z + r * 0.8).sphere(r * 0.35, P.white, 4, 3).pop();
  }
}
function tray(b, w = 0.4, d = 0.32, h = 0.07, col = P.wood) {
  b.push().t(0, 0.015, 0).box(w, 0.03, d, shade(col, 0.9), 0.01).pop();
  for (const s of [-1, 1]) {
    b.push().t(0, h / 2, s * (d / 2 - 0.015)).box(w, h, 0.03, col, 0.01).pop();
    b.push().t(s * (w / 2 - 0.015), h / 2, 0).box(0.03, h, d, col, 0.01).pop();
  }
}
function apple(b, x, y, z, r = 0.07) {
  b.push().t(x, y, z).s(1, 0.9, 1).sphere(r, P.apple, 8, 6).pop();
  b.push().t(x, y + r * 0.9, z).box(0.012, r * 0.5, 0.012, P.dwood).pop();
  b.push().t(x + r * 0.3, y + r * 0.95, z).rz(-0.6).s(1, 0.3, 0.6).sphere(r * 0.35, P.leaf, 5, 3).pop();
}
function flower(b, x, z, col, h = 0.18) {
  b.push().t(x, h / 2, z).box(0.02, h, 0.02, P.dleaf).pop();
  b.push().t(x, h, z).s(1, 0.5, 1).sphere(0.055, col, 6, 4).pop();
  b.push().t(x, h + 0.02, z).sphere(0.022, P.sun, 4, 3).pop();
}
function fruitTree(b, stage) {
  const k = [0.45, 0.75, 1][stage];
  b.push().t(0, 0, 0).cyl(0.17, 0.13, 0.06, P.soil, 10).pop();
  b.push().t(0, 0.45 * k, 0).cyl(0.07 * k + 0.02, 0.05 * k + 0.015, 0.9 * k, P.dwood, 7).pop();
  const crown = [[0, 1.25, 0, 0.5], [-0.28, 1.1, 0.1, 0.33], [0.28, 1.12, -0.05, 0.35], [0.05, 1.45, -0.1, 0.33]];
  crown.forEach(([x, y, z, r], i) => b.push().t(x * k, y * k, z * k).ico(r * k, i % 2 ? P.leaf : P.dleaf, 1, { squash: 0.9 }).pop());
  if (stage === 1) {
    for (let i = 0; i < 6; i++) { const a = i * 1.1; b.push().t(Math.cos(a) * 0.4, 0.95 + (i % 3) * 0.12, Math.sin(a) * 0.4 + 0.05).sphere(0.035, P.white, 5, 3).pop(); }
  }
  if (stage === 2) {
    const pts = [[0.35, 1.0, 0.35], [-0.38, 0.95, 0.3], [0.05, 1.2, 0.48], [0.48, 1.25, 0.05], [-0.5, 1.2, -0.05], [-0.15, 1.55, 0.3], [0.25, 1.55, 0.25], [0.1, 0.9, -0.42]];
    for (const [x, y, z] of pts) apple(b, x, y, z, 0.075);
  }
}

export const models = {
  // ---------- Orchard ----------
  crop_apple_0(b) { fruitTree(b, 0); },
  crop_apple_1(b) { fruitTree(b, 1); },
  crop_apple_2(b) { fruitTree(b, 2); },
  item_apple(b) {
    tray(b, 0.4, 0.3, 0.09);
    const r = 0.06;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) apple(b, -0.12 + i * 0.12, 0.08, -0.06 + j * 0.12, r);
  },
  item_juice(b) {
    tray(b, 0.4, 0.22, 0.05, P.teal);
    const cols = [P.orange, P.sun, P.orange];
    cols.forEach((c, i) => {
      const x = -0.12 + i * 0.12;
      b.push().t(x, 0.13, 0).lathe([[0, 0], [0.045, 0], [0.045, 0.16], [0.02, 0.2], [0, 0.2]], P.glass, 10).pop();
      b.push().t(x, 0.115, 0).cyl(0.047, 0.047, 0.12, c, 10).pop();
      b.push().t(x, 0.115, 0.044).box(0.05, 0.05, 0.01, P.cream).pop();
      b.push().t(x, 0.34, 0).cyl(0.022, 0.022, 0.03, P.leaf, 8).pop();
    });
  },
  juice_press(b) {
    const W = 3, D = 2.4;
    b.push().t(0, 0.08, 0).box(W + 0.16, 0.16, D + 0.16, P.stone, 0.05).pop();
    b.push().t(0, 0.95, 0).box(W, 1.6, D, P.cream, 0.06).pop();
    b.push().t(0, 0.45, 0).box(W + 0.04, 0.6, D + 0.04, P.orange, 0.05).pop();
    // roof: green
    const h = 0.9, hd = D / 2 + 0.2, a = Math.atan2(h, hd), L = Math.hypot(h, hd);
    for (const s of [0, Math.PI]) b.push().ry(s).t(0, 1.75 + h / 2, hd / 2).rx(a).box(W + 0.3, 0.12, L + 0.1, P.leaf, 0.04).pop();
    b.push().t(0, 1.75, 0).prism(W - 0.05, h, D, shade(P.cream, 0.95)).pop();
    b.push().t(0, 1.75 + h + 0.03, 0).box(W + 0.35, 0.12, 0.2, P.dleaf, 0.04).pop();
    // doors
    b.push().t(0, 0.72, D / 2 + 0.03).box(1.0, 1.3, 0.08, P.white, 0.03).pop();
    for (const s of [-1, 1]) b.push().t(s * 0.23, 0.68, D / 2 + 0.07).box(0.44, 1.2, 0.05, P.dwood, 0.03).pop();
    b.push().t(0, 0.04, D / 2 + 0.25).box(1.2, 0.08, 0.35, P.stone, 0.03).pop();
    // windows
    for (const s of [-1, 1]) {
      b.push().t(s * 1.0, 1.15, D / 2 + 0.02).box(0.6, 0.55, 0.06, P.white, 0.02).pop();
      b.push().t(s * 1.0, 1.15, D / 2 + 0.05).box(0.48, 0.43, 0.03, P.glass).pop();
      b.push().t(s * 1.0, 0.82, D / 2 + 0.1).box(0.6, 0.12, 0.16, P.dwood, 0.03).pop();
      for (let i = 0; i < 3; i++) apple(b, s * 1.0 - 0.18 + i * 0.18, 0.92, D / 2 + 0.1, 0.055);
    }
    // big orange sign on gable
    b.push().t(0, 2.15, D / 2 + 0.12).sphere(0.3, P.orange, 12, 8).pop();
    b.push().t(0, 2.47, D / 2 + 0.12).box(0.04, 0.1, 0.04, P.dwood).pop();
    b.push().t(0.1, 2.5, D / 2 + 0.12).rz(-0.5).s(1, 0.35, 0.6).sphere(0.12, P.leaf, 6, 4).pop();
    // press barrel at side
    b.push().t(W / 2 + 0.35, 0.4, 0.5).cyl(0.3, 0.3, 0.8, P.wood, 12).pop();
    for (const y of [0.15, 0.65]) b.push().t(W / 2 + 0.35, y, 0.5).torus(0.3, 0.025, P.dwood, 12, 4).pop();
    b.push().t(W / 2 + 0.35, 0.95, 0.5).cyl(0.04, 0.04, 0.4, P.dwood, 6).pop();
    b.push().t(W / 2 + 0.35, 1.15, 0.5).rz(Math.PI / 2).cyl(0.035, 0.035, 0.6, P.dwood, 6).pop();
    b.push().t(W / 2 + 0.35, 0.82, 0.5).cyl(0.27, 0.27, 0.05, P.orange, 12).pop();
  },

  // ---------- Bees ----------
  beehive(b) {
    b.push().t(0, 0.05, 0).box(3, 0.1, 2, P.grass, 0.04).pop();
    b.push().t(0, 0.15, -0.1).box(2.6, 0.1, 0.9, P.dwood, 0.03).pop();
    [-0.85, 0, 0.85].forEach((x, i) => {
      b.push().t(x, 0.2, -0.1);
      const cols = [P.sun, P.cream, P.wood];
      for (let k = 0; k < 2; k++) b.push().t(0, 0.2 + k * 0.32, 0).box(0.6, 0.3, 0.6, k ? cols[i] : shade(cols[i], 0.92), 0.04).pop();
      b.push().t(0, 0.72, 0).box(0.72, 0.08, 0.72, P.red, 0.03).pop();
      b.push().t(0, 0.8, 0).prism(0.7, 0.18, 0.7, P.red).pop();
      b.push().t(0, 0.1, 0.31).box(0.25, 0.05, 0.04, P.dark).pop();
      b.push().t(0, 0.06, 0.36).box(0.3, 0.03, 0.12, P.dwood).pop();
      b.pop();
    });
    const fc = [P.pink, P.lilac, P.white, P.sun, P.orange];
    let n = 0;
    for (let i = 0; i < 9; i++) { flower(b, -1.3 + i * 0.32, 0.65 + (i % 2) * 0.15, fc[n++ % 5], 0.22); }
    for (const x of [-1.35, 1.35]) for (let j = 0; j < 3; j++) flower(b, x, -0.7 + j * 0.4, fc[n++ % 5], 0.2);
  },
  item_honey(b) {
    tray(b, 0.4, 0.22, 0.05);
    for (const x of [-0.1, 0.1]) {
      b.push().t(x, 0.03, 0).lathe([[0, 0], [0.07, 0], [0.085, 0.06], [0.08, 0.13], [0.06, 0.15], [0, 0.15]], P.honey, 12).pop();
      b.push().t(x, 0.2, 0).cyl(0.065, 0.065, 0.04, P.red, 12).pop();
      b.push().t(x, 0.1, 0.08).box(0.08, 0.06, 0.01, P.cream).pop();
    }
  },
  bee(b) {
    b.push().t(0, 0.07, 0).rx(Math.PI / 2).capsule(0.04, 0.05, P.sun, 8).pop();
    for (const z of [-0.015, -0.045]) b.push().t(0, 0.07, z).rx(Math.PI / 2).cyl(0.042, 0.042, 0.015, P.dark, 8).pop();
    b.push().t(0, 0.07, -0.09).cone(0.015, 0.03, P.dark, 5).pop();
    eyes(b, 0, 0.085, 0.075, 0.018, 0.009);
    for (const s of [-1, 1]) {
      b.push().t(s * 0.045, 0.12, -0.01).rz(s * 0.4).s(1, 0.15, 0.6).sphere(0.04, 0xeaf6ff, 6, 4).pop();
      b.push().t(s * 0.015, 0.11, 0.07).rz(s * 0.4).box(0.005, 0.04, 0.005, P.dark).pop();
    }
  },

  // ---------- Fish ----------
  fish_dock(b) {
    const L = 3, W = 1.2;
    for (let i = 0; i < 8; i++) b.push().t(0, 0.45, -L / 2 + 0.19 + i * 0.37).box(W, 0.08, 0.33, i % 2 ? P.wood : shade(P.wood, 0.92), 0.02).pop();
    for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) {
      b.push().t(x, 0.37, 0).box(0.08, 0.08, L, P.dwood).pop();
      for (const z of [-1.3, 0, 1.3]) b.push().t(x, 0.3, z).cyl(0.07, 0.07, 0.7, P.dwood, 8).pop();
    }
    for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) b.push().t(x, 0.62, L / 2 - 0.1).cyl(0.08, 0.08, 0.4, P.dwood, 8).pop();
    // rod stand
    b.push().t(0.35, 0.59, 0.9).box(0.2, 0.2, 0.2, P.dwood, 0.03).pop();
    b.push().t(0.35, 0.65, 0.9).rx(-0.7).t(0, 0.8, 0).cyl(0.02, 0.012, 1.6, P.dark, 6).pop();
    b.push().t(0.35, 0.8, 0.98).rz(Math.PI / 2).cyl(0.05, 0.05, 0.05, P.red, 8).pop();
    b.push().t(0.35, 1.0, 2.2).box(0.006, 0.9, 0.006, P.white).pop();
    b.push().t(0.35, 0.55, 2.2).sphere(0.05, P.red, 8, 6).pop();
    // bucket
    b.push().t(-0.3, 0.49, 0.4).lathe([[0, 0], [0.13, 0], [0.16, 0.24], [0, 0.24]], P.sky, 10).pop();
    b.push().t(-0.3, 0.74, 0.4).torus(0.16, 0.012, shade(P.sky, 0.8), 10, 4).pop();
    b.push().t(-0.3, 0.73, 0.4).cyl(0.15, 0.15, 0.01, P.water, 10).pop();
    b.push().t(-0.33, 0.79, 0.42).rz(0.4).s(1, 0.5, 0.45).sphere(0.07, 0x6c9cd8, 8, 5).pop();
  },
  item_fish(b) {
    tray(b, 0.42, 0.3, 0.05, P.teal);
    [[0, -0.06, 0x5b8fd8], [0.12, 0.07, 0xb8c8d8]].forEach(([y, z, c], i) => {
      b.push().t(0, 0.07 + i * 0.03, z).ry(i ? 0.3 : -0.2);
      b.push().s(1, 0.45, 0.6).sphere(0.12, c, 10, 6).pop();
      b.push().t(-0.13, 0, 0).rz(Math.PI / 2).s(1, 1, 0.3).cone(0.06, 0.08, c, 4).pop();
      b.push().t(0.11, 0.015, 0.035).sphere(0.012, P.dark, 4, 3).pop();
      b.push().t(0.02, 0.06, 0).s(1, 0.5, 0.2).sphere(0.04, shade(c, 0.8), 5, 3).pop();
      b.pop();
    });
  },

  // ---------- Cash box ----------
  cash_box(b) {
    b.push().t(0, 0.2, 0).box(0.8, 0.4, 0.6, P.wood, 0.05).pop();
    b.push().t(0, 0.42, 0).box(0.88, 0.06, 0.68, P.dwood, 0.03).pop();
    const pk = P.pink;
    b.push().t(0, 0.72, 0).s(1.15, 1, 1).sphere(0.3, pk, 14, 10).pop();
    for (const x of [-0.18, 0.18]) for (const z of [-0.15, 0.15]) b.push().t(x, 0.5, z).cyl(0.06, 0.06, 0.12, shade(pk, 0.9), 8).pop();
    b.push().t(0, 0.74, 0.29).rx(Math.PI / 2).cyl(0.1, 0.1, 0.08, shade(pk, 1.05), 12).pop();
    for (const s of [-1, 1]) b.push().t(s * 0.035, 0.74, 0.335).sphere(0.02, shade(pk, 0.6), 5, 3).pop();
    eyes(b, 0, 0.86, 0.25, 0.11, 0.035);
    for (const s of [-1, 1]) {
      b.push().t(s * 0.18, 0.72, 0.22).s(1, 0.6, 0.4).sphere(0.05, 0xff6f8a, 6, 4).pop();
      b.push().t(s * 0.16, 1.0, 0.05).rz(s * -0.5).cone(0.08, 0.12, shade(pk, 0.95), 6).pop();
    }
    b.push().t(0, 1.02, -0.02).box(0.18, 0.03, 0.04, P.dark).pop();
    b.push().t(0, 1.13, -0.02).rx(Math.PI / 2).cyl(0.08, 0.08, 0.03, P.sun, 12).pop();
    b.push().t(-0.36, 0.72, -0.05).torus(0.05, 0.015, pk, 8, 4).pop();
    b.push().t(0, 0.22, 0.31).box(0.4, 0.18, 0.02, P.sun, 0.02).pop();
  },
  stall_big(b) {
    const W = 3.0;
    b.push().t(0, 0.45, 0.4).box(W, 0.9, 0.8, P.wood, 0.05).pop();
    for (let i = 0; i < 7; i++) b.push().t(-W / 2 + 0.22 + i * 0.426, 0.45, 0.81).box(0.36, 0.74, 0.03, i % 2 ? P.wood : shade(P.wood, 0.9), 0.02).pop();
    b.push().t(0, 0.925, 0.4).box(W + 0.08, 0.05, 0.86, P.cream, 0.02).pop();
    // back shelves (two tiers)
    b.push().t(0, 0.35, -0.55).box(W - 0.2, 0.7, 0.4, P.dwood, 0.04).pop();
    b.push().t(0, 1.25, -0.62).box(W - 0.3, 0.06, 0.3, P.wood, 0.02).pop();
    for (const x of [-1.2, 0, 1.2]) b.push().t(x, 1.0, -0.62).box(0.06, 0.5, 0.25, P.dwood).pop();
    for (const [x, c] of [[-0.9, P.orange], [-0.3, P.apple], [0.3, P.sun], [0.9, P.leaf]]) b.push().t(x, 1.36, -0.62).box(0.3, 0.16, 0.22, c, 0.04).pop();
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) for (const z of [0.72, -0.72]) b.push().t(x, 1.2, z).box(0.1, 2.4, 0.1, P.dwood, 0.03).pop();
    const n = 10, sw = (W + 0.3) / n;
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? P.cream : P.orange, x = -(W + 0.3) / 2 + sw * (i + 0.5);
      b.push().t(x, 2.3, -0.4).rx(-0.22).box(sw, 0.06, 1.15, c, 0.02).pop();
      b.push().t(x, 2.33, 0.16).box(sw * 0.96, 0.2, 0.05, c, 0.02).pop();
      b.push().t(x, 2.23, 0.16).rz(Math.PI / 4).box(sw * 0.5, sw * 0.5, 0.05, c).pop();
    }
    b.push().t(0, 2.85, -0.75).box(1.6, 0.43, 0.06, P.dwood, 0.03).pop();
    b.push().t(0, 2.85, -0.72).box(1.52, 0.35, 0.03, P.cream, 0.01).pop();
  },

  // ---------- Decorations ----------
  deco_fountain(b) {
    b.push().t(0, 0.2, 0).cyl(0.95, 0.95, 0.4, P.stone, 16).pop();
    b.push().t(0, 0.4, 0).torus(0.9, 0.08, shade(P.stone, 1.08), 16, 5).pop();
    b.push().t(0, 0.36, 0).cyl(0.85, 0.85, 0.04, P.water, 16).pop();
    b.push().t(0, 0.75, 0).cyl(0.12, 0.16, 0.8, P.stone, 10).pop();
    b.push().t(0, 1.15, 0).lathe([[0, 0], [0.45, 0.05], [0.5, 0.15], [0, 0.12]], shade(P.stone, 1.05), 14).pop();
    b.push().t(0, 1.26, 0).cyl(0.42, 0.42, 0.03, P.water, 14).pop();
    b.push().t(0, 1.45, 0).sphere(0.12, 0xbfeaf7, 8, 6).pop();
    b.push().t(0, 1.6, 0).sphere(0.08, 0xdff6fd, 8, 6).pop();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.push().t(Math.cos(a) * 0.5, 0.42, Math.sin(a) * 0.5).sphere(0.05, 0xdff6fd, 5, 3).pop(); }
  },
  deco_flowerbed(b) {
    b.push().t(0, 0.12, 0).box(1.6, 0.24, 1.0, P.dwood, 0.05).pop();
    b.push().t(0, 0.24, 0).box(1.45, 0.04, 0.85, P.soil, 0.02).pop();
    const fc = [P.pink, P.sun, P.lilac, P.white, P.orange, P.red];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const x = -0.56 + i * 0.28, z = -0.26 + j * 0.26;
      b.push().t(x, 0.3, z).ico(0.09, P.leaf, 0).pop();
      b.push().t(x, 0.24, z); flower(b, 0, 0, fc[(i + j * 2) % 6], 0.2); b.pop();
    }
  },
  deco_windmill_small(b) {
    b.push().t(0, 0.06, 0).cyl(0.5, 0.5, 0.12, P.stone, 10).pop();
    b.push().t(0, 0.8, 0).cyl(0.42, 0.28, 1.4, P.cream, 10).pop();
    b.push().t(0, 1.5, 0).cone(0.4, 0.5, P.red, 10).pop();
    b.push().t(0, 0.4, 0.38).box(0.3, 0.5, 0.06, P.dwood, 0.03).pop();
    b.push().t(0, 1.0, 0.34).box(0.18, 0.18, 0.04, P.glass).pop();
    b.push().t(0, 1.35, 0.36).rx(Math.PI / 2).cyl(0.07, 0.07, 0.15, P.dwood, 8).pop();
    for (let i = 0; i < 4; i++) {
      b.push().t(0, 1.35, 0.45).rz(i * Math.PI / 2 + 0.3);
      b.push().t(0, 0.42, 0).box(0.05, 0.8, 0.03, P.dwood).pop();
      b.push().t(0.09, 0.5, 0).box(0.16, 0.58, 0.02, i % 2 ? P.white : P.sky, 0.01).pop();
      b.pop();
    }
  },
  deco_bunny_statue(b) { // id kept for old saves; now the village farmer statue
    const st = P.stone, st2 = shade(P.stone, 1.08), st3 = shade(P.stone, 1.15);
    b.push().t(0, 0.25, 0).box(0.8, 0.5, 0.8, shade(st, 0.9), 0.06).pop();
    b.push().t(0, 0.53, 0).box(0.9, 0.06, 0.9, st, 0.03).pop();
    b.push().t(0, 0.75, 0).cyl(0.22, 0.25, 0.3, st2, 12).pop();                 // lungi
    b.push().t(0, 1.05, 0).s(1, 1.1, 0.85).sphere(0.22, st2, 12, 8).pop();       // body
    b.push().t(0, 1.42, 0).sphere(0.17, st3, 12, 8).pop();                       // head
    b.push().t(0, 1.52, 0).cone(0.34, 0.24, st2, 14).pop();                      // wide hat
    for (const s of [-1, 1]) b.push().t(s * 0.06, 1.43, 0.16).sphere(0.022, shade(st, 0.55), 6, 4).pop();
    b.push().t(0, 1.25, 0.02).torus(0.13, 0.03, st3, 14, 5).pop();               // gamchha
    b.push().t(0.24, 1.0, 0.08).rz(-0.3).capsule(0.05, 0.22, st2, 8).pop();      // arm
    b.push().t(0.32, 1.15, 0.12).rz(-0.2).cyl(0.06, 0.1, 0.45, st3, 8).pop();    // rice sheaf
    for (let i = 0; i < 5; i++) b.push().t(0.36 + (i - 2) * 0.04, 1.42, 0.12).rz((i - 2) * 0.2).cone(0.03, 0.14, st3, 5).pop();
  },
  deco_arch(b) {
    const R = 0.85;
    for (const s of [-1, 1]) {
      b.push().t(s * R, 0.75, 0).box(0.12, 1.5, 0.12, P.white, 0.03).pop();
      b.push().t(s * R, 0.1, 0).box(0.35, 0.2, 0.35, P.dwood, 0.04).pop();
    }
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pts.push([-Math.cos(a) * R, 1.5 + Math.sin(a) * 0.6, 0]); }
    b.tube(pts, 0.06, P.white, 6);
    const fc = [P.pink, P.white, P.lilac, P.sun];
    for (let i = 0; i < 16; i++) {
      const p = i < 11 ? pts[i] : [(i % 2 ? -1 : 1) * R, 0.5 + (i - 11) * 0.22, 0];
      b.push().t(p[0], p[1], 0.04).ico(0.12, i % 2 ? P.leaf : P.dleaf, 0).pop();
      b.push().t(p[0] + 0.04, p[1] + 0.05, 0.13).sphere(0.06, fc[i % 4], 6, 4).pop();
    }
  },
  deco_pond_duck(b) {
    b.push().t(0, 0.05, 0).s(1.3, 1, 1).cyl(0.75, 0.75, 0.1, P.stone, 14).pop();
    b.push().t(0, 0.1, 0).s(1.3, 1, 1).cyl(0.65, 0.65, 0.02, P.water, 14).pop();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.push().t(Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.73).ico(0.12, shade(P.stone, 0.9 + (i % 3) * 0.08), 0).pop(); }
    // lily pad
    b.push().t(-0.4, 0.12, 0.2).cyl(0.14, 0.14, 0.015, P.leaf, 10).pop();
    b.push().t(-0.4, 0.15, 0.2).sphere(0.04, P.pink, 6, 4).pop();
    // duck
    b.push().t(0.15, 0.1, -0.05).ry(0.4);
    b.push().t(0, 0.1, 0).s(1, 0.75, 1.3).sphere(0.14, P.white, 10, 6).pop();
    b.push().t(0, 0.27, 0.12).sphere(0.09, P.white, 10, 6).pop();
    b.push().t(0, 0.26, 0.22).s(1, 0.4, 1).sphere(0.045, P.orange, 6, 4).pop();
    eyes(b, 0, 0.3, 0.19, 0.045, 0.014);
    b.push().t(0, 0.17, -0.18).rx(-0.6).cone(0.05, 0.08, P.white, 6).pop();
    b.pop();
  },
  deco_tree_lights(b) {
    b.push().t(0, 0.5, 0).cyl(0.12, 0.09, 1.0, P.dwood, 8).pop();
    b.push().t(0, 1.4, 0).ico(0.65, P.dleaf, 1, { squash: 0.95 }).pop();
    b.push().t(0.2, 1.75, 0.15).ico(0.4, P.leaf, 1).pop();
    const lc = [P.sun, P.pink, P.sky, P.orange, P.white];
    for (let i = 0; i < 22; i++) {
      const t = i / 22, a = t * TAU * 2.2, y = 0.95 + t * 1.0, r = 0.68 - Math.abs(y - 1.4) * 0.4;
      b.push().t(Math.cos(a) * r, y, Math.sin(a) * r).sphere(0.05, lc[i % 5], 6, 4).pop();
    }
    b.push().t(0, 2.1, 0).ry(0).extrude(star(0.16, 0.07, 5), 0.06, P.sun).pop();
  },
  deco_swing(b) {
    for (const s of [-1, 1]) {
      for (const z of [-0.32, 0.32]) b.push().t(s * 0.75, 0.95, z).rx(z > 0 ? -0.33 : 0.33).box(0.1, 2.0, 0.1, P.dwood, 0.03).pop();
      b.push().t(s * 0.3, 1.25, 0).box(0.02, 1.4, 0.02, P.cream).pop();
    }
    b.push().t(0, 1.95, 0).rz(Math.PI / 2).cyl(0.06, 0.06, 1.7, P.wood, 8).pop();
    b.push().t(0, 0.53, 0).box(0.75, 0.06, 0.32, P.red, 0.03).pop();
    for (const s of [-1, 1]) b.push().t(s * 0.75, 0.04, 0).box(0.22, 0.08, 1.45, P.dwood, 0.03).pop();
    flower(b, 0.6, 0.45, P.pink); flower(b, -0.55, 0.5, P.sun);
  },

  // ---------- Seasonal ----------
  snow_pile(b) {
    b.push().t(0, 0, 0).s(1.3, 0.45, 1).sphere(0.5, P.white, 12, 6, { cut: 0.5 }).pop();
    b.push().t(0.35, 0, 0.2).s(1, 0.5, 1).sphere(0.3, 0xf0f6ff, 10, 5, { cut: 0.5 }).pop();
    b.push().t(-0.4, 0, -0.15).s(1, 0.5, 1).sphere(0.28, 0xf6faff, 10, 5, { cut: 0.5 }).pop();
  },
  pumpkin_lantern(b) {
    const c = P.orange;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.push().t(Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12).s(0.7, 0.85, 0.7).sphere(0.22, shade(c, i % 2 ? 1 : 0.93), 10, 6).pop(); }
    b.push().t(0, 0.47, 0).rz(0.2).cyl(0.04, 0.03, 0.14, P.dleaf, 6).pop();
    b.push().t(0.1, 0.42, 0).rz(-0.4).s(1, 0.3, 0.7).sphere(0.08, P.leaf, 6, 4).pop();
    const glow = 0xffe27a;
    for (const s of [-1, 1]) b.push().t(s * 0.1, 0.28, 0.315).rx(Math.PI / 2).cyl(0.045, 0.045, 0.02, glow, 3).pop();
    // happy smile: arc of small boxes
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.15 + 0.7 * i / 6); b.push().t(-Math.cos(a) * 0.12, 0.2 - Math.sin(a) * 0.06, 0.32).box(0.04, 0.035, 0.02, glow).pop(); }
    for (const s of [-1, 1]) b.push().t(s * 0.19, 0.2, 0.28).s(1, 0.6, 0.4).sphere(0.04, P.pink, 6, 4).pop();
  },
  xmas_tree(b) {
    b.push().t(0, 0.15, 0).cyl(0.25, 0.3, 0.3, P.red, 8).pop();
    b.push().t(0, 0.4, 0).cyl(0.08, 0.08, 0.3, P.dwood, 6).pop();
    [[0.55, 0.5, 0.75], [0.45, 0.95, 0.62], [0.32, 1.35, 0.5]].forEach(([r, y, h], i) => {
      b.push().t(0, y + h / 2, 0).cone(r * 1.25, h, i % 2 ? P.dleaf : 0x3f8a3a, 9).pop();
    });
    const oc = [P.red, P.sun, P.sky, P.pink, P.white];
    let k = 0;
    for (const [y, r] of [[0.6, 0.56], [1.02, 0.45], [1.42, 0.3]]) {
      const n = Math.round(r * 14);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + y; b.push().t(Math.cos(a) * r, y, Math.sin(a) * r).sphere(0.05, oc[k++ % 5], 6, 4).pop(); }
    }
    b.push().t(0, 1.95, 0).extrude(star(0.16, 0.07, 5), 0.06, P.sun).pop();
    b.push().t(0.45, 0.12, 0.35).box(0.22, 0.22, 0.22, P.sky, 0.03).pop();
    b.push().t(0.45, 0.12, 0.35).box(0.24, 0.23, 0.05, P.white).pop();
    b.push().t(-0.4, 0.1, 0.4).box(0.2, 0.18, 0.2, P.pink, 0.03).pop();
    b.push().t(-0.4, 0.1, 0.4).box(0.05, 0.19, 0.22, P.sun).pop();
  },
  lantern_eid(b) {
    b.push().t(0, 0.06, 0).cyl(0.2, 0.22, 0.12, P.stone, 10).pop();
    b.push().t(0, 0.8, 0).cyl(0.04, 0.04, 1.5, P.dwood, 8).pop();
    b.push().t(0.2, 1.5, 0).box(0.45, 0.05, 0.05, P.dwood).pop();
    b.push().t(0.38, 1.4, 0).box(0.01, 0.15, 0.01, P.dark).pop();
    // lantern body
    b.push().t(0.38, 1.05, 0);
    b.push().t(0, 0.2, 0).cone(0.1, 0.12, P.sun, 6).pop();
    b.push().t(0, 0.05, 0).cyl(0.1, 0.1, 0.22, 0xffe9a8, 6).pop();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.push().t(Math.cos(a) * 0.1, 0.05, Math.sin(a) * 0.1).box(0.015, 0.24, 0.015, P.sun).pop(); }
    b.push().t(0, -0.08, 0).cyl(0.07, 0.11, 0.04, P.sun, 6).pop();
    b.pop();
    // crescent on top of post
    const arc = [];
    for (let i = 0; i <= 10; i++) { const a = -Math.PI * 0.75 + i / 10 * Math.PI * 1.5; arc.push([-Math.cos(a) * 0.15, 1.75 + Math.sin(a) * 0.15, 0]); }
    b.tube(arc, arc.map((_, i) => 0.015 + 0.03 * Math.sin(Math.PI * i / 10)), P.sun, 6);
    b.push().t(0.06, 1.78, 0).extrude(star(0.05, 0.02, 5), 0.02, P.sun).pop();
  },

  // ---------- FX ----------
  puff(b) {
    b.push().t(0, 0.12, 0).ico(0.11, P.white, 1, { flat: false }).pop();
    b.push().t(0.09, 0.09, 0.02).ico(0.08, P.white, 1, { flat: false }).pop();
    b.push().t(-0.09, 0.09, -0.01).ico(0.08, P.white, 1, { flat: false }).pop();
  },
  sparkle(b) {
    b.push().t(0, 0.125, 0).extrude(star(0.125, 0.035, 4), 0.03, P.sun).pop();
  },
  raindrop(b) {
    b.lathe([[0, 0], [0.018, 0.01], [0.025, 0.03], [0.02, 0.06], [0.01, 0.1], [0, 0.15]], 0x9fd8f5, 8);
  },
  bridge(b) {
    const L = 6, W = 2.5;
    const arch = z => 0.35 + 0.35 * Math.cos(z / L * Math.PI);
    const n = 15;
    for (let i = 0; i < n; i++) {
      const z = -L / 2 + (i + 0.5) * L / n, y = arch(z), sl = -Math.sin(z / L * Math.PI) * 0.35 * Math.PI / L;
      b.push().t(0, y, z).rx(-Math.atan(sl)).box(W, 0.1, L / n - 0.03, i % 2 ? P.wood : shade(P.wood, 0.92), 0.02).pop();
    }
    for (const s of [-1, 1]) {
      const beam = [], rail = [];
      for (let i = 0; i <= 10; i++) { const z = -L / 2 + i * L / 10; beam.push([s * (W / 2 - 0.1), arch(z) - 0.1, z]); rail.push([s * (W / 2 - 0.05), arch(z) + 0.75, z]); }
      b.tube(beam, 0.08, P.dwood, 6);
      b.tube(rail, 0.05, P.dwood, 6);
      for (let i = 0; i <= 6; i++) {
        const z = -L / 2 + 0.15 + i * (L - 0.3) / 6;
        b.push().t(s * (W / 2 - 0.05), arch(z) + 0.4, z).box(0.1, 0.8, 0.1, P.dwood, 0.03).pop();
      }
      for (const z of [-L / 2 + 0.15, L / 2 - 0.15]) b.push().t(s * (W / 2 - 0.05), 0.2, z).cyl(0.1, 0.1, 0.4, P.dwood, 8).pop();
    }
  },
};

function star(R, r, n) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R; pts.push([Math.cos(a) * k, Math.sin(a) * k]); }
  return pts;
}
