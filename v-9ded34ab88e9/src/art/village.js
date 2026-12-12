// Village life models: your house (3 steps), school, big wheel, ghat, date palms, pets, festival things.
import { PALETTE as P, shade, roof, windowZ, windowX, door, flowerBox, base } from './buildings.js';
const TAU = Math.PI * 2, POT = 0xb8643c;

function jar(b, x, z, k = 1) { b.push().t(x, 0, z).s(k, k, k).lathe([[0.13, 0], [0.25, 0.16], [0.22, 0.32], [0.11, 0.42], [0.15, 0.5]], POT, 12).pop(); }
function palm(b, x, z, h, lean) {
  b.tube([[x, 0, z], [x + lean * 0.3, h * 0.5, z], [x + lean, h, z]], 0.13, 0x9b7348, 7);
  for (let i = 1; i < 6; i++) b.push().t(x + lean * (i / 6) ** 1.6, h * i / 6, z).cyl(0.16, 0.14, 0.07, 0x7a5836, 7).pop();
  const X = x + lean;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU, c = Math.cos(a), s = Math.sin(a);
    b.tube([[X, h, z], [X + c * 0.55, h + 0.35, z + s * 0.55], [X + c * 1.1, h + 0.05, z + s * 1.1]], 0.025, P.dleaf, 4);
    for (let k = 1; k < 4; k++) b.push().t(X + c * k * 0.3, h + 0.36 - Math.abs(k - 1.7) * 0.11, z + s * k * 0.3).ry(-a).s(1, 0.12, 2.4 - k * 0.4).sphere(0.13, i % 2 ? P.leaf : P.dleaf, 5, 3).pop();
  }
  // the pot that collects the juice
  b.push().t(x + lean * 0.8, h - 0.45, z + 0.22).lathe([[0, 0], [0.1, 0.02], [0.14, 0.1], [0.08, 0.2], [0.1, 0.24]], POT, 10).pop();
}

