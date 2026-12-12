// Nature + props for the farm valley. Soft toy style.
const LEAF = 0x6cbf45, DLEAF = 0x4f9e3a, LLEAF = 0x8fcf5a, GRASS = 0x7cc04b;
const TRUNK = 0x9b6438, WOOD = 0xc98b52, DWOOD = 0x9b6438, STONE = 0xb8b2a7;
const CREAM = 0xfff3d6, RED = 0xe8604c, PINK = 0xff8fa3, LILAC = 0xb49cf0, SUN = 0xffc93c, WHITE = 0xfafafa;

const blob = (b, x, y, z, r, col, w = 0.12, sq = 1) => b.push().t(x, y, z).s(1, sq, 1).ico(r, col, 1, { wobble: w }).pop();

function trunk(b, h, r = 0.18) {
  b.push().t(0, h / 2, 0).cyl(r * 1.25, r * 0.8, h, TRUNK, 9).pop();
  // root flare
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    b.push().t(Math.cos(a) * r, 0.08, Math.sin(a) * r).ry(-a).rz(-0.9).cyl(0.07, 0.04, 0.3, TRUNK, 6).pop();
  }
}

function flowerHead(b, x, y, z, col, center = SUN, r = 0.06) {
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    b.push().t(x + Math.cos(a) * r, y, z + Math.sin(a) * r).s(1, 0.45, 1).ico(r * 0.85, col, 0).pop();
  }
  b.push().t(x, y + 0.02, z).s(1, 0.6, 1).ico(r * 0.6, center, 0).pop();
}

function flowers(b, col, col2) {
  // tiny, cheap: 3 stems with 1 leaf each
  const spots = [[0, 0, 0.28], [0.12, 0.08, 0.2], [-0.11, 0.06, 0.22]];
  spots.forEach(([x, z, h], i) => {
    b.push().t(x, h / 2, z).cyl(0.015, 0.015, h, DLEAF, 3, { caps: false }).pop();
    const c = i === 1 && col2 ? col2 : col;
    b.push().t(x, h, z).s(1, 0.5, 1).ico(0.06, c, 0).pop();
    b.push().t(x, h + 0.025, z).s(1, 0.5, 1).ico(0.028, SUN, 0).pop();
  });
  b.push().t(0, 0.04, 0.03).s(1.6, 0.5, 1.2).ico(0.08, LEAF, 0).pop();
}

function post(b, x, h = 0.8) {
  b.push().t(x, h / 2, 0).box(0.16, h, 0.16, DWOOD, 0.03).pop();
  b.push().t(x, h, 0).s(1, 0.5, 1).cone(0.12, 0.16, DWOOD, 4).pop();
}

