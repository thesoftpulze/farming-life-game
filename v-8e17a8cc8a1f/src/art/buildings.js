// Buildings, workshops, props. 1 unit = 1 m, base at y=0, front faces +Z.
const P = {
  grass: 0x8fcf5a, leaf: 0x6cbf45, dleaf: 0x4f9e3a, wood: 0xc98b52, dwood: 0x9b6438, cream: 0xfff3d6,
  red: 0xe8604c, teal: 0x3fb8af, sky: 0x7cc7f0, sun: 0xffc93c, orange: 0xff9f43, pink: 0xff8fa3,
  lilac: 0xb49cf0, white: 0xfafafa, stone: 0xb8b2a7, water: 0x4cc3e0, dark: 0x2b2b3a, glass: 0x9fe0f5,
};
function shade(c, k) {
  const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, bl = Math.min(255, (c & 255) * k) | 0;
  return (r << 16) | (g << 8) | bl;
}

// Gable roof: ridge along X, eaves at y, slopes toward +Z/-Z, tiled rows.
function roof(b, w, d, h, col, y, rows = 5, cols = 6) {
  const hd = d / 2, L = Math.hypot(hd, h), a = Math.atan2(h, hd);
  b.push().t(0, y, 0).prism(w - 0.06, h * 0.97, d - 0.1, shade(col, 0.75)).pop();
  for (const side of [0, Math.PI]) {
    b.push().ry(side).t(0, y + h / 2, hd / 2).rx(a);
    const rl = L / rows;
    for (let r = 0; r < rows; r++) {
      const z = -L / 2 + rl * (r + 0.5) + 0.04;
      const off = (r % 2) * (w / cols) * 0.5;
      const tw = w / cols;
      for (let c = 0; c <= cols; c++) {
        let x0 = -w / 2 - 0.12 + c * tw - off, x1 = x0 + tw;
        x0 = Math.max(x0, -w / 2 - 0.12); x1 = Math.min(x1, w / 2 + 0.12);
        if (x1 - x0 < 0.05) continue;
        const k = 0.92 + ((r * 7 + c * 3) % 5) * 0.035;
        b.push().t((x0 + x1) / 2, 0.06 + r * 0.004, z).rx(-0.08).box(x1 - x0 - 0.025, 0.07, rl * 1.12, shade(col, k)).pop();
      }
    }
    b.pop();
  }
  // ridge cap
  b.push().t(0, y + h + 0.06, 0).box(w + 0.3, 0.12, 0.22, shade(col, 0.7), 0.04).pop();
}
function windowZ(b, x, y, z, w = 0.5, h = 0.5, frame = P.white, shut = null) {
  b.push().t(x, y, z);
  b.push().t(0, 0, 0.02).box(w + 0.1, h + 0.1, 0.06, frame, 0.02).pop();
  b.push().t(0, 0, 0.05).box(w, h, 0.03, P.glass).pop();
  b.push().t(0, 0, 0.07).box(0.04, h, 0.02, frame).pop();
  b.push().t(0, 0, 0.07).box(w, 0.04, 0.02, frame).pop();
  if (shut) for (const s of [-1, 1]) b.push().t(s * (w / 2 + 0.13), 0, 0.03).box(0.16, h + 0.06, 0.05, shut, 0.02).pop();
  b.pop();
}
function windowX(b, x, y, z, s, w = 0.5, h = 0.5, frame = P.white) {
  b.push().t(x, y, z).ry(s * Math.PI / 2); windowZ(b, 0, 0, 0, w, h, frame); b.pop();
}
function door(b, x, z, w = 0.8, h = 1.3, col = P.dwood, frame = P.white) {
  b.push().t(x, 0, z);
  b.push().t(0, h / 2 + 0.03, 0.02).box(w + 0.14, h + 0.1, 0.06, frame, 0.03).pop();
  b.push().t(0, h / 2, 0.06).box(w, h, 0.05, col, 0.03).pop();
  for (let i = -1; i <= 1; i += 2) b.push().t(i * w * 0.22, h / 2, 0.09).box(0.03, h * 0.85, 0.02, shade(col, 0.8)).pop();
  b.push().t(w * 0.32, h * 0.5, 0.11).sphere(0.04, P.sun, 6, 4).pop();
  b.push().t(0, 0.04, 0.25).box(w + 0.2, 0.08, 0.35, P.stone, 0.03).pop();
  b.pop();
}
function flowerBox(b, x, y, z, w = 0.6) {
  b.push().t(x, y, z);
  b.push().box(w, 0.14, 0.18, P.dwood, 0.03).pop();
  const cols = [P.pink, P.sun, P.lilac, P.white, P.orange];
  for (let i = 0; i < 4; i++) {
    const fx = -w / 2 + w * (i + 0.5) / 4;
    b.push().t(fx, 0.1, 0).ico(0.07, P.leaf, 0, {}).pop();
    b.push().t(fx + 0.02, 0.16, 0.03).sphere(0.045, cols[i % 5], 6, 4).pop();
  }
  b.pop();
}
function signBoard(b, x, y, z, w = 1.0, h = 0.35, col = P.cream, rim = P.dwood) {
  b.push().t(x, y, z);
  b.push().box(w + 0.08, h + 0.08, 0.06, rim, 0.03).pop();
  b.push().t(0, 0, 0.03).box(w, h, 0.03, col, 0.01).pop();
  b.pop();
}
function chimney(b, x, y, z, col = 0xc97a5a) {
  b.push().t(x, y, z);
  b.push().t(0, 0.4, 0).box(0.36, 0.8, 0.36, col, 0.04).pop();
  b.push().t(0, 0.82, 0).box(0.44, 0.1, 0.44, shade(col, 0.8), 0.03).pop();
  b.pop();
}
function base(b, w, d, col = P.stone) { b.push().t(0, 0.08, 0).box(w + 0.16, 0.16, d + 0.16, col, 0.05).pop(); }
function walls(b, w, h, d, col, trim = P.dwood) {
  b.push().t(0, 0.16 + h / 2, 0).box(w, h, d, col, 0.05).pop();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.push().t(sx * (w / 2 - 0.02), 0.16 + h / 2, sz * (d / 2 - 0.02)).box(0.14, h, 0.14, trim, 0.03).pop();
  b.push().t(0, 0.16 + h - 0.05, 0).box(w + 0.06, 0.1, d + 0.06, trim, 0.03).pop();
}
function fenceRail(b, x0, x1, z, h = 0.6) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.5) + 1);
  for (let i = 0; i < n; i++) b.push().t(x0 + (x1 - x0) * i / (n - 1), h / 2, z).box(0.1, h, 0.1, P.wood, 0.03).pop();
  for (const y of [h * 0.4, h * 0.85]) b.push().t((x0 + x1) / 2, y, z).box(x1 - x0, 0.07, 0.06, P.dwood, 0.02).pop();
}

