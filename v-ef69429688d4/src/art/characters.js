// Characters: the village farmer (player), the village people and the farm helper boy.
// Chibi rigs: hip at 0.28, big head (~40% of height), stubby limbs. Front = +Z.
const EYE = 0x2b2b3a, WHITE = 0xfafafa, CHEEK = 0xff8fa3, NOSE = 0x4a3438;
const HIP = 0.28, HEAD_Y = 0.36, HR = 0.24, HC = 0.22; // head centre in head space

function face(b, o) {
  const ey = HC + 0.03, ex = o.eyeX || 0.085;
  for (const sx of [-1, 1]) {
    const x = sx * ex, z = Math.sqrt(HR * HR - x * x - 0.03 * 0.03) - 0.01;
    b.push().t(x, ey, z).s(1, 1.2, 0.7).sphere(0.042, EYE, 10, 8).pop();
    b.push().t(x + 0.012, ey + 0.02, z + 0.026).sphere(0.013, WHITE, 6, 4).pop();
    b.push().t(sx * 0.14, HC - 0.04, 0.17).s(1, 0.6, 0.5).sphere(0.04, o.cheek || CHEEK, 8, 6).pop();
  }
}

function makeRig(o) {
  const fur = o.fur, belly = o.belly ?? fur, shirt = o.shirt, pants = o.pants ?? shirt;
  const parts = {
    body: {
      pivot: [0, HIP, 0],
      build: b => {
        b.push().t(0, 0.17, 0).s(1, 1.05, 0.9).sphere(0.2, shirt, 14, 10).pop();
        b.push().t(0, 0.06, 0).s(1, 0.6, 0.9).sphere(0.205, pants, 14, 8).pop();
        if (o.bodyExtra) o.bodyExtra(b);
      },
    },
    head: {
      parent: 'body', pivot: [0, HEAD_Y, 0],
      build: b => {
        b.push().t(0, HC, 0).s(1.05, 0.95, 1).sphere(HR, fur, 18, 12).pop();
        if (o.muzzle !== false) b.push().t(0, HC - 0.07, 0.17).s(1.25, 0.8, 0.8).sphere(0.08, belly, 12, 8).pop();
        face(b, o);
        if (o.headExtra) o.headExtra(b);
      },
    },
    armL: { parent: 'body', pivot: [-0.19, 0.26, 0], build: b => arm(b, o) },
    armR: { parent: 'body', pivot: [0.19, 0.26, 0], build: b => arm(b, o) },
    legL: { parent: 'body', pivot: [-0.085, 0.02, 0], build: b => leg(b, o) },
    legR: { parent: 'body', pivot: [0.085, 0.02, 0], build: b => leg(b, o) },
  };
  if (o.ear) {
    parts.earL = { parent: 'head', pivot: [-o.earX, o.earY, o.earZ || 0], build: b => o.ear(b, -1) };
    parts.earR = { parent: 'head', pivot: [o.earX, o.earY, o.earZ || 0], build: b => o.ear(b, 1) };
  }
  if (o.tail) parts.tail = { parent: 'body', pivot: [0, 0.08, -0.17], build: o.tail };
  return { scale: o.scale || 1, parts };
}
function arm(b, o) {
  b.push().t(0, -0.09, 0).capsule(0.055, 0.08, o.sleeve ?? o.shirt, 8).pop();
  b.push().t(0, -0.2, 0).sphere(0.06, o.paw ?? o.fur, 10, 8).pop();
}
function leg(b, o) {
  b.push().t(0, -0.1, 0).capsule(0.065, 0.08, o.pants ?? o.shirt, 8).pop();
  b.push().t(0, -0.235, 0.03).s(1, 0.65, 1.3).sphere(0.075, o.foot ?? o.fur, 10, 8).pop();
}

// ---- species details ----
const roundEar = (col, inner, r = 0.075) => (b, sx) => {
  b.push().t(0, 0.03, 0).s(1, 1, 0.5).sphere(r, col, 10, 8).pop();
  b.push().t(0, 0.03, 0.025).s(0.65, 0.65, 0.3).sphere(r, inner, 10, 6).pop();
};
const pointEar = (col, inner, h = 0.16, tip = null) => (b, sx) => {
  b.push().rz(-sx * 0.25).t(0, h / 2 - 0.02, 0).s(1, 1, 0.5).cone(0.075, h, col, 10).pop();
  b.push().rz(-sx * 0.25).t(0, h / 2 - 0.03, 0.022).s(0.55, 0.75, 0.25).cone(0.075, h, inner, 8).pop();
  if (tip) b.push().rz(-sx * 0.25).t(0, h - 0.06, 0).s(1, 1, 0.5).cone(0.035, 0.06, tip, 8).pop();
};
const nose = (col = NOSE, y = HC - 0.04, z = 0.25, r = 0.028) => b => b.push().t(0, y, z).s(1.2, 0.85, 0.9).sphere(r, col, 8, 6).pop();