export const models = {
  date_palm(b) {
    b.push().t(0, 0.03, -0.3).s(1, 0.1, 0.7).sphere(1.5, 0x9a7a48, 14, 4, { cut: 0.5 }).pop();
    palm(b, -0.95, -0.5, 2.7, -0.25); palm(b, 0.85, -0.7, 3.1, 0.3); palm(b, 0.05, 0.25, 2.2, 0.1);
    // bamboo ladder and waiting pots
    for (const s of [-0.14, 0.14]) b.push().t(0.95 + s, 1.0, -0.35).rx(-0.16).cyl(0.03, 0.03, 2.0, 0xd8b25a, 5).pop();
    for (let i = 0; i < 6; i++) b.push().t(0.95, 0.3 + i * 0.3, -0.24 - i * 0.048).box(0.3, 0.04, 0.04, 0xd8b25a).pop();
    jar(b, -0.75, 0.85, 0.8); jar(b, -1.2, 0.7, 0.65);
  },

  // ---------- your house ----------
  home_1(b) { // mud walls, thatched roof
    base(b, 3.6, 2.6, 0xc98a5e);
    b.push().t(0, 0.95, -0.2).box(3.2, 1.6, 2.0, 0xd9a06b, 0.1).pop();
    b.push().t(0, 0.3, -0.2).box(3.26, 0.3, 2.06, 0xb87848, 0.06).pop();
    b.push().t(0, 0, -0.2); roof(b, 3.9, 2.9, 1.35, 0xd8a64a, 1.72, 5, 10); b.pop();
    door(b, 0, 0.8, 0.8, 1.25, P.dwood, P.cream);
    for (const x of [-1.05, 1.05]) windowZ(b, x, 1.0, 0.8, 0.5, 0.45, P.cream, P.wood);
    jar(b, 1.5, 1.05, 0.8);
    b.push().t(-1.25, 0.32, 1.05).box(0.8, 0.07, 0.35, P.wood, 0.02).pop();
    for (const x of [-1.55, -0.95]) b.push().t(x, 0.2, 1.05).box(0.07, 0.25, 0.3, P.dwood).pop();
  },
  home_2(b) { // blue tin house with a veranda
    const TIN = 0x5aa9c8;
    base(b, 4.2, 3.2, 0xb8b2a7);
    b.push().t(0, 1.05, -0.45).box(3.8, 1.8, 2.1, TIN, 0.04).pop();
    for (let i = 0; i < 16; i++) b.push().t(-1.8 + i * 0.24, 1.05, 0.61).box(0.07, 1.7, 0.04, shade(TIN, i % 2 ? 1.15 : 0.88), 0.01).pop();
    b.push().t(0, 0, -0.45); roof(b, 4.3, 2.7, 1.1, 0xc7543f, 1.95, 3, 14); b.pop();
    // veranda roof and posts
    b.push().t(0, 1.82, 1.1).rx(0.22).box(4.3, 0.07, 1.15, 0xd96a52, 0.02).pop();
    for (const x of [-1.95, -0.65, 0.65, 1.95]) b.push().t(x, 0.95, 1.5).box(0.1, 1.55, 0.1, P.cream, 0.02).pop();
    for (const x of [-1.3, 1.3]) b.push().t(x, 0.55, 1.5).box(1.2, 0.07, 0.06, P.cream).pop();
    door(b, 0, 0.64, 0.85, 1.4, 0x2f7d4f, P.cream);
    for (const x of [-1.2, 1.2]) windowZ(b, x, 1.15, 0.64, 0.6, 0.5, P.cream, 0x2f7d4f);
    for (const x of [-1.5, 1.5]) jar(b, x, 1.15, 0.6);
  },
  home_3(b) { // two-storey brick house with a balcony and a roof garden
    const W = 4.2, C = 0xfff0d0;
    base(b, 4.6, 3.4, P.stone);
    b.push().t(0, 1.06, -0.3).box(W, 1.8, 2.5, C, 0.05).pop();
    b.push().t(0, 2.86, -0.3).box(W, 1.7, 2.5, 0xffe3b0, 0.05).pop();
    for (const y of [1.98, 3.74]) b.push().t(0, y, -0.3).box(W + 0.3, 0.14, 2.8, 0xc7543f, 0.03).pop();
    for (const x of [-W / 2, W / 2]) for (let i = 0; i < 12; i++) b.push().t(x, 0.3 + i * 0.29, 0.95).box(i % 2 ? 0.34 : 0.22, 0.2, 0.08, 0xc97a5a, 0.02).pop(); // brick corners
    door(b, 0, 0.96, 0.9, 1.4, 0x8a4a30, P.white);
    for (const x of [-1.3, 1.3]) { windowZ(b, x, 1.15, 0.95, 0.65, 0.65, P.white, P.teal); flowerBox(b, x, 0.72, 1.08, 0.8); windowZ(b, x, 2.95, 0.95, 0.65, 0.65, P.white, P.teal); }
    windowZ(b, 0, 2.85, 0.95, 0.7, 1.1, P.white);
    for (const s of [-1, 1]) windowX(b, s * W / 2, 2.95, -0.3, s, 0.6, 0.6);
    // balcony
    b.push().t(0, 2.08, 1.25).box(1.9, 0.1, 0.75, P.white, 0.03).pop();
    b.push().t(0, 2.62, 1.58).box(1.9, 0.07, 0.07, P.dwood).pop();
    for (let i = 0; i < 7; i++) b.push().t(-0.9 + i * 0.3, 2.36, 1.58).cyl(0.03, 0.03, 0.5, P.white, 6).pop();
    // roof railing, water tank and plants
    for (const x of [-2.05, 2.05]) b.push().t(x, 4.0, -0.3).box(0.1, 0.4, 2.6, P.white, 0.02).pop();
    for (const z of [0.98, -1.58]) b.push().t(0, 4.0, z).box(W, 0.4, 0.1, P.white, 0.02).pop();
    b.push().t(-1.3, 4.2, -0.8).cyl(0.42, 0.42, 0.8, 0x3a3a44, 12).pop();
    for (const [x, z] of [[0.6, 0.3], [1.2, 0.1], [1.5, -0.6]]) { b.push().t(x, 3.95, z).cyl(0.18, 0.13, 0.28, POT, 9).pop(); b.push().t(x, 4.25, z).ico(0.26, P.leaf, 1, { wobble: 0.12 }).pop(); b.push().t(x + 0.1, 4.42, z + 0.12).sphere(0.07, P.pink, 6, 4).pop(); }
  },

  school(b) { // long yellow village school with a flag
    const W = 5;
    base(b, W, 2.8, 0xc98a5e);
    b.push().t(0, 1.0, -0.3).box(W - 0.2, 1.7, 1.9, 0xffd98a, 0.05).pop();
    b.push().t(0, 0.38, -0.3).box(W - 0.14, 0.4, 1.96, 0xd9764a, 0.03).pop();
    b.push().t(0, 0, -0.3); roof(b, W + 0.2, 2.6, 1.05, 0xc7543f, 1.86, 4, 10); b.pop();
    door(b, 0, 0.66, 0.9, 1.3, P.teal, P.white);
    for (const x of [-1.8, -1.0, 1.0, 1.8]) windowZ(b, x, 1.15, 0.66, 0.5, 0.5, P.white);
    b.push().t(0, 1.74, 0.82).box(1.7, 0.36, 0.07, 0x2f5d46, 0.03).pop(); // blackboard sign with chalk marks
    for (let i = 0; i < 5; i++) b.push().t(-0.55 + i * 0.27, 1.74, 0.87).box(0.15, i % 2 ? 0.05 : 0.13, 0.02, P.white).pop();
    b.push().t(2.2, 1.9, 1.15).cyl(0.04, 0.035, 3.6, 0xe8e2d4, 7).pop();
    b.push().t(2.2, 3.72, 1.15).sphere(0.07, P.sun, 7, 5).pop();
    b.push().t(1.78, 3.35, 1.15).box(0.8, 0.5, 0.03, 0x0d7a5a).pop();
    b.push().t(1.82, 3.35, 1.15).rx(Math.PI / 2).cyl(0.15, 0.15, 0.045, 0xe0453a, 14).pop();
  },

  ghat(b) { // bamboo landing that reaches over the pond (towards -Z)
    for (let i = 0; i < 11; i++) b.push().t(0, 0.3, 0.35 - i * 0.21).box(1.3, 0.07, 0.18, i % 2 ? 0xd8b25a : 0xc9a24c, 0.02).pop();
    for (const x of [-0.62, 0.62]) for (const z of [0.3, -0.75, -1.75]) { b.push().t(x, 0.35, z).cyl(0.06, 0.06, 0.8, 0xb48a3e, 7).pop(); b.push().t(x, 0.76, z).sphere(0.07, 0xb48a3e, 6, 4).pop(); }
    b.push().t(-0.4, 0.33, 0.1).lathe([[0.14, 0], [0.19, 0.1], [0.12, 0.26]], 0x9b6438, 10).pop(); // fish basket
    b.push().t(0.5, 0.9, -1.2).rx(-0.75).cyl(0.02, 0.012, 1.7, 0x8a5a30, 6).pop();               // rod
  },

  nagordola_frame(b) { // big wheel: the A-frame
    for (const z of [-0.55, 0.55]) for (const s of [-1, 1]) b.push().t(s * 0.75, 1.5, z).rz(s * 0.46).box(0.14, 3.35, 0.14, s > 0 ? P.red : P.teal, 0.03).pop();
    for (const z of [-0.55, 0.55]) b.push().t(0, 0.08, z).box(3.2, 0.16, 0.2, P.dwood, 0.03).pop();
    b.push().t(0, 2.95, 0).rx(Math.PI / 2).cyl(0.12, 0.12, 1.4, P.dwood, 9).pop();
    for (const z of [-0.72, 0.72]) b.push().t(0, 2.95, z).sphere(0.17, P.sun, 8, 6).pop();
  },
  nagordola_wheel(b) { // hub at the origin, turns in the XY plane
    for (const z of [-0.35, 0.35]) {
      b.push().t(0, 0, z).rx(Math.PI / 2).torus(1.95, 0.05, P.red, 24, 5).pop();
      for (let i = 0; i < 4; i++) b.push().t(0, 0, z).rz(i * Math.PI / 4).box(3.9, 0.08, 0.07, i % 2 ? P.sun : P.teal, 0.02).pop();
    }
    for (let i = 0; i < 8; i++) b.push().t(Math.cos(i * TAU / 8) * 1.95, Math.sin(i * TAU / 8) * 1.95, 0).rx(Math.PI / 2).cyl(0.04, 0.04, 0.8, P.dwood, 6).pop();
  },
  nagordola_seat(b) { // hangs below its pin at the origin
    for (const z of [-0.22, 0.22]) b.push().t(0, -0.2, z).box(0.05, 0.42, 0.05, P.dwood).pop();
    b.push().t(0, -0.5, 0).box(0.6, 0.26, 0.56, P.sun, 0.06).pop();
    b.push().t(0, -0.36, 0).box(0.66, 0.06, 0.62, P.red, 0.02).pop();
  },

  kite(b) {
    b.push().rz(Math.PI / 4).box(0.8, 0.8, 0.03, P.red).pop();
    b.push().t(0, 0, 0.02).rz(Math.PI / 4).box(0.42, 0.42, 0.03, P.sun).pop();
    b.push().t(0, -0.72, 0).prism(0.36, 0.28, 0.03, P.teal, { bottom: true }).pop();
    b.tube([[0, -0.6, 0], [0.15, -1.0, 0], [-0.1, -1.4, 0], [0.1, -1.8, 0]], 0.015, P.white, 4);
    for (const [x, y] of [[0.12, -1.0], [-0.08, -1.4], [0.08, -1.75]]) b.push().t(x, y, 0).rz(0.5).box(0.2, 0.08, 0.02, P.pink).pop();
  },
  alpona(b) { // white pattern painted on the ground
    b.push().t(0, 0.012, 0).disc(1.25, 0xd9b98a, 28).pop();
    for (const r of [1.15, 0.72]) b.push().t(0, 0.015, 0).s(1, 0.2, 1).torus(r, 0.035, P.white, 30, 4).pop();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.push().t(Math.cos(a) * 0.93, 0.02, Math.sin(a) * 0.93).ry(-a).s(1.5, 0.14, 0.8).sphere(0.09, i % 2 ? P.red : P.white, 7, 3).pop(); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.push().t(Math.cos(a) * 0.38, 0.02, Math.sin(a) * 0.38).ry(-a).s(2.2, 0.12, 0.9).sphere(0.11, P.white, 8, 3).pop(); }
    b.push().t(0, 0.02, 0).s(1, 0.2, 1).sphere(0.14, P.red, 10, 4).pop();
  },
};