// Mud-walled kitchen with alpona patterns and a clay stove in front; dish = what is cooking on it.
function pithaHouse(MUD, DOOR, dish) {
  return b => {
    const W = 3, D = 2.0, Z = -0.4, F = Z + D / 2;
    b.push().t(0, 0.08, 0).box(W + 0.3, 0.16, 3.1, 0xc98a5e, 0.06).pop();
    b.push().t(0, 0.16 + 0.75, Z).box(W, 1.5, D, MUD, 0.08).pop();
    b.push().t(0, 0.28, Z).box(W + 0.05, 0.24, D + 0.05, shade(MUD, 0.8), 0.05).pop();
    b.push().t(0, 0, Z); roof(b, W + 0.4, D + 0.6, 1.15, 0xe2b35a, 1.62, 5, 9); b.pop();
    door(b, 0.75, F, 0.7, 1.15, DOOR, P.cream);
    windowZ(b, -0.65, 1.0, F, 0.55, 0.45, P.cream, DOOR);
    // alpona: white painted flowers and dots
    for (const [x, y] of [[-1.22, 1.1], [0.05, 1.05], [1.32, 1.1]]) {
      b.push().t(x, y, F + 0.02).sphere(0.035, P.red, 6, 4).pop();
      for (let i = 0; i < 6; i++) b.push().t(x + Math.cos(i * 1.047) * 0.085, y + Math.sin(i * 1.047) * 0.085, F + 0.01).s(1, 1, 0.5).sphere(0.032, P.white, 5, 3).pop();
    }
    for (let i = 0; i < 9; i++) b.push().t(-1.35 + i * 0.17, 0.5, F + 0.01).s(1, 1, 0.5).sphere(0.028, P.white, 5, 3).pop();
    // clay stove with fire, pot and a steaming pitha on top
    b.push().t(-0.75, 0.32, 1.02).cyl(0.4, 0.46, 0.34, 0xb56a42, 12).pop();
    b.push().t(-0.75, 0.28, 1.42).s(1, 0.8, 0.4).sphere(0.15, 0x3a2418, 8, 5).pop();
    b.push().t(-0.75, 0.25, 1.47).cone(0.09, 0.2, P.orange, 6).pop();
    if (dish === 'bhapa') {
      b.push().t(-0.75, 0.49, 1.02).lathe([[0.18, 0], [0.31, 0.14], [0.26, 0.28], [0.18, 0.33]], 0x8a4a30, 12).pop();
      b.push().t(-0.75, 0.82, 1.02).s(1, 0.8, 1).sphere(0.17, P.white, 10, 5, { cut: 0.5 }).pop();
      b.push().t(-0.75, 0.94, 1.02).s(1, 0.5, 1).sphere(0.07, 0x9a5426, 7, 4, { cut: 0.5 }).pop();
    } else if (dish === 'pan') { // flat iron pan with a crepe, and rolled ones beside it
      b.push().t(-0.75, 0.52, 1.02).cyl(0.36, 0.33, 0.06, 0x3a3a44, 14).pop();
      b.push().t(-0.75, 0.56, 1.02).cyl(0.29, 0.29, 0.025, 0xfff0cc, 14).pop();
      b.push().t(-0.32, 0.53, 1.3).box(0.42, 0.04, 0.06, 0x3a3a44, 0.02).pop();
      for (const z of [0.85, 1.0]) b.push().t(0.2, 0.22, z).rz(Math.PI / 2).cyl(0.06, 0.06, 0.4, 0xffe2a8, 8).pop();
    } else { // wide pot of milk with chitoi floating in it
      b.push().t(-0.75, 0.49, 1.02).lathe([[0.24, 0], [0.38, 0.12], [0.37, 0.26]], 0x9aa2ac, 14).pop();
      b.push().t(-0.75, 0.73, 1.02).disc(0.35, 0xfffdf6, 14).pop();
      for (const [x, z] of [[-0.88, 0.95], [-0.65, 0.9], [-0.72, 1.15]]) b.push().t(x, 0.74, z).s(1, 0.35, 1).sphere(0.09, 0xf3d9a6, 8, 4, { cut: 0.5 }).pop();
    }
    // firewood and a water jar
    for (let i = 0; i < 3; i++) b.push().t(-1.4, 0.22 + (i === 2 ? 0.11 : 0), 0.98 + (i === 2 ? 0.07 : i * 0.14)).rz(Math.PI / 2).cyl(0.06, 0.06, 0.42, i % 2 ? P.wood : P.dwood, 7).pop();
    b.push().t(1.4, 0.16, 1.0).lathe([[0.12, 0], [0.22, 0.14], [0.2, 0.28], [0.1, 0.37], [0.14, 0.43]], 0xb8643c, 12).pop();
  };
}
export const models = {
  // Counter top flat at y=0.95 over front half (z 0..0.8). Area +Z open for queue.
  stall(b) {
    const W = 2.4, D = 1.6;
    // counter body (front half)
    b.push().t(0, 0.45, 0.4).box(W, 0.9, 0.8, P.wood, 0.05).pop();
    for (let i = 0; i < 6; i++) b.push().t(-W / 2 + 0.2 + i * 0.4, 0.45, 0.81).box(0.32, 0.74, 0.03, i % 2 ? P.wood : shade(P.wood, 0.9), 0.02).pop();
    b.push().t(0, 0.925, 0.4).box(W + 0.08, 0.05, 0.86, P.cream, 0.02).pop(); // top surface at 0.95
    // back shelf
    b.push().t(0, 0.35, -0.55).box(W - 0.2, 0.7, 0.4, P.dwood, 0.04).pop();
    b.push().t(-0.6, 0.78, -0.55).box(0.35, 0.18, 0.3, P.wood, 0.03).pop();
    b.push().t(0.6, 0.78, -0.55).box(0.35, 0.18, 0.3, P.wood, 0.03).pop();
    // posts
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) {
      b.push().t(x, 1.2, 0.72).box(0.1, 2.4, 0.1, P.dwood, 0.03).pop();
      b.push().t(x, 1.2, -0.72).box(0.1, 2.4, 0.1, P.dwood, 0.03).pop();
    }
    // striped awning sloping toward front
    const n = 8, sw = (W + 0.3) / n;
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? P.cream : P.teal, x = -(W + 0.3) / 2 + sw * (i + 0.5);
      // short canopy over the back only, so the counter top stays visible from the camera
      b.push().t(x, 2.3, -0.4).rx(-0.22).box(sw, 0.06, 1.15, c, 0.02).pop();
      b.push().t(x, 2.33, 0.16).box(sw * 0.96, 0.2, 0.05, c, 0.02).pop();
      b.push().t(x, 2.23, 0.16).rz(Math.PI / 4).box(sw * 0.5, sw * 0.5, 0.05, c).pop();
    }
    // back panel with blank sign
    signBoard(b, 0, 2.85, -0.75, 1.2, 0.35);
    b.push().t(-0.55, 2.55, -0.55).box(0.06, 0.3, 0.04, P.dwood).pop();
    b.push().t(0.55, 2.55, -0.55).box(0.06, 0.3, 0.04, P.dwood).pop();
  },

  trough(b) {
    const W = 1.6, D = 0.6;
    for (const x of [-0.6, 0.6]) b.push().t(x, 0.12, 0).box(0.12, 0.24, D + 0.1, P.dwood, 0.03).pop();
    b.push().t(0, 0.26, 0).box(W, 0.06, D, P.wood, 0.02).pop();
    for (const s of [-1, 1]) {
      b.push().t(0, 0.4, s * (D / 2 - 0.04)).box(W, 0.26, 0.08, P.wood, 0.03).pop();
      b.push().t(s * (W / 2 - 0.04), 0.4, 0).box(0.08, 0.26, D, P.dwood, 0.03).pop();
    }
    b.push().t(0, 0.5, D / 2 - 0.02).box(W + 0.04, 0.05, 0.1, P.dwood, 0.02).pop();
    b.push().t(0, 0.31, 0).box(W - 0.16, 0.04, D - 0.16, 0xe8c46a, 0.01).pop();
  },

  coop(b) { // ~2.2 m
    b.push().t(0, 0.2, 0).box(1.9, 0.08, 1.5, P.dwood, 0.03).pop();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.push().t(sx * 0.8, 0.1, sz * 0.6).box(0.12, 0.2, 0.12, P.dwood).pop();
    b.push().t(0, 0.75, 0).box(1.8, 1.0, 1.4, P.sun, 0.05).pop();
    for (let i = 0; i < 5; i++) b.push().t(0, 0.35 + i * 0.2, 0.71).box(1.78, 0.03, 0.02, shade(P.sun, 0.85)).pop();
    for (const sx of [-1, 1]) b.push().t(sx * 0.88, 0.75, 0.68).box(0.1, 1.0, 0.1, P.white, 0.02).pop();
    roof(b, 2.2, 1.8, 0.75, P.red, 1.24, 4, 5);
    // round hole door + ramp
    b.push().t(-0.35, 0.68, 0.72).rx(Math.PI / 2).cyl(0.26, 0.26, 0.04, P.white, 14).pop();
    b.push().t(-0.35, 0.66, 0.74).rx(Math.PI / 2).cyl(0.2, 0.2, 0.04, 0x5a3b28, 14).pop();
    b.push().t(-0.35, 0.28, 1.05).rx(0.6).box(0.4, 0.04, 0.75, P.wood).pop();
    for (let i = 0; i < 3; i++) b.push().t(-0.35, 0.18 + i * 0.12, 0.85 + i * 0.13).box(0.4, 0.03, 0.04, P.dwood).pop();
    windowZ(b, 0.45, 0.85, 0.7, 0.4, 0.35, P.white, P.red);
    flowerBox(b, 0.45, 0.6, 0.82, 0.55);
    // egg sign: blank board on top front
    signBoard(b, 0, 1.75, 0.55, 0.5, 0.25);
  },

  barn(b) { // 4 m wide red barn
    const W = 4, D = 3;
    base(b, W, D);
    b.push().t(0, 1.06, 0).box(W, 1.8, D, P.red, 0.06).pop();
    for (let i = 0; i < 9; i++) b.push().t(-W / 2 + 0.25 + i * 0.44, 1.06, D / 2 + 0.01).box(0.03, 1.8, 0.02, shade(P.red, 0.85)).pop();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.push().t(sx * W / 2, 1.06, sz * D / 2).box(0.16, 1.8, 0.16, P.white, 0.04).pop();
    b.push().t(0, 1.94, 0).box(W + 0.08, 0.12, D + 0.08, P.white, 0.04).pop();
    // gable front wall in red under roof
    roof(b, W + 0.3, D + 0.5, 1.4, 0x8a5a44, 2.0, 5, 7);
    // big double door with white X
    b.push().t(0, 0.86, D / 2 + 0.04).box(1.7, 1.45, 0.06, P.white, 0.03).pop();
    for (const s of [-1, 1]) {
      b.push().t(s * 0.41, 0.86, D / 2 + 0.08).box(0.76, 1.32, 0.05, shade(P.red, 0.9), 0.02).pop();
      b.push().t(s * 0.41, 0.86, D / 2 + 0.12).rz(0.95).box(0.07, 1.45, 0.03, P.white).pop();
      b.push().t(s * 0.41, 0.86, D / 2 + 0.12).rz(-0.95).box(0.07, 1.45, 0.03, P.white).pop();
    }
    windowZ(b, -1.45, 1.35, D / 2, 0.45, 0.45, P.white);
    windowZ(b, 1.45, 1.35, D / 2, 0.45, 0.45, P.white);
    flowerBox(b, -1.45, 1.0, D / 2 + 0.13, 0.6);
    flowerBox(b, 1.45, 1.0, D / 2 + 0.13, 0.6);
    windowX(b, W / 2, 1.2, 0, 1, 0.5, 0.5);
    windowX(b, -W / 2, 1.2, 0, -1, 0.5, 0.5);
    // loft hay door in roof dormer
    b.push().t(0, 2.35, D / 2 - 0.1).box(0.8, 0.7, 0.5, P.red, 0.04).pop();
    b.push().t(0, 2.32, D / 2 + 0.16).box(0.56, 0.5, 0.03, 0xf0d070, 0.02).pop();
    b.push().t(0, 2.74, D / 2 - 0.1).prism(1.0, 0.35, 0.7, 0x8a5a44).pop();
    // weathervane
    b.push().t(0, 3.6, 0).cyl(0.03, 0.03, 0.6, P.dark, 6).pop();
    b.push().t(0.1, 3.85, 0).box(0.35, 0.12, 0.03, P.sun).pop();
  },

  shed(b) { // sheep shed ~3 m
    const W = 3, D = 2.2;
    base(b, W, D);
    walls(b, W, 1.4, D, P.lilac, P.dwood);
    for (let i = 0; i < 4; i++) b.push().t(0, 0.4 + i * 0.32, D / 2 + 0.01).box(W - 0.1, 0.03, 0.02, shade(P.lilac, 0.88)).pop();
    roof(b, W + 0.3, D + 0.5, 1.1, P.teal, 1.56, 5, 6);
    // half (dutch) door
    door(b, -0.5, D / 2, 0.8, 1.2, P.cream, P.dwood);
    b.push().t(-0.5, 0.7, D / 2 + 0.12).box(0.86, 0.06, 0.06, P.dwood).pop();
    windowZ(b, 0.8, 0.95, D / 2, 0.5, 0.4, P.cream, P.teal);
    flowerBox(b, 0.8, 0.66, D / 2 + 0.12, 0.6);
    b.push().t(1.35, 0.2, D / 2 + 0.4).ico(0.25, 0xf2d27a, 1, { wobble: 0.15 }).pop();
    b.push().t(1.15, 0.18, D / 2 + 0.6).ico(0.18, 0xf2d27a, 1, { wobble: 0.15 }).pop();
    signBoard(b, 0, 2.05, D / 2 - 0.05, 0.7, 0.28);
  },

  // Mill body. NOTE: the sail hub sits at about (0, 3.2, 0.9) -- place mill_sails there (rotate around Z).
  mill(b) {
    b.push().t(0, 0.1, 0).cyl(1.45, 1.5, 0.2, P.stone, 16).pop();
    b.push().lathe([[1.3, 0.2], [1.2, 1.2], [1.05, 2.3], [0.95, 2.95]], 0xece2cf, 12, { flat: true }).pop();
    // stone bands
    for (const [y, r] of [[0.3, 1.31], [1.2, 1.21], [2.3, 1.06]]) b.push().t(0, y, 0).cyl(r + 0.03, r + 0.03, 0.14, P.stone, 12, { flat: true }).pop();
    // conical cap
    b.push().t(0, 3.0, 0).cyl(1.15, 1.15, 0.14, P.dwood, 12, { flat: true }).pop();
    b.push().t(0, 3.65, 0).cyl(1.1, 0.12, 1.2, P.red, 12, { flat: true }).pop();
    for (let i = 0; i < 3; i++) b.push().t(0, 3.2 + i * 0.3, 0).cyl(1.0 - i * 0.28, 0.98 - i * 0.28, 0.06, shade(P.red, 0.8), 12, { flat: true }).pop();
    b.push().t(0, 4.3, 0).sphere(0.14, P.sun, 8, 6).pop();
    // axle housing to hub at (0,3.2,0.9)
    b.push().t(0, 3.2, 0.62).rx(Math.PI / 2).cyl(0.18, 0.2, 0.5, P.dwood, 10).pop();
    door(b, 0, 1.25, 0.75, 1.2, P.dwood, P.white);
    windowZ(b, 0, 2.05, 1.06, 0.4, 0.4, P.white, P.teal);
    windowX(b, 1.22, 1.1, 0, 1, 0.38, 0.38);
    windowX(b, -1.22, 1.1, 0, -1, 0.38, 0.38);
    for (const x of [-0.75, 0.75]) b.push().t(x, 0.25, 1.25).ico(0.22, P.leaf, 1, { wobble: 0.1 }).pop();
    signBoard(b, 0.75, 0.95, 1.08, 0.5, 0.25);
  },

  mill_sails(b) { // hub at origin, sails in XY plane, ~3.2 m diameter
    b.push().rx(Math.PI / 2).cyl(0.22, 0.22, 0.2, P.dwood, 12).pop();
    b.push().t(0, 0, 0.12).sphere(0.15, P.sun, 10, 6).pop();
    for (let i = 0; i < 4; i++) {
      b.push().rz(i * Math.PI / 2 + Math.PI / 4);
      b.push().t(0, 0.85, 0).box(0.1, 1.7, 0.08, P.dwood, 0.02).pop();
      b.push().t(0.2, 1.0, -0.02).box(0.36, 1.2, 0.03, i % 2 ? P.cream : 0xf7e2c0, 0.01).pop();
      for (let k = 0; k < 4; k++) b.push().t(0.2, 0.5 + k * 0.33, 0.01).box(0.4, 0.035, 0.04, P.wood).pop();
      b.push().t(0.39, 1.0, 0).box(0.04, 1.24, 0.05, P.wood).pop();
      b.pop();
    }
  },

  bakery(b) {
    const W = 3, D = 2.4;
    base(b, W, D);
    walls(b, W, 1.6, D, P.cream, P.dwood);
    roof(b, W + 0.3, D + 0.5, 1.1, 0xd9773f, 1.76, 5, 6);
    chimney(b, 0.9, 2.2, -0.4, 0xc97a5a);
    door(b, -0.6, D / 2, 0.75, 1.3, P.red, P.white);
    windowZ(b, 0.65, 1.05, D / 2, 0.85, 0.55, P.white);
    // striped mini awning over window
    for (let i = 0; i < 6; i++) b.push().t(0.65 - 0.5 + i * 0.2 + 0.1 - 0.1, 1.55, D / 2 + 0.22).rx(0.5).box(0.2, 0.04, 0.4, i % 2 ? P.cream : P.red, 0.01).pop();
    flowerBox(b, 0.65, 0.66, D / 2 + 0.13, 0.9);
    signBoard(b, -0.6, 1.78, D / 2 + 0.06, 0.9, 0.3, P.cream, P.red);
    // bread shape on sign
    b.push().t(-0.6, 1.78, D / 2 + 0.12).s(1, 0.6, 0.4).sphere(0.12, 0xd99a4e, 8, 5).pop();
    windowX(b, W / 2, 1.05, 0, 1, 0.5, 0.45);
    windowX(b, -W / 2, 1.05, 0, -1, 0.5, 0.45);
  },

  dairy(b) {
    const W = 3, D = 2.4;
    base(b, W, D);
    walls(b, W, 1.6, D, P.white, P.sky);
    for (let i = 0; i < 4; i++) b.push().t(-1.2 + i * 0.8, 1.68, D / 2 + 0.05).box(0.4, 0.12, 0.03, 0x4f8fd6).pop();
    roof(b, W + 0.3, D + 0.5, 1.1, 0x4f8fd6, 1.76, 5, 6);
    door(b, -0.65, D / 2, 0.75, 1.3, P.sky, P.white);
    windowZ(b, 0.5, 1.05, D / 2, 0.6, 0.5, P.sky);
    flowerBox(b, 0.5, 0.7, D / 2 + 0.13, 0.7);
    signBoard(b, 0, 2.3, D / 2 - 0.15, 0.9, 0.28, P.white, P.sky);
    // milk tanks on the right side
    for (const [z, h] of [[0.5, 1.6], [-0.5, 1.4]]) {
      b.push().t(W / 2 + 0.55, 0.1, z).cyl(0.45, 0.45, 0.2, P.stone, 10).pop();
      b.push().t(W / 2 + 0.55, 0.2 + h / 2, z).cyl(0.4, 0.4, h, 0xe9eef2, 14).pop();
      b.push().t(W / 2 + 0.55, 0.2 + h + 0.1, z).sphere(0.4, 0xe9eef2, 14, 6, { cut: 0.5 }).pop();
      b.push().t(W / 2 + 0.55, 0.2 + h * 0.6, z).cyl(0.41, 0.41, 0.1, P.sky, 14).pop();
    }
    b.push().t(W / 2 + 0.1, 1.0, 0).box(0.3, 0.1, 0.1, P.stone).pop();
  },

  jam_kitchen(b) {
    const W = 3, D = 2.4;
    base(b, W, D);
    walls(b, W, 1.6, D, 0xffe1e6, P.wood);
    roof(b, W + 0.3, D + 0.5, 1.1, 0xe2577a, 1.76, 5, 6);
    chimney(b, -0.9, 2.2, -0.4, P.stone);
    door(b, 0.6, D / 2, 0.75, 1.3, P.pink, P.white);
    windowZ(b, -0.6, 1.05, D / 2, 0.65, 0.5, P.white, P.pink);
    flowerBox(b, -0.6, 0.7, D / 2 + 0.13, 0.75);
    signBoard(b, 0.6, 1.78, D / 2 + 0.06, 0.8, 0.28, P.cream, P.pink);
    // jam jar on sign
    b.push().t(0.6, 1.78, D / 2 + 0.12).cyl(0.07, 0.07, 0.14, 0xd13a5a, 8).pop();
    b.push().t(0.6, 1.88, D / 2 + 0.12).cyl(0.08, 0.08, 0.05, P.white, 8).pop();
    // heart vents on gable
    windowX(b, W / 2, 1.05, 0, 1, 0.5, 0.45);
    windowX(b, -W / 2, 1.05, 0, -1, 0.5, 0.45);
    // strawberry bushes
    for (const x of [-1.3, 1.3]) {
      b.push().t(x, 0.25, D / 2 + 0.4).ico(0.25, P.dleaf, 1, { wobble: 0.1 }).pop();
      b.push().t(x + 0.1, 0.35, D / 2 + 0.6).sphere(0.06, 0xe23b4e, 6, 4).pop();
      b.push().t(x - 0.12, 0.3, D / 2 + 0.58).sphere(0.06, 0xe23b4e, 6, 4).pop();
    }
  },

  dhenki(b) { // open thatched shed; the pounding beam in front is its own model so it can move
    const STRAW = 0xe2b35a, MUD = 0xd9a878, BAM = 0xd8b25a;
    b.push().t(0, 0.06, 0).box(3.3, 0.12, 3.1, MUD, 0.05).pop();
    b.push().t(0, 0.13, 0.75).box(3.0, 0.03, 1.2, 0xe6bd90, 0.01).pop();
    for (const x of [-1.4, 1.4]) for (const z of [-1.3, 0.1]) b.push().t(x, 1.0, z).cyl(0.07, 0.06, 1.9, BAM, 7).pop();
    b.push().t(0, 0.75, -1.3).box(2.8, 1.25, 0.08, 0xe9cf96, 0.02).pop(); // woven back wall
    for (let i = 0; i < 6; i++) b.push().t(-1.2 + i * 0.48, 0.75, -1.25).box(0.05, 1.25, 0.05, BAM).pop();
    b.push().t(0, 0, -0.6); roof(b, 3.5, 2.1, 0.85, STRAW, 1.9, 4, 9); b.pop();
    // fork that carries the beam (pivot at 0.25, 0.62, 0.75)
    for (const z of [0.52, 0.98]) b.push().t(0.25, 0.42, z).box(0.14, 0.6, 0.12, P.dwood, 0.03).pop();
    b.push().t(0.25, 0.62, 0.75).rx(Math.PI / 2).cyl(0.045, 0.045, 0.6, P.wood, 7).pop();
    // mortar with rice in it
    b.push().t(-1.08, 0.17, 0.75).cyl(0.26, 0.3, 0.14, P.stone, 12).pop();
    b.push().t(-1.08, 0.245, 0.75).disc(0.19, 0xfff6dc, 12).pop();
    // sacks, a clay jar and a winnowing tray
    for (const [x, z, s] of [[-0.9, -0.75, 1], [-0.45, -0.9, 0.85]]) b.push().t(x, 0.35 * s, z).s(0.9 * s, 1.1 * s, 0.8 * s).sphere(0.3, 0xe8d3a0, 9, 6).pop();
    b.push().t(0.85, 0.12, -0.8).lathe([[0.16, 0], [0.3, 0.2], [0.28, 0.4], [0.14, 0.52], [0.19, 0.6]], 0xb8643c, 12).pop();
    b.push().t(1.3, 0.16, 1.25).cyl(0.24, 0.28, 0.06, P.wood, 12).pop();
    b.push().t(1.3, 0.19, 1.25).s(1, 0.35, 1).sphere(0.23, 0xdda43a, 10, 4, { cut: 0.5 }).pop();
  },
  dhenki_beam(b) { // pivot at the origin, pestle at -X, foot board at +X
    b.push().t(-0.12, 0, 0).box(2.6, 0.17, 0.2, P.wood, 0.05).pop();
    b.push().t(-1.33, -0.17, 0).cyl(0.075, 0.085, 0.46, P.dwood, 8).pop();
    b.push().t(-1.33, -0.38, 0).cyl(0.09, 0.09, 0.07, P.stone, 8).pop();
    b.push().t(1.02, 0.1, 0).box(0.4, 0.05, 0.3, P.dwood, 0.02).pop();
    for (const x of [-0.8, 0.5]) b.push().t(x, 0, 0).box(0.07, 0.19, 0.22, P.red, 0.01).pop();
  },

  pitha_kitchen: pithaHouse(0xd98f5c, P.teal, 'bhapa'),
  patishapta_kitchen: pithaHouse(0xe3b27a, P.red, 'pan'),
  chitoi_kitchen: pithaHouse(0xb9c99a, 0x4a86c5, 'milk'),

  helper_hut(b) { // thatched helper cottage ~2.5 m
    b.push().t(0, 0.08, 0).cyl(1.15, 1.2, 0.16, P.stone, 12, { flat: true }).pop();
    b.push().t(0, 0.16, 0).lathe([[1.0, 0], [1.0, 0.9], [0.95, 1.1]], 0xf0d59a, 12, { flat: true }).pop();
    // thatched dome roof (layers)
    b.push().t(0, 1.2, 0).cyl(1.3, 1.0, 0.35, 0xd8a64a, 12, { flat: true }).pop();
    b.push().t(0, 1.5, 0).cyl(1.05, 0.7, 0.35, 0xe2b35a, 12, { flat: true }).pop();
    b.push().t(0, 1.8, 0).cyl(0.75, 0.35, 0.35, 0xd8a64a, 12, { flat: true }).pop();
    b.push().t(0, 2.07, 0).cone(0.36, 0.3, 0xe2b35a, 12, { flat: true }).pop();
    b.push().t(0, 2.27, 0).sphere(0.1, P.orange, 8, 6).pop();
    chimney(b, 0.55, 1.6, -0.3, P.stone);
    // round-top door
    b.push().t(0, 0.0, 0.98);
    b.push().t(0, 0.55, 0.04).box(0.62, 0.75, 0.06, P.orange, 0.03).pop();
    b.push().t(0, 0.92, 0.04).rx(Math.PI / 2).cyl(0.31, 0.31, 0.06, P.orange, 12).pop();
    b.push().t(0.18, 0.55, 0.09).sphere(0.04, P.sun, 6, 4).pop();
    b.pop();
    b.push().t(0, 0.08, 1.25).box(0.8, 0.1, 0.4, P.stone, 0.03).pop();
    for (const s of [-1, 1]) {
      b.push().t(s * 0.62, 0.75, 0.8).ry(s * -0.65).t(0, 0, 0.02).rx(Math.PI / 2).cyl(0.17, 0.17, 0.06, P.white, 10).pop();
      b.push().t(s * 0.62, 0.75, 0.8).ry(s * -0.65).t(0, 0, 0.05).rx(Math.PI / 2).cyl(0.13, 0.13, 0.04, P.glass, 10).pop();
    }
    signBoard(b, 0.75, 0.45, 1.0, 0.4, 0.22);
    b.push().t(-0.95, 0.2, 0.75).ico(0.22, P.leaf, 1, { wobble: 0.12 }).pop();
    b.push().t(-0.85, 0.35, 0.9).sphere(0.05, P.pink, 6, 4).pop();
  },

  truck(b) { // bullock cart for market orders, ~3.8 m long, faces +X (id kept for old saves)
    const W = P.wood, D = P.dwood, STRAW = 0xe6c47e, OX = 0xf0e6d6, OX2 = 0xcdbfab, DARK = 0x3a2f2a;
    // two big spoked wheels
    for (const sd of [-1, 1]) {
      b.push().t(-0.75, 0.62, sd * 0.78);
      b.push().rx(Math.PI / 2).torus(0.54, 0.075, D, 18, 6).pop();
      for (let i = 0; i < 4; i++) b.push().rz(i * Math.PI / 4).box(0.07, 1.04, 0.06, W, 0.01).pop();
      b.push().rx(Math.PI / 2).cyl(0.13, 0.13, 0.2, D, 10).pop();
      b.pop();
    }
    b.push().t(-0.75, 0.62, 0).rx(Math.PI / 2).cyl(0.06, 0.06, 1.5, D, 8).pop(); // axle
    // bed, side rails and the two long shafts
    b.push().t(-0.75, 0.86, 0).box(2.1, 0.1, 1.3, W, 0.02).pop();
    for (const sd of [-1, 1]) {
      b.push().t(-0.75, 1.05, sd * 0.62).box(2.1, 0.07, 0.07, D, 0.02).pop();
      for (const x of [-1.7, -0.75, 0.2]) b.push().t(x, 0.97, sd * 0.62).box(0.07, 0.2, 0.07, D, 0.01).pop();
      b.push().t(0.85, 0.86, sd * 0.42).box(1.5, 0.07, 0.07, D, 0.02).pop();
    }
    // arched straw cover (chhoi), open at both ends
    const N = 11;
    for (let i = 0; i < N; i++) {
      const g = -1.5 + 3 * i / (N - 1);
      b.push().t(-0.9, 1.05 + Math.cos(g) * 0.8, Math.sin(g) * 0.64).rx(g).box(1.5, 0.06, 0.25, i % 2 ? STRAW : shade(STRAW, 0.92), 0.01).pop();
      for (const x of [-1.64, -0.16]) b.push().t(x, 1.07 + Math.cos(g) * 0.82, Math.sin(g) * 0.66).rx(g).box(0.06, 0.07, 0.26, 0xd94040, 0.01).pop();
    }
    // load: a crate, a sack and a clay pot
    b.push().t(-0.7, 1.12, -0.25).box(0.5, 0.42, 0.5, D, 0.03).pop();
    b.push().t(-1.2, 1.15, 0.22).s(1, 1.15, 1).sphere(0.24, P.cream, 10, 8).pop();
    b.push().t(0.02, 1.08, 0.28).sphere(0.17, 0xb8633a, 10, 8).pop();
    b.push().t(0.02, 1.24, 0.28).cyl(0.08, 0.11, 0.07, 0xb8633a, 10).pop();
    // the bullock
    for (const x of [0.82, 1.4]) for (const z of [-0.17, 0.17]) {
      b.push().t(x, 0.3, z).cyl(0.07, 0.09, 0.5, OX, 8).pop();
      b.push().t(x, 0.05, z).cyl(0.08, 0.08, 0.1, DARK, 8).pop();
    }
    b.push().t(1.1, 0.76, 0).s(1.55, 1, 0.95).sphere(0.34, OX, 14, 10).pop();
    b.push().t(1.36, 1.06, 0).s(1.1, 0.9, 0.8).sphere(0.17, OX, 10, 8).pop();   // hump
    b.push().t(1.55, 0.92, 0).rz(-0.7).s(1, 1, 0.8).capsule(0.17, 0.2, OX, 10).pop(); // neck
    b.push().t(1.74, 1.08, 0).s(1.15, 1, 0.95).sphere(0.19, OX, 12, 8).pop();   // head
    b.push().t(1.93, 1.0, 0).s(1, 0.8, 1).sphere(0.11, OX2, 10, 8).pop();       // muzzle
    for (const sd of [-1, 1]) {
      b.push().t(1.7, 1.33, sd * 0.13).rx(sd * 0.35).cone(0.045, 0.28, 0x6b5a4a, 8).pop();
      b.push().t(1.66, 1.12, sd * 0.23).s(0.6, 0.6, 1.3).sphere(0.08, OX2, 8, 6).pop();
      b.push().t(1.87, 1.13, sd * 0.13).sphere(0.03, 0x2b2b3a, 6, 4).pop();
    }
    b.push().t(1.5, 1.1, 0).box(0.09, 0.09, 1.1, D, 0.02).pop();                // yoke
    b.push().t(1.6, 0.78, 0).sphere(0.07, P.sun, 8, 6).pop();                   // bell
    b.push().t(0.56, 0.68, 0).rz(0.15).cyl(0.025, 0.025, 0.5, OX2, 6).pop();    // tail
    b.push().t(0.6, 0.42, 0).sphere(0.05, DARK, 6, 5).pop();
  },

  pallet(b) { // 1.2 x 1.2 x 0.15
    for (const x of [-0.5, 0, 0.5]) b.push().t(x, 0.04, 0).box(0.14, 0.08, 1.2, P.dwood, 0.02).pop();
    for (let i = 0; i < 5; i++) b.push().t(0, 0.115, -0.5 + i * 0.25).box(1.2, 0.07, 0.2, i % 2 ? P.wood : shade(P.wood, 1.06), 0.02).pop();
  },

  pad(b) { // 2.2 x 2.2, <=0.08 high
    b.push().t(0, 0.02, 0).box(2.2, 0.04, 2.2, shade(P.cream, 0.9), 0.02).pop();
    b.push().t(0, 0.04, 0).box(2.08, 0.04, 2.08, P.cream, 0.02).pop();
    // corner rounding via cylinders? use dashed teal rim
    const n = 5, len = 1.7 / n;
    for (let side = 0; side < 4; side++) {
      b.push().ry(side * Math.PI / 2);
      for (let i = 0; i < n; i++) b.push().t(-0.85 + len * (i + 0.5), 0.065, 0.92).box(len * 0.62, 0.03, 0.12, P.teal, 0.015).pop();
      b.push().t(0.92, 0.065, 0.92).cyl(0.09, 0.09, 0.03, P.teal, 8).pop();
      b.pop();
    }
    // inner plus arrow marker
    b.push().t(0, 0.065, 0).cyl(0.42, 0.42, 0.02, shade(P.teal, 1.2), 20).pop();
    b.push().t(0, 0.075, 0).box(0.42, 0.02, 0.1, P.cream).pop();
    b.push().t(0, 0.075, 0).box(0.1, 0.02, 0.42, P.cream).pop();
  },

  gate(b) { // 4 m arch with blank sign
    for (const s of [-1, 1]) {
      b.push().t(s * 1.9, 0.15, 0).box(0.5, 0.3, 0.5, P.stone, 0.06).pop();
      b.push().t(s * 1.9, 1.6, 0).box(0.28, 2.9, 0.28, P.wood, 0.05).pop();
      b.push().t(s * 1.9, 3.12, 0).sphere(0.2, P.sun, 10, 6).pop();
      b.push().t(s * 1.9, 0.4, 0.3).ico(0.25, P.leaf, 1, { wobble: 0.1 }).pop();
      b.push().t(s * 1.75, 0.55, 0.42).sphere(0.06, P.pink, 6, 4).pop();
    }
    b.push().t(0, 2.85, 0).box(4.1, 0.2, 0.3, P.dwood, 0.05).pop();
    for (let i = 0; i < 7; i++) {
      const x = -1.5 + i * 0.5;
      b.push().t(x, 3.05, 0).ry(0).box(0.5, 0.2, 0.4, i % 2 ? P.red : shade(P.red, 0.88), 0.04).pop();
    }
    signBoard(b, 0, 2.45, 0.08, 2.2, 0.55, P.cream, P.dwood);
    for (const s of [-1, 1]) b.push().t(s * 0.8, 2.75, 0.05).box(0.05, 0.25, 0.05, P.dark).pop();
  },

  mailbox(b) {
    b.push().t(0, 0.5, 0).box(0.1, 1.0, 0.1, P.dwood, 0.02).pop();
    b.push().t(0, 1.08, 0).box(0.32, 0.22, 0.48, P.teal, 0.05).pop();
    b.push().t(0, 1.19, 0).rx(Math.PI / 2).cyl(0.16, 0.16, 0.48, P.teal, 12, {}).pop();
    b.push().t(0, 1.13, 0.245).box(0.26, 0.26, 0.02, shade(P.teal, 0.8), 0.02).pop();
    b.push().t(0.19, 1.25, -0.05).box(0.03, 0.3, 0.05, P.red).pop();
    b.push().t(0.19, 1.37, 0.02).box(0.03, 0.1, 0.14, P.red).pop();
    b.push().t(0, 0.1, 0.1).ico(0.12, P.leaf, 1, { wobble: 0.1 }).pop();
  },

  signpost(b) {
    b.push().t(0, 0.8, 0).box(0.12, 1.6, 0.12, P.dwood, 0.03).pop();
    b.push().t(0, 1.66, 0).cone(0.11, 0.14, P.dwood, 4, { flat: true }).pop();
    const arrow = (y, dir, col) => {
      b.push().t(dir * 0.32, y, 0.08).s(dir, 1, 1);
      b.push().t(-0.05, 0, 0).box(0.55, 0.2, 0.06, col, 0.02).pop();
      b.push().t(0.24, 0, 0).rz(Math.PI / 4).box(0.14, 0.14, 0.06, col, 0.01).pop();
      b.pop();
    };
    arrow(1.35, 1, P.cream);
    arrow(1.05, -1, 0xf3e0b0);
    b.push().t(0, 0.05, 0).box(0.3, 0.1, 0.3, P.stone, 0.03).pop();
  },
};

export { P as PALETTE, shade, roof, windowZ, windowX, door, flowerBox, chimney, base };
