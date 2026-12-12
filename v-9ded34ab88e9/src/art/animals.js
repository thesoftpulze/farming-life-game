// Farm animals: chicken, cow, sheep (rigs). Front faces +Z, left = -X.
const EYE = 0x2b2b3a, HI = 0xffffff, CHEEK = 0xff9fb0;

function eyes(b, x, y, z, r = 0.035) {
  for (const sx of [-1, 1]) {
    b.push().t(sx * x, y, z).s(1, 1.15, 0.8).sphere(r, EYE, 8, 6).pop();
    b.push().t(sx * x - r * 0.3, y + r * 0.4, z + r * 0.7).sphere(r * 0.35, HI, 6, 4).pop();
  }
}
function cheeks(b, x, y, z, r = 0.04) {
  for (const sx of [-1, 1]) b.push().t(sx * x, y, z).s(1, 0.6, 0.5).sphere(r, CHEEK, 8, 5).pop();
}
// point on ellipsoid surface (semi-axes a,b,c) in direction d, scaled by k
function surf(a, bb, c, d, k = 0.97) {
  const l = Math.hypot(...d);
  return [a * d[0] / l * k, bb * d[1] / l * k, c * d[2] / l * k];
}

// ---------------- chicken ----------------
const CW = 0xfafafa, CRED = 0xe8483c, CORA = 0xff9f43;
const chickenLeg = b => {
  b.push().t(0, -0.06, 0).cyl(0.016, 0.018, 0.12, CORA, 6).pop();
  for (const a of [-0.5, 0, 0.5]) b.push().t(0, -0.115, 0.02).ry(a).t(0, 0, 0.03).box(0.022, 0.015, 0.07, CORA, 0.006).pop();
};
const chicken = {
  scale: 1.3,
  parts: {
    body: { pivot: [0, 0.13, 0], build: b => {
      b.push().t(0, 0.13, -0.01).s(0.26, 0.24, 0.3).sphere(0.5, CW, 14, 10).pop();
      b.push().t(0, 0.2, -0.13).rx(-0.7).s(0.16, 0.2, 0.12).sphere(0.5, CW, 10, 8).pop(); // tail puff base
    } },
    tail: { parent: 'body', pivot: [0, 0.24, -0.16], build: b => {
      for (const [x, a] of [[-0.03, -0.25], [0, 0], [0.03, 0.25]])
        b.push().t(x, 0.04, -0.02).rz(a).rx(-0.5).s(0.05, 0.12, 0.04).sphere(0.5, CW, 8, 6).pop();
    } },
    wingL: { parent: 'body', pivot: [-0.125, 0.15, 0], build: b => b.push().t(0, -0.01, -0.01).rx(-0.3).s(0.05, 0.13, 0.17).sphere(0.5, 0xeeeae2, 10, 7).pop() },
    wingR: { parent: 'body', pivot: [0.125, 0.15, 0], build: b => b.push().t(0, -0.01, -0.01).rx(-0.3).s(0.05, 0.13, 0.17).sphere(0.5, 0xeeeae2, 10, 7).pop() },
    head: { parent: 'body', pivot: [0, 0.23, 0.09], build: b => {
      b.push().t(0, 0.08, 0.02).sphere(0.095, CW, 14, 10).pop();
      for (const [z, y, r] of [[-0.02, 0.17, 0.03], [0.015, 0.185, 0.035], [0.05, 0.17, 0.028]]) b.push().t(0, y, z).s(0.6, 1, 1).sphere(r, CRED, 8, 6).pop();
      b.push().t(0, 0.075, 0.12).rx(Math.PI / 2).cyl(0.03, 0.002, 0.06, CORA, 8).pop();
      b.push().t(0, 0.025, 0.1).s(0.6, 1, 0.6).sphere(0.025, CRED, 8, 6).pop(); // wattle
      eyes(b, 0.05, 0.1, 0.085, 0.02);
      cheeks(b, 0.07, 0.065, 0.07, 0.022);
    } },
    legL: { parent: 'body', pivot: [-0.05, 0.02, 0.01], build: chickenLeg },
    legR: { parent: 'body', pivot: [0.05, 0.02, 0.01], build: chickenLeg },
  },
};