// ---- village people (Amar Gram theme, docs/THEME_BANGLA.md §5) ----
const SKIN = 0xd9a06b, SKIN_DARK = 0xb97a4a, SKIN_LIGHT = 0xe8b886;
const HAIR = 0x2a1d18, GREY = 0xc9c3bb;
// Hair cap over the top and back of the head; the face stays clear.
const hair = (col, o = {}) => b => {
  b.push().t(0, HC + (o.up ?? 0.035), o.back ?? -0.045).s(1.06, o.sy ?? 0.98, 1.0).sphere(HR, col, 16, 10).pop();
  if (o.fringe !== false) b.push().t(0, HC + 0.17, 0.11).rx(0.5).s(1.5, 0.45, 0.8).sphere(0.1, col, 10, 6).pop();
};
const humanNose = (col) => b => b.push().t(0, HC - 0.035, 0.235).s(0.9, 1, 0.8).sphere(0.025, col, 8, 6).pop();
const smile = b => b.push().t(0, HC - 0.085, 0.215).s(1.8, 0.6, 0.5).sphere(0.02, 0x8a3b3b, 8, 4).pop();
const bun = col => b => b.push().t(0, HC + 0.12, -0.2).sphere(0.075, col, 10, 8).pop();
const glasses = b => {
  for (const sx of [-1, 1]) b.push().t(sx * 0.085, HC + 0.03, 0.235).rx(Math.PI / 2).torus(0.045, 0.008, 0x3a2b2b, 14, 4).pop();
  b.push().t(0, HC + 0.035, 0.245).box(0.05, 0.01, 0.01, 0x3a2b2b, 0).pop();
};
// Gamchha: a red-and-white check scarf (round the neck, or tied on the head).
const gamchhaNeck = b => {
  b.push().t(0, 0.335, 0.02).torus(0.14, 0.035, 0xd94040, 16, 6).pop();
  b.push().t(0.02, 0.335, 0.02).torus(0.141, 0.012, 0xfafafa, 16, 4).pop();
  b.push().t(0.09, 0.24, 0.15).rz(0.2).box(0.06, 0.14, 0.02, 0xd94040, 0.01).pop();
};
// Saree: long skirt is the "pants" colour; this adds the border and the pallu over one shoulder.
const saree = (main, border) => b => {
  b.push().t(0, 0.02, 0).cyl(0.22, 0.22, 0.03, border, 16).pop();
  b.push().t(0.05, 0.2, 0.12).rz(-0.6).box(0.09, 0.36, 0.06, main, 0.02).pop();
  b.push().t(0.05, 0.2, 0.155).rz(-0.6).box(0.025, 0.36, 0.02, border, 0.005).pop();
};
// A lungi in two colours: check stripes round the hips.
const lungi = (a, b2) => b => {
  for (let i = 0; i < 3; i++) b.push().t(0, -0.02 + i * 0.05, 0).cyl(0.215, 0.215, 0.018, b2, 16).pop();
  b.push().t(0, 0.1, 0.19).box(0.1, 0.04, 0.03, a, 0.01).pop(); // the tuck
};
const human = o => makeRig({ muzzle: false, cheek: 0xe8836b, eyeX: 0.08, ...o,
  headExtra: b => { humanNose(o.fur)(b); smile(b); if (o.headExtra) o.headExtra(b); } });