// ---------- pets: front faces +Z ----------
const eyes = (b, x, y, z, r) => { for (const s of [-1, 1]) { b.push().t(s * x, y, z).sphere(r, 0x2b2b3a, 7, 5).pop(); b.push().t(s * x - r * 0.3, y + r * 0.4, z + r * 0.7).sphere(r * 0.35, P.white, 4, 3).pop(); } };
function legs(x, z, col, paw, r, h) {
  const build = b => { b.push().t(0, -h / 2, 0).cyl(r, r * 1.1, h, col, 7).pop(); b.push().t(0, -h + 0.02, r * 0.4).s(1, 0.6, 1.3).sphere(r * 1.2, paw, 7, 4).pop(); };
  return { leg1: { parent: 'body', pivot: [-x, 0, z], build }, leg2: { parent: 'body', pivot: [x, 0, z], build }, leg3: { parent: 'body', pivot: [-x, 0, -z], build }, leg4: { parent: 'body', pivot: [x, 0, -z], build } };
}
const DOG = 0xc98a4b, DOGD = 0x8a5a30, CAT = 0xf2a04a, CATD = 0xd07a2c;
const dogEar = s => b => b.push().t(s * 0.03, -0.06, 0).rz(s * 0.3).s(0.45, 1.2, 0.8).sphere(0.07, DOGD, 8, 5).pop();
const catEar = b => { b.push().t(0, 0.04, 0).cone(0.05, 0.1, CAT, 4).pop(); b.push().t(0, 0.035, 0.018).cone(0.03, 0.07, 0xffb3c1, 4).pop(); };
const duckLeg = b => { b.push().t(0, -0.05, 0).cyl(0.014, 0.014, 0.1, P.orange, 5).pop(); b.push().t(0, -0.105, 0.03).box(0.07, 0.015, 0.09, P.orange, 0.006).pop(); };
export const rigs = {
  dog: { scale: 1.3, parts: {
    body: { pivot: [0, 0.24, 0], build: b => {
      b.push().t(0, 0.06, 0).s(0.8, 0.85, 1.5).sphere(0.17, DOG, 12, 8).pop();
      b.push().t(0, 0.02, 0.12).s(0.75, 0.75, 0.7).sphere(0.16, 0xf6e3c4, 10, 6).pop();
      b.push().t(0, 0.17, 0.2).rx(0.5).torus(0.1, 0.02, P.red, 12, 5).pop();
    } },
    head: { parent: 'body', pivot: [0, 0.2, 0.24], build: b => {
      b.push().t(0, 0.08, 0.03).sphere(0.135, DOG, 12, 9).pop();
      b.push().t(0, 0.04, 0.15).s(0.8, 0.7, 1).sphere(0.075, 0xf6e3c4, 9, 6).pop();
      b.push().t(0, 0.075, 0.225).sphere(0.026, 0x2b2b3a, 6, 4).pop();
      eyes(b, 0.055, 0.12, 0.135, 0.022);
      b.push().t(0.01, -0.01, 0.2).s(0.6, 0.25, 1).sphere(0.035, 0xff7d8a, 6, 3).pop();
    } },
    earL: { parent: 'head', pivot: [-0.1, 0.17, 0.02], build: dogEar(-1) },
    earR: { parent: 'head', pivot: [0.1, 0.17, 0.02], build: dogEar(1) },
    tail: { parent: 'body', pivot: [0, 0.14, -0.22], build: b => b.tube([[0, 0, 0], [0, 0.12, -0.08], [0, 0.22, -0.04]], 0.03, DOGD, 6) },
    ...legs(0.085, 0.14, DOG, 0xf6e3c4, 0.038, 0.24),
  } },
  cat: { scale: 1.25, parts: {
    body: { pivot: [0, 0.2, 0], build: b => {
      b.push().t(0, 0.05, 0).s(0.75, 0.8, 1.5).sphere(0.15, CAT, 12, 8).pop();
      for (const z of [-0.12, 0, 0.1]) b.push().t(0, 0.135, z).s(1.1, 0.35, 0.28).sphere(0.08, CATD, 7, 4).pop();
    } },
    head: { parent: 'body', pivot: [0, 0.14, 0.2], build: b => {
      b.push().t(0, 0.08, 0.02).s(1.1, 0.95, 1).sphere(0.12, CAT, 12, 9).pop();
      b.push().t(0, 0.045, 0.115).s(1.2, 0.7, 0.7).sphere(0.045, P.white, 8, 5).pop();
      b.push().t(0, 0.07, 0.148).sphere(0.013, 0xff7d8a, 5, 3).pop();
      eyes(b, 0.052, 0.1, 0.115, 0.023);
    } },
    earL: { parent: 'head', pivot: [-0.075, 0.16, 0.02], build: catEar },
    earR: { parent: 'head', pivot: [0.075, 0.16, 0.02], build: catEar },
    tail: { parent: 'body', pivot: [0, 0.1, -0.2], build: b => b.tube([[0, 0, 0], [0, 0.14, -0.12], [0, 0.32, -0.08], [0, 0.38, 0]], 0.025, CATD, 6) },
    ...legs(0.07, 0.12, CAT, P.white, 0.03, 0.2),
  } },
  duck: { scale: 1.45, parts: {
    body: { pivot: [0, 0.12, 0], build: b => {
      b.push().t(0, 0.1, 0).s(0.85, 0.75, 1.25).sphere(0.16, P.white, 12, 8).pop();
      b.push().t(0, 0.16, -0.18).rx(-0.6).s(0.7, 0.5, 1).sphere(0.08, P.white, 8, 5).pop();
      for (const s of [-1, 1]) b.push().t(s * 0.125, 0.11, -0.01).s(0.35, 0.65, 1.1).sphere(0.11, 0xe6e2d8, 8, 5).pop();
    } },
    head: { parent: 'body', pivot: [0, 0.17, 0.14], build: b => {
      b.push().t(0, 0.06, 0).cyl(0.05, 0.045, 0.14, P.white, 8).pop();
      b.push().t(0, 0.17, 0.02).sphere(0.085, P.white, 11, 8).pop();
      b.push().t(0, 0.155, 0.12).s(1, 0.4, 1.4).sphere(0.045, P.orange, 8, 4).pop();
      eyes(b, 0.045, 0.19, 0.08, 0.016);
      b.push().t(0, 0.09, 0).s(1, 0.5, 1).torus(0.05, 0.015, P.teal, 10, 4).pop();
    } },
    legL: { parent: 'body', pivot: [-0.05, 0.02, 0], build: duckLeg },
    legR: { parent: 'body', pivot: [0.05, 0.02, 0], build: duckLeg },
  } },
};