// ---------------- cow ----------------
const COW = 0xfafafa, PATCH = 0x6b4a3a, PATCH2 = 0x3a3036, PINK = 0xffb3c1, HORN = 0xfff3d6, HOOF = 0x5a4a44;
const cowLeg = b => {
  b.push().t(0, -0.16, 0).cyl(0.075, 0.085, 0.3, COW, 10).pop();
  b.push().t(0, -0.36, 0).cyl(0.08, 0.075, 0.1, HOOF, 10).pop();
};
const cow = {
  parts: {
    body: { pivot: [0, 0.42, 0], build: b => {
      const A = 0.43, B = 0.36, C = 0.62, Y = 0.28;
      b.push().t(0, Y, 0).s(A, B, C).sphere(1, COW, 18, 12).pop();
      const patches = [[[1, 0.6, 0.3], 0.2, PATCH], [[-1, 0.3, -0.4], 0.23, PATCH], [[0.4, 1, -0.6], 0.17, PATCH2], [[-0.6, 0.9, 0.5], 0.13, PATCH2], [[1, -0.1, -0.7], 0.14, PATCH2]];
      for (const [d, r, c] of patches) {
        const p = surf(A, B, C, d, 0.985);
        const n = [p[0] / (A * A), p[1] / (B * B), p[2] / (C * C)], nl = Math.hypot(...n);
        b.push().t(p[0], Y + p[1], p[2]).ry(Math.atan2(n[0], n[2])).rx(-Math.asin(n[1] / nl)).s(1.1, 0.9, 0.22).sphere(r * 1.1, c, 12, 8).pop();
      }
      // udder
      b.push().t(0, Y - 0.32, -0.3).s(1, 0.7, 1).sphere(0.12, PINK, 10, 7).pop();
    } },
    tail: { parent: 'body', pivot: [0, 0.48, -0.58], build: b => {
      b.tube([[0, 0, 0], [0, -0.1, -0.06], [0, -0.3, -0.07]], 0.022, COW, 6);
      b.push().t(0, -0.33, -0.07).s(1, 1.4, 1).sphere(0.045, PATCH2, 8, 6).pop();
    } },
    head: { parent: 'body', pivot: [0, 0.46, 0.55], build: b => {
      b.push().t(0, 0.06, 0.08).s(1, 0.95, 0.95).sphere(0.25, COW, 16, 12).pop();
      b.push().t(0.08, 0.18, 0.06).s(1, 0.6, 1).sphere(0.12, PATCH, 10, 7).pop(); // eye patch
      b.push().t(0, -0.05, 0.27).s(1.25, 0.8, 0.7).sphere(0.15, PINK, 14, 9).pop(); // snout
      for (const sx of [-1, 1]) b.push().t(sx * 0.055, -0.03, 0.37).s(1, 1.3, 0.5).sphere(0.022, 0xc9707f, 6, 4).pop();
      for (const sx of [-1, 1]) b.push().t(sx * 0.12, 0.28, 0.02).rz(-sx * 0.5).cyl(0.035, 0.018, 0.1, HORN, 8).pop();
      eyes(b, 0.095, 0.12, 0.28, 0.035);
    } },
    earL: { parent: 'head', pivot: [-0.22, 0.17, 0.04], build: b => b.push().rz(0.4).t(-0.07, 0, 0).s(1, 0.5, 0.7).sphere(0.08, COW, 10, 6).pop().push().rz(0.4).t(-0.075, 0, 0.02).s(0.8, 0.35, 0.35).sphere(0.07, PINK, 8, 5).pop() },
    earR: { parent: 'head', pivot: [0.22, 0.17, 0.04], build: b => b.push().rz(-0.4).t(0.07, 0, 0).s(1, 0.5, 0.7).sphere(0.08, COW, 10, 6).pop().push().rz(-0.4).t(0.075, 0, 0.02).s(0.8, 0.35, 0.35).sphere(0.07, PINK, 8, 5).pop() },
    leg1: { parent: 'body', pivot: [-0.2, 0.0, 0.34], build: cowLeg },
    leg2: { parent: 'body', pivot: [0.2, 0.0, 0.34], build: cowLeg },
    leg3: { parent: 'body', pivot: [-0.2, 0.0, -0.34], build: cowLeg },
    leg4: { parent: 'body', pivot: [0.2, 0.0, -0.34], build: cowLeg },
  },
};

