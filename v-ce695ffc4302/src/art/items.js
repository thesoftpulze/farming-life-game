// Carried / stackable items. Base at y=0, footprint ~0.32-0.4 m, height ~0.14-0.22 m.
const WOOD = 0xc98b52, DWOOD = 0x9b6438, LEAF = 0x6cbf45, DLEAF = 0x4f9e3a;

// Small wooden tray: floor + 4 low rim walls. Returns top of floor y.
function tray(b, w = 0.36, d = 0.36, h = 0.07) {
  b.push().t(0, 0.02, 0).box(w, 0.04, d, DWOOD, 0.012).pop();
  const t = 0.035;
  b.push().t(0, h / 2, d / 2 - t / 2).box(w, h, t, WOOD, 0.012).pop();
  b.push().t(0, h / 2, -d / 2 + t / 2).box(w, h, t, WOOD, 0.012).pop();
  b.push().t(w / 2 - t / 2, h / 2, 0).box(t, h, d - 2 * t, WOOD, 0.012).pop();
  b.push().t(-w / 2 + t / 2, h / 2, 0).box(t, h, d - 2 * t, WOOD, 0.012).pop();
  return 0.04;
}

function tomato(b, x, y, z, r, col = 0xe84a3c) {
  b.push().t(x, y + r * 0.85, z).s(1, 0.85, 1).sphere(r, col, 10, 6).pop();
  b.push().t(x, y + r * 1.62, z).s(1, 0.25, 1).cone(r * 0.55, r * 0.5, DLEAF, 5, { flat: true }).pop();
  b.push().t(x, y + r * 1.75, z).cyl(0.008, 0.008, 0.03, DLEAF, 4).pop();
}

function strawberry(b, x, y, z, r, a = 0) {
  b.push().t(x, y + r * 0.9, z).ry(a).rx(Math.PI).s(1, 1.25, 1).cyl(r, 0.0, r * 1.2, 0xf0384f, 8).pop();
  b.push().t(x, y + r * 1.25, z).s(1, 0.6, 1).sphere(r, 0xf0384f, 8, 5, { cut: 0.5 }).pop();
  for (let i = 0; i < 5; i++) {
    const q = (i / 5) * Math.PI * 2 + a;
    b.push().t(x + Math.cos(q) * r * 0.45, y + r * 1.55, z + Math.sin(q) * r * 0.45).ry(-q).s(1, 0.3, 0.5).sphere(r * 0.45, LEAF, 5, 3).pop();
  }
  // seeds
  for (let i = 0; i < 4; i++) {
    const q = (i / 4) * Math.PI * 2 + a + 0.4;
    b.push().t(x + Math.cos(q) * r * 0.82, y + r * 1.0, z + Math.sin(q) * r * 0.82).sphere(r * 0.1, 0xffe27a, 4, 3).pop();
  }
}

function carrot(b, z, len, a, r = 0.045) {
  b.push().t(-0.04, r, z).ry(a).rz(-Math.PI / 2);
  b.push().t(0, -0.02, 0).cyl(r, 0.01, len, 0xff8a2a, 8).pop();
  b.push().t(0, len / 2 - 0.02, 0).sphere(r, 0xff8a2a, 8, 4, { cut: 0.5 }).pop();
  for (const q of [-0.4, 0, 0.4]) b.push().t(0, len / 2 + 0.05, 0).rz(q).cyl(0.014, 0.035, 0.11, LEAF, 5, { flat: true }).pop();
  b.pop();
}