export const models = {
  tree_round(b) {
    trunk(b, 1.5);
    blob(b, 0, 2.3, 0, 1.1, LEAF);
    blob(b, -0.7, 1.85, 0.25, 0.7, DLEAF);
    blob(b, 0.7, 1.95, 0.2, 0.75, DLEAF);
    blob(b, 0.15, 2.95, 0.2, 0.65, LLEAF);
    blob(b, 0, 1.8, -0.6, 0.7, DLEAF);
  },
  tree_round2(b) {
    b.push().rz(0.06).t(0, 0, 0);
    trunk(b, 1.2, 0.15);
    b.pop();
    blob(b, 0.05, 1.7, 0, 0.8, DLEAF, 0.15, 0.9);
    blob(b, 0.1, 2.55, 0.05, 0.85, LEAF, 0.15);
    blob(b, -0.45, 2.15, 0.35, 0.5, LLEAF);
    blob(b, 0.5, 2.25, 0.3, 0.5, LEAF);
    blob(b, 0.15, 3.25, 0.1, 0.5, LLEAF);
  },
  tree_pine(b) {
    b.push().t(0, 0.4, 0).cyl(0.18, 0.13, 0.8, TRUNK, 8).pop();
    const tiers = [[0.6, 1.25, 1.2, DLEAF], [1.4, 1.0, 1.0, 0x5aad40], [2.1, 0.75, 0.9, LEAF], [2.7, 0.45, 0.7, LLEAF]];
    tiers.forEach(([y, r, h, c], i) => b.push().t(0, y + h / 2, 0).ry(i * 0.5).cyl(r, r * 0.12, h, c, 7, { flat: true }).pop());
    b.push().t(0, 3.4, 0).s(1, 1.3, 1).ico(0.12, LLEAF, 0).pop();
  },
  tree_apple(b) {
    trunk(b, 1.3, 0.17);
    blob(b, 0, 2.15, 0, 1.0, LEAF);
    blob(b, -0.65, 1.8, 0.2, 0.6, DLEAF);
    blob(b, 0.65, 1.85, 0.15, 0.62, DLEAF);
    blob(b, 0.1, 2.75, 0.1, 0.6, LLEAF);
    const apples = [[0.4, 2.3, 0.85], [-0.45, 2.0, 0.8], [0.0, 1.75, 0.95], [0.85, 2.05, 0.45], [-0.85, 2.15, 0.3], [0.25, 2.85, 0.55], [-0.3, 2.6, 0.75]];
    for (const [x, y, z] of apples) {
      b.push().t(x, y, z).sphere(0.13, RED, 8, 6).pop();
      b.push().t(x, y + 0.13, z).cyl(0.015, 0.015, 0.07, TRUNK, 4).pop();
    }
  },
  bush(b) {
    blob(b, 0, 0.42, 0, 0.5, LEAF, 0.12, 0.85);
    blob(b, -0.42, 0.3, 0.1, 0.36, DLEAF);
    blob(b, 0.42, 0.32, 0.05, 0.38, DLEAF);
    blob(b, 0.1, 0.62, 0.15, 0.3, LLEAF);
  },
  bush_flower(b) {
    models.bush(b);
    const f = [[0.2, 0.8, 0.3], [-0.3, 0.6, 0.35], [0.45, 0.55, 0.3], [-0.05, 0.55, 0.47], [-0.55, 0.4, 0.2], [0.05, 0.88, -0.1]];
    f.forEach(([x, y, z], i) => flowerHead(b, x, y, z, i % 2 ? PINK : WHITE, SUN, 0.055));
  },
  flowers_a(b) { flowers(b, PINK); },
  flowers_b(b) { flowers(b, SUN, 0xff9f43); },
  flowers_c(b) { flowers(b, LILAC, WHITE); },
  grass_tuft(b) {
    const bl = [[0, 0, 0.3, 0], [0.07, 0.03, 0.22, 0.4], [-0.07, 0.02, 0.24, -0.4], [0.02, -0.06, 0.2, 0.2], [-0.03, 0.06, 0.18, -0.2]];
    bl.forEach(([x, z, h, a], i) => b.push().t(x, 0, z).rz(-a).ry(i * 1.3).t(0, h / 2, 0).cyl(0.04, 0, h, i % 2 ? GRASS : LEAF, 3, { flat: true, bottom: false }).pop());
  },
  rock(b) {
    b.push().t(0, 0.18, 0).s(1.2, 0.7, 1).ico(0.32, STONE, 1, { wobble: 0.18 }).pop();
    b.push().t(0.3, 0.1, 0.12).s(1, 0.7, 1).ico(0.15, 0xa8a297, 0, { wobble: 0.1 }).pop();
  },
  rock_big(b) {
    b.push().t(0, 0.55, 0).s(1.2, 0.8, 1).ico(0.8, STONE, 1, { wobble: 0.15 }).pop();
    b.push().t(0.75, 0.3, 0.3).ico(0.4, 0xa8a297, 1, { wobble: 0.18 }).pop();
    b.push().t(-0.7, 0.22, 0.35).ico(0.28, 0xc6c0b4, 0, { wobble: 0.1 }).pop();
    b.push().t(-0.1, 1.05, 0.1).s(1.3, 0.35, 1.2).ico(0.35, LEAF, 1, { wobble: 0.15 }).pop(); // moss
  },
  mushroom(b) {
    b.push().t(0, 0.12, 0).cyl(0.07, 0.06, 0.24, CREAM, 8).pop();
    b.push().t(0, 0.22, 0).sphere(0.17, RED, 10, 6, { cut: 0.5 }).pop();
    b.push().t(0, 0.22, 0).disc(0.17, CREAM, 10).pop();
    [[0.08, 0.35, 0.05], [-0.07, 0.33, 0.09], [0.0, 0.38, -0.07], [0.12, 0.29, -0.06]].forEach(([x, y, z]) => b.push().t(x, y, z).sphere(0.03, WHITE, 6, 4).pop());
    b.push().t(0.17, 0.06, 0.08).cyl(0.03, 0.03, 0.12, CREAM, 6).pop();
    b.push().t(0.17, 0.12, 0.08).sphere(0.07, RED, 8, 5, { cut: 0.5 }).pop();
  },
  log(b) {
    b.push().t(0, 0.25, 0).rz(Math.PI / 2).cyl(0.25, 0.25, 1.4, TRUNK, 10, { top: false, bottom: false }).pop();
    for (const s of [-1, 1]) {
      b.push().t(s * 0.7, 0.25, 0).rz(-s * Math.PI / 2).disc(0.25, 0xe3b17a, 10).pop();
      b.push().t(s * 0.705, 0.25, 0).rz(-s * Math.PI / 2).disc(0.13, WOOD, 8).pop();
    }
    b.push().t(0.2, 0.5, 0.05).s(1.6, 0.4, 1).ico(0.12, LEAF, 0).pop();
  },
  stump(b) {
    b.push().t(0, 0.22, 0).cyl(0.4, 0.34, 0.44, TRUNK, 10).pop();
    b.push().t(0, 0.441, 0).disc(0.32, 0xe3b17a, 10).pop();
    b.push().t(0, 0.443, 0).disc(0.18, WOOD, 10).pop();
    b.push().t(0, 0.445, 0).disc(0.06, 0xe3b17a, 8).pop();
    for (let i = 0; i < 4; i++) {
      const a = i * 1.6 + 0.3;
      b.push().t(Math.cos(a) * 0.36, 0.07, Math.sin(a) * 0.36).ry(-a).rz(-1.0).cyl(0.09, 0.05, 0.3, TRUNK, 6).pop();
    }
  },
  hay_bale(b) {
    const H = 0xf2c864, HD = 0xd9a93f;
    b.push().t(0, 0.35, 0).box(1.0, 0.7, 0.7, H, 0.1).pop();
    for (const x of [-0.25, 0.25]) b.push().t(x, 0.35, 0).box(0.06, 0.72, 0.72, HD, 0.02).pop();
    b.push().t(-0.1, 0.72, 0.1).rz(0.3).box(0.25, 0.03, 0.04, H).pop();
  },
  crate(b) {
    b.push().t(0, 0.35, 0).box(0.7, 0.7, 0.7, WOOD, 0.04).pop();
    for (const y of [0.07, 0.63]) b.push().t(0, y, 0).box(0.74, 0.12, 0.74, DWOOD, 0.03).pop();
    for (const s of [-1, 1]) b.push().t(0, 0.35, s * 0.36).rz(0.78).box(0.85, 0.1, 0.03, DWOOD, 0.01).pop();
  },
  barrel(b) {
    b.lathe([[0, 0], [0.3, 0], [0.36, 0.2], [0.38, 0.4], [0.36, 0.6], [0.3, 0.8], [0, 0.8]], WOOD, 12);
    for (const y of [0.12, 0.68]) b.push().t(0, y, 0).torus(0.345, 0.025, 0x6b6b75, 12, 4).pop();
    b.push().t(0, 0.805, 0).disc(0.27, DWOOD, 12).pop();
  },
  lamp(b) {
    b.push().t(0, 0.1, 0).cyl(0.2, 0.22, 0.2, 0x4a5560, 8).pop();
    b.push().t(0, 1.1, 0).cyl(0.06, 0.06, 1.9, 0x4a5560, 8).pop();
    b.push().t(0, 2.15, 0).cyl(0.16, 0.12, 0.3, 0xfff1a8, 6).pop();
    b.push().t(0, 2.0, 0).cyl(0.14, 0.14, 0.04, 0x4a5560, 6).pop();
    b.push().t(0, 2.38, 0).cyl(0.04, 0.26, 0.18, 0x4a5560, 6).pop();
    b.push().t(0, 2.5, 0).sphere(0.05, 0x4a5560, 6, 4).pop();
  },
  bench(b) {
    for (const z of [-0.1, 0.06]) b.push().t(0, 0.45, z).box(1.5, 0.06, 0.14, WOOD, 0.02).pop();
    for (const y of [0.65, 0.85]) b.push().t(0, y, -0.2).box(1.5, 0.14, 0.05, WOOD, 0.02).pop();
    for (const x of [-0.6, 0.6]) {
      b.push().t(x, 0.22, 0.05).box(0.08, 0.44, 0.08, DWOOD, 0.02).pop();
      b.push().t(x, 0.47, -0.21).box(0.08, 0.94, 0.08, DWOOD, 0.02).pop();
      b.push().t(x, 0.62, -0.05).box(0.07, 0.06, 0.32, DWOOD, 0.02).pop();
    }
  },
  well(b) {
    b.lathe([[0, 0], [0.75, 0], [0.75, 0.6], [0.6, 0.6], [0.6, 0.15], [0, 0.15]], STONE, 14, { flat: true });
    b.push().t(0, 0.5, 0).disc(0.6, 0x4cc3e0, 14).pop();
    for (const x of [-0.7, 0.7]) b.push().t(x, 0.85, 0).box(0.12, 1.4, 0.12, DWOOD, 0.03).pop();
    b.push().t(0, 1.25, 0).rz(Math.PI / 2).cyl(0.06, 0.06, 1.3, WOOD, 8).pop();
    b.push().t(0, 0.95, 0).tube([[0, 0.3, 0], [0, 0, 0]], 0.012, 0x8a7a60, 4).pop();
    b.push().t(0, 0.85, 0).cyl(0.12, 0.1, 0.2, WOOD, 8).pop();
    b.push().t(0, 1.52, 0).prism(1.6, 0.45, 1.0, 0xd9533f, { bottom: true }).pop();
  },
  scarecrow(b) {
    b.push().t(0, 0.8, 0).box(0.1, 1.6, 0.1, DWOOD, 0.02).pop();
    b.push().t(0, 1.25, 0).box(1.3, 0.08, 0.08, DWOOD, 0.02).pop();
    b.push().t(0, 1.1, 0).box(0.5, 0.55, 0.3, 0x6fa7d8, 0.08).pop(); // shirt
    for (const s of [-1, 1]) {
      b.push().t(s * 0.4, 1.25, 0).box(0.35, 0.16, 0.16, 0x6fa7d8, 0.05).pop();
      b.push().t(s * 0.62, 1.25, 0).s(1.3, 0.6, 0.6).ico(0.08, 0xf2c864, 0).pop();
    }
    b.push().t(0, 0.86, 0).box(0.52, 0.1, 0.32, 0xff9f43, 0.03).pop(); // belt sash
    b.push().t(0, 1.6, 0).sphere(0.22, 0xf0e0b8, 12, 8).pop(); // sack head
    for (const s of [-1, 1]) b.push().t(s * 0.08, 1.63, 0.2).sphere(0.03, 0x2b2b3a, 6, 4).pop();
    b.push().t(0, 1.54, 0.2).rx(1.3).torus(0.05, 0.012, 0x2b2b3a, 8, 4).pop();
    b.push().t(0, 1.78, 0).cyl(0.35, 0.35, 0.03, 0xf2c864, 12).pop(); // straw hat
    b.push().t(0, 1.86, 0).cyl(0.18, 0.15, 0.15, 0xf2c864, 10).pop();
    b.push().t(0, 1.8, 0).cyl(0.185, 0.185, 0.05, RED, 10).pop();
    b.push().t(0.1, 0.5, 0.05).s(1, 1, 1).ico(0.05, 0xf2c864, 0).pop();
  },
  fence_x(b) {
    post(b, -1); post(b, 1);
    for (const y of [0.3, 0.58]) b.push().t(0, y, 0.0).box(2.0, 0.1, 0.06, WOOD, 0.025).pop();
  },
  fence_post(b) { post(b, 0); },
  hill(b) {
    b.push().t(0, 0, 0).s(6, 4, 3.2).sphere(1, GRASS, 18, 12, { cut: 0.5 }).pop();
    b.push().t(-2.8, 0, 0.6).s(3.2, 2.6, 2.4).sphere(1, 0x8fcf5a, 14, 8, { cut: 0.5 }).pop();
    b.push().t(3.0, 0, 0.5).s(3, 2.2, 2.2).sphere(1, 0x86c853, 14, 8, { cut: 0.5 }).pop();
    blob(b, -1.5, 3.3, 0.8, 0.5, DLEAF);
    blob(b, 1.8, 3.1, 0.6, 0.45, LEAF);
    blob(b, 4.2, 1.9, 1.2, 0.4, DLEAF);
  },
  lily(b) {
    b.push().t(0, 0.01, 0).cyl(0.35, 0.35, 0.02, 0x5fae3e, 12).pop();
    b.push().t(-0.05, 0.03, -0.04);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.push().t(Math.cos(a) * 0.07, 0.04, Math.sin(a) * 0.07).ry(-a).rz(0.5).s(1.4, 0.4, 0.8).ico(0.06, i % 2 ? WHITE : PINK, 0).pop(); }
    b.push().t(0, 0.07, 0).sphere(0.04, SUN, 6, 4).pop();
    b.pop();
  },
  cattail(b) {
    const st = [[0, 0, 1.1], [0.15, 0.08, 0.85], [-0.13, 0.05, 0.95], [0.05, -0.12, 0.75]];
    st.forEach(([x, z, h], i) => {
      b.push().t(x, h / 2, z).cyl(0.02, 0.015, h, DLEAF, 4).pop();
      b.push().t(x, h - 0.12, z).capsule(0.045, 0.14, 0x8a5a33, 6).pop();
    });
    for (let i = 0; i < 5; i++) b.push().ry(i * 1.25).t(0.08, 0, 0).rz(-0.25).t(0, 0.35, 0).cyl(0.05, 0, 0.7, i % 2 ? LEAF : GRASS, 3, { flat: true }).pop();
  },
};