// ---------------- sheep ----------------
const WOOL = 0xfff3d6, WOOL2 = 0xf6e8c8, FACE = 0x3d3440, SLEG = 0x3d3440;
const sheepLeg = b => {
  b.push().t(0, -0.12, 0).cyl(0.045, 0.05, 0.24, SLEG, 8).pop();
};
const sheep = {
  parts: {
    body: { pivot: [0, 0.26, 0], build: b => {
      b.push().t(0, 0.24, 0).s(1, 0.85, 1.2).ico(0.3, WOOL, 1, { flat: true }).pop();
      const puffs = [[0.22, 0.36, 0.12], [-0.22, 0.36, 0.1], [0.24, 0.3, -0.18], [-0.23, 0.3, -0.2], [0, 0.46, 0.05], [0.1, 0.44, -0.2], [-0.12, 0.45, -0.12], [0, 0.4, 0.28], [0, 0.3, -0.34], [0.26, 0.16, 0], [-0.26, 0.16, 0.02], [0.15, 0.48, 0.15], [-0.14, 0.5, 0.18]];
      puffs.forEach(([x, y, z], i) => b.push().t(x, y, z).ry(i).ico(0.13 + (i % 3) * 0.015, i % 2 ? WOOL : WOOL2, 1, { flat: true, wobble: 0.08 }).pop());
    } },
    tail: { parent: 'body', pivot: [0, 0.3, -0.38], build: b => b.push().ico(0.07, WOOL, 1, { flat: true }).pop() },
    head: { parent: 'body', pivot: [0, 0.38, 0.32], build: b => {
      b.push().t(0, 0.0, 0.08).s(0.9, 1, 1).sphere(0.15, FACE, 14, 10).pop();
      b.push().t(0, -0.05, 0.2).s(1.1, 0.8, 0.8).sphere(0.08, 0x4b414f, 10, 7).pop();
      // wool tuft on top
      for (const [x, y, z, r] of [[0, 0.13, 0.04, 0.09], [-0.07, 0.11, 0.0, 0.07], [0.07, 0.11, 0.0, 0.07], [0, 0.12, 0.11, 0.06]])
        b.push().t(x, y, z).ico(r, WOOL, 1, { flat: true }).pop();
      eyes(b, 0.06, 0.03, 0.2, 0.03);
      // eye whites so they read on dark face
      for (const sx of [-1, 1]) b.push().t(sx * 0.06, 0.03, 0.19).s(1, 1.15, 0.6).sphere(0.042, 0xffffff, 8, 6).pop();
      cheeks(b, 0.1, -0.03, 0.17, 0.03);
    } },
    earL: { parent: 'head', pivot: [-0.13, 0.04, 0.06], build: b => b.push().rz(0.5).t(-0.07, 0, 0).s(1, 0.45, 0.6).sphere(0.075, FACE, 10, 6).pop() },
    earR: { parent: 'head', pivot: [0.13, 0.04, 0.06], build: b => b.push().rz(-0.5).t(0.07, 0, 0).s(1, 0.45, 0.6).sphere(0.075, FACE, 10, 6).pop() },
    leg1: { parent: 'body', pivot: [-0.13, 0.04, 0.17], build: sheepLeg },
    leg2: { parent: 'body', pivot: [0.13, 0.04, 0.17], build: sheepLeg },
    leg3: { parent: 'body', pivot: [-0.13, 0.04, -0.19], build: sheepLeg },
    leg4: { parent: 'body', pivot: [0.13, 0.04, -0.19], build: sheepLeg },
  },
};

export const rigs = { chicken, cow, sheep };