export const models = {
  item_carrot(b) {
    // bunch of 3 fat carrots lying along X, leaves to +X
    for (const [z, a, l] of [[-0.12, 0.06, 0.3], [0, 0, 0.33], [0.12, -0.06, 0.3]]) carrot(b, z, l, a, 0.065);
    b.push().t(0.1, 0.065, 0).rz(Math.PI / 2).s(1, 1, 2.6).torus(0.07, 0.014, 0xf3d27a, 12, 5).pop();
  },


  item_wheat(b) {
    // wide golden sheaf lying along X, ears to +X
    const n = [];
    for (let i = 0; i < 7; i++) n.push([-0.165 + i * 0.055, 0.035]);
    for (let i = 0; i < 6; i++) n.push([-0.1375 + i * 0.055, 0.085]);
    for (let i = 0; i < 3; i++) n.push([-0.055 + i * 0.055, 0.13]);
    for (const [z, y] of n) {
      b.push().t(-0.08, y, z).rz(Math.PI / 2).cyl(0.02, 0.02, 0.24, 0xe8c25a, 5).pop();
      b.push().t(0.1, y, z).s(2.2, 1, 1).sphere(0.036, 0xf2c94c, 6, 4, { flat: true }).pop();
      b.push().t(0.19, y + 0.005, z).rz(-Math.PI / 2 - 0.1).cyl(0.003, 0.005, 0.05, 0xf5dc8a, 3).pop();
    }
    b.push().t(-0.05, 0.075, 0).rz(Math.PI / 2).s(1, 1, 2.3).torus(0.075, 0.02, 0xe8604c, 14, 5).pop();
  },


  item_rice(b) {
    // kula: a woven winnowing tray heaped with golden paddy
    b.push().t(0, 0.025, 0).cyl(0.17, 0.2, 0.05, 0xc98b52, 14).pop();
    b.push().t(0, 0.05, 0).torus(0.195, 0.016, 0x9b6438, 16, 5).pop();
    b.push().t(0, 0.045, 0).cone(0.175, 0.15, 0xe3b04a, 12).pop();
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.02 + i * 0.0092, y = 0.047 + 0.15 * (1 - r / 0.175);
      b.push().t(Math.cos(a) * r, y, Math.sin(a) * r).ry(a * 1.7).s(1.9, 0.8, 0.8).sphere(0.014, i % 3 ? 0xf8d878 : 0xc98a2a, 5, 3).pop();
    }
  },

  item_rice_flour(b) {
    // round clay bowl of snow-white flour
    b.push().lathe([[0, 0], [0.09, 0], [0.16, 0.04], [0.18, 0.09], [0.165, 0.1]], 0xb8643c, 14).pop();
    b.push().t(0, 0.095, 0).torus(0.172, 0.014, 0xd07a4c, 16, 5).pop();
    b.push().t(0, 0.08, 0).s(1, 0.6, 1).sphere(0.16, 0xfffdf6, 12, 5, { cut: 0.5 }).pop();
    for (let i = 0; i < 6; i++) b.push().t(Math.cos(i * 1.047) * 0.166, 0.055, Math.sin(i * 1.047) * 0.166).sphere(0.012, 0xfff3d6, 5, 3).pop();
  },

  item_pitha(b) {
    // three steamed bhapa pithas with coconut and date-palm jaggery, on a banana leaf
    b.push().t(0, 0.012, 0).s(1.25, 0.07, 0.9).sphere(0.19, DLEAF, 12, 4).pop();
    b.push().t(0, 0.026, 0).box(0.42, 0.008, 0.02, 0x9fd65a).pop();
    for (const [x, z] of [[-0.1, 0.055], [0.1, 0.055], [0, -0.085]]) {
      b.push().t(x, 0.025, z);
      b.push().s(1, 0.95, 1).sphere(0.092, 0xfffaf0, 12, 5, { cut: 0.5 }).pop();
      b.push().t(0, 0.068, 0).s(1, 0.5, 1).sphere(0.048, 0x9a5426, 9, 4, { cut: 0.5 }).pop();
      for (let i = 0; i < 4; i++) b.push().t(Math.cos(i * 1.6) * 0.025, 0.089, Math.sin(i * 1.6) * 0.025).ry(i).box(0.026, 0.008, 0.008, 0xffffff).pop();
      b.pop();
    }
  },

  item_rosh(b) {
    // clay pot of date-palm juice with a rope handle
    b.push().lathe([[0, 0], [0.09, 0], [0.16, 0.06], [0.155, 0.12], [0.1, 0.165], [0.115, 0.19]], 0xb5673a, 14).pop();
    b.push().t(0, 0.172, 0).disc(0.1, 0xf0a63c, 12).pop();
    b.push().t(0, 0.16, 0).torus(0.112, 0.014, 0xe8c88a, 14, 5).pop();
    for (let i = 0; i < 5; i++) b.push().t(Math.cos(i * 1.257) * 0.158, 0.09, Math.sin(i * 1.257) * 0.158).sphere(0.013, 0xfff3d6, 5, 3).pop();
  },

  item_patishapta(b) {
    // rolled crepes with a coconut filling on a banana leaf
    b.push().t(0, 0.012, 0).s(1.25, 0.07, 0.95).sphere(0.19, DLEAF, 12, 4).pop();
    for (const [y, z] of [[0.065, -0.085], [0.065, 0.085], [0.135, 0]]) {
      b.push().t(0, y, z).rz(Math.PI / 2).s(0.75, 1, 1).cyl(0.07, 0.07, 0.34, 0xffe2a8, 10).pop();
      for (const s of [-1, 1]) b.push().t(s * 0.172, y, z).s(0.25, 0.75, 1).sphere(0.048, 0x9a5426, 7, 4).pop();
      for (const x of [-0.08, 0.02, 0.1]) b.push().t(x, y + 0.05, z).s(1.4, 0.3, 0.7).sphere(0.018, 0xe0a24a, 5, 3).pop();
    }
  },

  item_chitoi(b) {
    // bowl of sweet milk with chitoi cakes
    b.push().lathe([[0, 0], [0.1, 0], [0.18, 0.06], [0.2, 0.115]], 0x4a86c5, 14).pop();
    b.push().t(0, 0.115, 0).torus(0.195, 0.012, 0xfafafa, 16, 5).pop();
    b.push().t(0, 0.1, 0).disc(0.188, 0xfffdf6, 14).pop();
    for (const [x, z] of [[-0.075, 0.04], [0.075, 0.05], [0, -0.08]]) {
      b.push().t(x, 0.095, z).s(1, 0.62, 1).sphere(0.07, 0xf3d9a6, 9, 5, { cut: 0.5 }).pop();
      for (let i = 0; i < 4; i++) b.push().t(x + Math.cos(i * 1.6) * 0.03, 0.134, z + Math.sin(i * 1.6) * 0.03).sphere(0.007, 0xb98a4a, 4, 3).pop();
    }
  },

  item_corn(b) {
    // two fat cobs lying along X, husk peeled back at -X
    for (const z of [-0.1, 0.1]) {
      b.push().t(0.02, 0.075, z).rz(Math.PI / 2);
      b.push().s(1, 2.4, 1).sphere(0.075, 0xffd23f, 12, 7).pop();
      for (let i = 0; i < 5; i++) b.push().t(0, -0.1 + i * 0.05, 0).torus(0.072, 0.006, 0xf2b81e, 12, 3).pop();
      for (const s of [-1, 1]) b.push().t(s * 0.045, -0.13, 0).rz(s * 0.3).s(0.45, 1.7, 1.1).sphere(0.07, s > 0 ? 0x8cc84b : 0x6fb23a, 8, 5).pop();
      b.push().t(0, -0.13, 0.04).rx(0.3).s(0.45, 1.6, 0.5).sphere(0.07, 0x9fd65a, 6, 4).pop();
      b.pop();
    }
  },


  item_tomato(b) {
    b.push().s(1.12, 1.1, 1.12);
    const y = tray(b, 0.36, 0.36, 0.07);
    for (const [x, z] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) tomato(b, x, y, z, 0.072);
    b.pop();
  },

  item_strawberry(b) {
    b.push().s(1.15, 1.1, 1.15);
    const y = tray(b, 0.36, 0.34, 0.06);
    const pts = [[-0.09, -0.07, 0.2], [0.0, -0.08, 1], [0.09, -0.07, 2], [-0.09, 0.07, 3], [0.0, 0.08, 4], [0.09, 0.07, 5]];
    for (const [x, z, a] of pts) strawberry(b, x, y, z, 0.045, a);
    b.pop();
  },

  item_pumpkin(b) {
    b.push().s(1.1, 0.8, 1.1);
    const r = 0.17;
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * Math.PI * 2;
      b.push().t(Math.cos(q) * 0.06, 0.095, Math.sin(q) * 0.06).ry(-q).s(1.1, 0.95, 0.6).sphere(r * 0.62, i % 2 ? 0xff9f43 : 0xf58b2a, 10, 6).pop();
    }
    b.push().t(0, 0.18, 0).cyl(0.02, 0.016, 0.06, 0x6b8a3a, 6, { flat: true }).pop();
    b.push().t(0.05, 0.18, 0.01).ry(0.4).s(1, 0.25, 0.6).sphere(0.05, LEAF, 6, 3).pop();
    b.pop();
  },

  item_egg(b) {
    b.push().s(1.18, 1.05, 1.18);
    const y = tray(b, 0.34, 0.34, 0.06);
    for (const [x, z, c] of [[-0.075, -0.075, 0xfff6e8], [0.075, -0.075, 0xf3d9b8], [-0.075, 0.075, 0xf3d9b8], [0.075, 0.075, 0xfff6e8]]) {
      b.push().t(x, y + 0.065, z).lathe([[0, -0.06], [0.04, -0.05], [0.055, -0.02], [0.05, 0.02], [0.035, 0.055], [0, 0.075]], c, 10).pop();
    }
    b.pop();
  },

  item_milk(b) {
    // little blue crate with three bottles lying down
    b.push().t(0, 0.02, 0).box(0.42, 0.04, 0.38, 0x2f7de0, 0.012).pop();
    const t = 0.03, h = 0.09;
    for (const sz of [-1, 1]) b.push().t(0, h / 2, sz * (0.19 - t / 2)).box(0.42, h, t, 0x4a9cf0, 0.012).pop();
    for (const sx of [-1, 1]) b.push().t(sx * (0.21 - t / 2), h / 2, 0).box(t, h, 0.32, 0x4a9cf0, 0.012).pop();
    for (const z of [-0.11, 0, 0.11]) {
      b.push().t(-0.01, 0.1, z).rz(-Math.PI / 2);
      b.push().lathe([[0, -0.15], [0.052, -0.15], [0.055, -0.13], [0.055, 0.03], [0.035, 0.08], [0.025, 0.1], [0.025, 0.12], [0, 0.12]], 0xfafafa, 10).pop();
      b.push().t(0, 0.125, 0).cyl(0.03, 0.03, 0.03, 0xe8604c, 10).pop();
      b.push().t(0, -0.05, 0).cyl(0.057, 0.057, 0.07, 0x7cc7f0, 10).pop();
      b.pop();
    }
  },


  item_wool(b) {
    // big lilac yarn ball, flattened so stacks sit snug
    const r = 0.15, S = [1.3, 0.55, 1.3];
    b.push().t(0, r * 0.55, 0).s(...S).sphere(r, 0xd2b4ee, 14, 9).pop();
    const wraps = [[0, 0xb48ad8], [0.5, 0xe6d3f7], [1.0, 0xb48ad8], [1.5, 0xe6d3f7], [2.1, 0xb48ad8], [2.6, 0xe6d3f7]];
    for (const [a, c] of wraps) b.push().t(0, r * 0.55, 0).s(...S).ry(a).rx(Math.PI / 2 + 0.35).torus(r * 0.99, 0.018, c, 18, 4).pop();
    b.push().t(0, r * 1.08, 0).s(1.3, 0.2, 1.3).torus(r * 0.45, 0.02, 0xb48ad8, 14, 4).pop();
    b.push().tube([[0.18, 0.05, 0.08], [0.23, 0.02, 0.12], [0.24, 0.012, 0.18]], 0.014, 0xb48ad8, 5).pop();
  },


  item_flour(b) {
    // sack lying, plump
    b.push().t(0, 0.09, 0).s(1.25, 0.6, 1).sphere(0.15, 0xf2e6c8, 12, 8).pop();
    b.push().t(0.17, 0.09, 0).s(0.4, 0.5, 0.7).sphere(0.12, 0xf2e6c8, 8, 6).pop();
    b.push().t(0.13, 0.09, 0).rz(Math.PI / 2).torus(0.06, 0.013, 0xc98b52, 10, 4).pop();
    b.push().t(0.225, 0.09, 0).s(0.5, 0.8, 1).sphere(0.05, 0xf2e6c8, 6, 4, { flat: true }).pop();
    // label with wheat mark
    b.push().t(-0.04, 0.168, 0).s(1, 0.12, 1).disc(0.075, 0x3fb8af, 14).pop();
    b.push().t(-0.04, 0.172, 0).s(1, 0.3, 0.45).sphere(0.04, 0xffc93c, 6, 4).pop();
  },

  item_bread(b) {
    b.push().s(1.2, 1, 1.2);
    b.push().t(0, 0.075, 0).s(1.6, 0.85, 1).capsule(0.1, 0.02, 0xd88a3e, 12).pop();
    b.push().t(0, 0.02, 0).s(1.6, 0.4, 1).cyl(0.1, 0.1, 0.05, 0xc77a33, 12).pop();
    for (const x of [-0.08, 0, 0.08]) b.push().t(x, 0.162, 0).ry(0.5).s(0.25, 0.25, 1.3).sphere(0.05, 0xf5d79a, 6, 4).pop();
    b.pop();
  },

  item_cheese(b) {
    b.push().s(1.3, 1.05, 1.3);
    // wedge: triangle footprint extruded upward
    const R = 0.3, H = 0.15, a = 0.6;
    b.push().t(-0.14, 0, 0);
    const shape = [[0, 0], [R * Math.cos(-a), R * Math.sin(-a)], [R * Math.cos(a), R * Math.sin(a)]];
    b.push().t(0, H / 2, 0).rx(Math.PI / 2).extrude(shape, H, 0xffd447).pop();
    // rind on the round side
    b.push().t(R * 0.84, H / 2, 0).box(0.02, H, 2 * R * Math.sin(a) * 0.95, 0xffb52e, 0.008).pop();
    for (const [x, z, r] of [[0.07, 0.02, 0.022], [0.12, -0.04, 0.016], [0.13, 0.06, 0.014]]) b.push().t(x, H + 0.001, z).disc(r, 0xe8b020, 8).pop();
    b.push().t(0.1, 0.06, R * Math.sin(a) * 0.62).ry(-a).s(1, 1, 0.1).sphere(0.02, 0xe8b020, 6, 4).pop();
    b.pop();
    b.pop();
  },

  item_jam(b) {
    // two jars on a small tray
    const y = tray(b, 0.42, 0.26, 0.05);
    for (const x of [-0.1, 0.1]) {
      b.push().t(x, y, 0);
      b.push().t(0, 0.055, 0).lathe([[0, -0.055], [0.075, -0.055], [0.085, -0.04], [0.085, 0.035], [0.07, 0.05], [0, 0.05]], 0xd8355a, 12).pop();
      b.push().t(0, 0.055, 0).cyl(0.087, 0.087, 0.055, 0xfff3d6, 12).pop();
      b.push().t(0, 0.115, 0).cyl(0.075, 0.077, 0.03, 0xff8fa3, 12).pop();
      b.push().t(0, 0.13, 0).s(1, 0.15, 1).sphere(0.05, 0xffffff, 8, 4, { cut: 0.5 }).pop();
      b.push().t(0, 0.058, 0.087).s(1, 1, 0.3).sphere(0.02, 0xf0384f, 8, 5).pop();
      b.pop();
    }
  },


  item_coin(b) {
    b.push().t(0, 0.03, 0).cyl(0.14, 0.14, 0.06, 0xf5b82e, 20).pop();
    b.push().t(0, 0.06, 0).torus(0.12, 0.014, 0xffd65a, 20, 5).pop();
    b.push().t(0, 0.061, 0).disc(0.11, 0xf8c53a, 20).pop();
    // embossed leaf
    b.push().t(0, 0.07, 0).ry(0.6).s(1, 0.25, 0.5).sphere(0.07, 0xffdf70, 8, 4).pop();
    b.push().t(0, 0.08, 0).ry(0.6).rz(Math.PI / 2).cyl(0.006, 0.006, 0.12, 0xe0a020, 4).pop();
  },

  item_gem(b) {
    b.push().t(0, 0.115, 0).cyl(0.1, 0.16, 0.07, 0x5aa8ff, 8, { flat: true }).pop();
    b.push().t(0, 0.04, 0).cyl(0.0, 0.16, 0.08, 0x2f7de0, 8, { flat: true }).pop();
    b.push().t(0, 0.151, 0).disc(0.1, 0x9fd0ff, 8).pop();
    b.push().t(-0.03, 0.155, -0.03).s(1, 0.2, 1).sphere(0.025, 0xffffff, 6, 3).pop();
  },
};