export const rigs = {
  // The player: a young farmer in a straw hat, white vest, checked lungi and a gamchha.
  player: human({
    fur: SKIN, shirt: 0xfafafa, pants: 0x2f7a5a, sleeve: SKIN, paw: SKIN, foot: 0x8a5a3a,
    headExtra: b => {
      hair(HAIR, { up: -0.02, sy: 0.8, fringe: false })(b);
      b.push().t(0, HC + 0.15, 0).cone(0.34, 0.26, 0xe6c47e, 16).pop();          // wide straw hat (mathal)
      b.push().t(0, HC + 0.155, 0).torus(0.26, 0.012, 0xb08a4a, 16, 4).pop();
    },
    bodyExtra: b => { gamchhaNeck(b); lungi(0x2f7a5a, 0x1f5a8a)(b); },
  }),
  // Mitu, 10: two plaits with red ribbons, yellow frock.
  villager_mitu: human({
    fur: SKIN_LIGHT, shirt: 0xffc93c, pants: 0xffc93c, sleeve: 0xffc93c, paw: SKIN_LIGHT, foot: 0xe8604c, scale: 0.88,
    headExtra: b => {
      hair(HAIR)(b);
      for (const sx of [-1, 1]) {
        b.push().t(sx * 0.2, HC - 0.1, -0.06).capsule(0.04, 0.12, HAIR, 8).pop();
        b.push().t(sx * 0.2, HC - 0.2, -0.06).sphere(0.04, 0xe8304c, 8, 6).pop();
      }
    },
    bodyExtra: b => b.push().t(0, 0.04, 0).cyl(0.24, 0.2, 0.12, 0xffc93c, 16).pop(),
  }),
  // Hasan Master: the teacher, grey hair, glasses, white panjabi.
  villager_hasan: human({
    fur: SKIN, shirt: 0xf3efe6, pants: 0xf3efe6, sleeve: 0xf3efe6, paw: SKIN, foot: 0x4a3324, scale: 1.04,
    headExtra: b => { hair(GREY, { sy: 0.9, fringe: false })(b); glasses(b);
      b.push().t(0, HC - 0.11, 0.15).s(1.3, 0.7, 0.8).sphere(0.08, GREY, 10, 6).pop(); }, // short beard
    bodyExtra: b => { for (let i = 0; i < 3; i++) b.push().t(0, 0.3 - i * 0.06, 0.19).sphere(0.012, 0x8a6a3a, 6, 4).pop(); },
  }),
  // Shefali Apa: runs the sweet shop, green saree with a red border, hair in a bun.
  villager_shefali: human({
    fur: SKIN_LIGHT, shirt: 0x2f9e6a, pants: 0x2f9e6a, sleeve: 0xe8304c, paw: SKIN_LIGHT, foot: 0xe8304c,
    headExtra: b => { hair(HAIR)(b); bun(HAIR)(b); b.push().t(0, HC + 0.11, 0.225).sphere(0.012, 0xe8304c, 6, 4).pop(); },
    bodyExtra: saree(0x2f9e6a, 0xe8304c),
  }),
  // Babu: the fisherman, gamchha tied on his head, blue checked lungi.
  villager_babu: human({
    fur: SKIN_DARK, shirt: 0x7cc7f0, pants: 0x1f5a8a, sleeve: SKIN_DARK, paw: SKIN_DARK, foot: SKIN_DARK,
    headExtra: b => {
      hair(HAIR, { fringe: false })(b);
      b.push().t(0, HC + 0.12, 0).torus(0.2, 0.04, 0xd94040, 16, 6).pop();
      b.push().t(0, HC + 0.125, 0).torus(0.2, 0.015, 0xfafafa, 16, 4).pop();
    },
    bodyExtra: lungi(0x1f5a8a, 0x7cc7f0),
  }),
  // Rafiq Chacha: the market man, white tupi cap, beard, blue panjabi.
  villager_rafiq: human({
    fur: SKIN, shirt: 0x3d6fb0, pants: 0xf3efe6, sleeve: 0x3d6fb0, paw: SKIN, foot: 0x4a3324, scale: 1.06,
    headExtra: b => {
      hair(HAIR, { fringe: false })(b);
      b.push().t(0, HC + 0.17, -0.01).s(1, 0.5, 1).sphere(0.2, 0xfafafa, 14, 8, { cut: 0.5 }).pop();
      b.push().t(0, HC - 0.1, 0.13).s(1.5, 1, 0.9).sphere(0.1, HAIR, 12, 8).pop();
    },
  }),
  // Dadi: the grandmother, white saree with a red border, grey bun, glasses.
  villager_dadi: human({
    fur: SKIN, shirt: 0xfaf6ee, pants: 0xfaf6ee, sleeve: 0xfaf6ee, paw: SKIN, foot: 0xb08a6a, scale: 0.94,
    headExtra: b => { hair(GREY)(b); bun(GREY)(b); glasses(b);
      b.push().t(0, HC + 0.05, -0.08).s(1.12, 1.02, 1.05).sphere(HR, 0xfaf6ee, 14, 8, { cut: 0.5 }).pop(); }, // saree end over the head
    bodyExtra: saree(0xfaf6ee, 0xd94040),
  }),
  // Farm helper: a village boy in an orange vest with a green gamchha on his head.
  helper: human({
    fur: SKIN_DARK, shirt: 0xff8a2a, pants: 0x6b4a2e, sleeve: SKIN_DARK, paw: SKIN_DARK, foot: SKIN_DARK, scale: 0.88,
    headExtra: b => {
      hair(HAIR, { fringe: false })(b);
      b.push().t(0, HC + 0.12, 0).torus(0.2, 0.04, 0x3f9e4a, 16, 6).pop();
      b.push().t(0.17, HC + 0.12, -0.12).sphere(0.05, 0x3f9e4a, 8, 6).pop();
    },
    bodyExtra: b => {
      b.push().t(0, 0.18, 0.165).box(0.08, 0.18, 0.04, 0xfff3dc, 0.02).pop();
      for (const sx of [-1, 1]) b.push().t(sx * 0.075, 0.13, 0.175).box(0.06, 0.03, 0.02, 0xfafafa, 0.005).pop();
    },
  }),
};
